// Verify the deployed bytes against the offline release, independent of src/ and assets/.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const read = path => readFileSync(new URL('../' + path, import.meta.url))
const offline = read('index.html').toString()
const html = read('dist/index.html').toString()
function asset(file) {
  assert.match(file, /^[a-z]+\.[0-9a-f]{16}\.(?:css|js|bin|woff2)$/)
  const data = read('dist/assets/' + file)
  const hash = createHash('sha256').update(data).digest()
  assert.equal(hash.toString('hex').slice(0, 16), file.split('.')[1], file)
  return data
}

const js = asset(html.match(/<script src="assets\/([^"]+)"/)[1]).toString()
const css = asset(html.match(/rel="stylesheet" href="assets\/([^"]+)"/)[1]).toString()
const font = html.match(/rel="preload" href="assets\/([^"]+\.woff2)"/)[1]
const embedded = css.replace(font, 'data:font/woff2;base64,' + asset(font).toString('base64'))
assert.ok(offline.includes('<style>' + embedded + '</style>'), 'Styles or font changed')

// Read the pack index embedded in the loader without executing the bundle.
const packs = JSON.parse(js.match(/\}\)\((\[\{"file".*?\])\)\}/)[1])
const originals = offline.matchAll(/<script data-kind="([^"]+)" data-asset="([^"]+)" [^>]+>([^<]+)<\/script>/g)
let count = 0
for (const { file, integrity, kind, size, entries } of packs) {
  const bytes = asset(file)
  assert.equal(bytes.length, size, file)
  assert.equal(integrity, 'sha256-' + createHash('sha256').update(bytes).digest('base64'), file)
  let offset = 0
  for (const [name, length] of entries) {
    const [, type, key, base64] = originals.next().value
    assert.equal(kind, type)
    assert.equal(name, key)
    assert.ok(bytes.subarray(offset, offset + length).equals(Buffer.from(base64, 'base64')), name)
    offset += length
    count++
  }
  assert.equal(offset, size, file)
}
assert.ok(count > 0 && originals.next().done, 'Missing assets')

// After the offline readers, the only code change should be awaiting the download.
const code = offline.slice(offline.lastIndexOf('<script>') + 8, offline.lastIndexOf('</script>'))
const body = code.slice(code.indexOf('async function '))
const expected = body.replace(/(let\{files:[\w$]+,reliefs:[\w$]+\}=)/, '$1await ')
assert.ok(js.endsWith(expected), 'Scene or rendering code changed')
assert.ok(html.endsWith(offline.slice(offline.lastIndexOf('</script>'))), 'License notices changed')
console.log(`Verified ${count} assets in ${packs.length} packs, font, styles, scene code and licenses`)
