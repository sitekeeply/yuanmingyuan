// Derive the web release from the exact offline build, even if src/ has moved on.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { Script } from 'node:vm'

const dist = new URL('../dist/', import.meta.url)
const dir = new URL('assets/', dist)
const offline = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const output = new Map()
function emit(name, extension, data) {
  const hash = createHash('sha256').update(data).digest('hex').slice(0, 16)
  const file = `${name}.${hash}.${extension}`
  output.set(file, data)
  return file
}

// Keep large assets intact. Group small ones to avoid hundreds of HTTP requests.
// A pack is just a sequence of unchanged WebPs or already-gzipped reliefs.
const packs = []
let parts = [], entries = [], size = 0, kind
function flush() {
  if (!size) return
  const data = Buffer.concat(parts)
  const file = emit(kind, 'bin', data)
  const integrity = 'sha256-' + createHash('sha256').update(data).digest('base64')
  packs.push({ file, integrity, kind, size, entries })
  parts = []
  entries = []
  size = 0
}
const asset = /<script data-kind="(rel|webp)" data-asset="([\w.-]+)" type="application\/octet-stream">([A-Za-z0-9+/=]+)<\/script>\n/g
let html = offline.replace(asset, (_, type, name, base64) => {
  const bytes = Buffer.from(base64, 'base64')
  if (bytes.toString('base64') !== base64) throw Error('Invalid asset: ' + name)
  if (type !== kind || size + bytes.length > 2 * 1024 * 1024) flush()
  kind = type
  parts.push(bytes)
  entries.push([name, bytes.length])
  size += bytes.length
  return ''
})
flush()
if (html.includes('data-asset=') || !['rel', 'webp'].every(type => packs.some(p => p.kind === type))) {
  throw Error('Expected the offline asset tags in index.html')
}

// This function runs in the browser. Reassemble in the original order regardless
// of network timing. Views share storage with their pack until consumed.
async function loadPacks(packs) {
  const status = document.querySelector('#status')
  const previous = status.textContent
  const total = packs.reduce((sum, pack) => sum + pack.size, 0)
  let received = 0
  status.textContent = '正在载入园景 0%'
  const controller = new AbortController()
  const { signal } = controller
  const queue = [...packs].sort((a, b) => b.size - a.size)
  async function download(pack) {
    for (let attempt = 0; ; attempt++) {
      try {
        const response = await fetch('assets/' + pack.file, {
          integrity: pack.integrity, signal, cache: attempt ? 'reload' : 'default',
        })
        if (!response.ok) throw Error(pack.file + ': HTTP ' + response.status)
        const data = await response.arrayBuffer()
        if (data.byteLength !== pack.size) throw Error('Incomplete pack: ' + pack.file)
        return data
      } catch (error) {
        if (signal.aborted || attempt >= 2) throw error
        await new Promise(resolve => setTimeout(resolve, 600 * (attempt + 1)))
      }
    }
  }
  // Limit simultaneous transfers on slow links. Only retry the failed pack,
  // and count its bytes once, after the response has passed integrity checks.
  async function worker() {
    while (queue.length && !signal.aborted) {
      const pack = queue.shift()
      pack.data = await download(pack)
      received += pack.size
      status.textContent = '正在载入园景 ' + Math.floor(100 * received / total) + '%'
    }
  }
  try {
    await Promise.all(Array.from({ length: 4 }, worker))
  } catch (error) {
    controller.abort()
    throw error
  }
  status.textContent = previous
  const files = {}, reliefs = {}
  for (const { kind, entries, data } of packs) {
    const group = kind === 'webp' ? files : reliefs
    let offset = 0
    for (const [name, length] of entries) {
      group[name] = new Uint8Array(data, offset, length)
      offset += length
    }
  }
  return { files, reliefs }
}

// Replace only the two readers from src/resources.js and await their input.
// Fail closed if a different bundler changes the expected interface.
function webScript(script) {
  const end = script.indexOf('async function ') // picture(), immediately after resources() and take()
  const prefix = script.slice(0, end)
  const names = [...prefix.matchAll(/function ([\w$]+)\(/g)].map(match => match[1])
  const [load, take] = names
  const call = script.match(/let\{files:[\w$]+,reliefs:[\w$]+\}=([\w$]+)\(\)/)
  if (end < 0 || names.length !== 2 || call?.[1] !== load ||
      !prefix.startsWith('(()=>{function ') ||
      !prefix.includes('document.querySelectorAll("script[data-asset]")') ||
      !prefix.includes('Uint8Array.fromBase64') || !prefix.includes('atob(')) {
    throw Error('Unrecognized offline resource reader')
  }
  const body = script.slice(end).replace(call[0], () => call[0].replace('=', '=await '))
  const result = `(()=>{
    function ${load}(){return (${loadPacks})(${JSON.stringify(packs)})}
    function ${take}(group,key){const bytes=group[key];delete group[key];return bytes}
    if(location.protocol==='file:'){
      document.querySelector('#loading').classList.add('error')
      document.querySelector('#status').textContent='请通过网站访问此版本。离线游览请打开项目根目录的 index.html。'
      return
    }
    ${body}`
  new Script(result)
  return result
}

const style = html.match(/<style>([\s\S]*?)<\/style>/)
const script = html.match(/<script>([\s\S]*?)<\/script>/)
const font = style?.[1].match(/data:font\/woff2;base64,([A-Za-z0-9+/=]+)/)
if (!font || !script) throw Error('Expected embedded styles, font and script')
const fontFile = emit('brush', 'woff2', Buffer.from(font[1], 'base64'))
const css = emit('style', 'css', style[1].replace(font[0], fontFile))
const js = emit('tour', 'js', webScript(script[1]))
html = html.replace(style[0], `<link rel="preload" href="assets/${fontFile}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/${css}">`)
  .replace(script[0], `<script src="assets/${js}"></script>`)

// Publish the entry last and only prune files belonging to this generator.
mkdirSync(dir, { recursive: true })
for (const [file, data] of output) writeFileSync(new URL(file, dir), data)
const temp = new URL('index.html.tmp-' + process.pid, dist)
writeFileSync(temp, html)
renameSync(temp, new URL('index.html', dist))
for (const file of readdirSync(dir)) {
  if (/^(?:webp|rel|style|tour|brush)\.[a-f0-9]{16}\.(?:bin|js|css|woff2)$/.test(file) && !output.has(file)) {
    unlinkSync(new URL(file, dir))
  }
}
const total = [...output.values()].reduce((sum, data) => sum + Buffer.byteLength(data), Buffer.byteLength(html))
console.log(`dist/index.html: ${Buffer.byteLength(html)} bytes, ${packs.length} packs, ${total} bytes total`)
