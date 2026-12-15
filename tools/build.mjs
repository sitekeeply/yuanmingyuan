import {foldRelief,unfoldRelief} from '../src/reliefPacking.js'
import { gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { build } from 'esbuild'
import { readFileSync, readdirSync, writeFileSync, mkdirSync, renameSync } from 'node:fs'

const read = (name, format = 'utf8') => readFileSync(new URL('../' + name, import.meta.url), format)
const { outputFiles } = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  write: false,
  target: 'es2020',
  legalComments: 'none',
})
const assets = readdirSync(new URL('../assets/', import.meta.url))
const files = Object.fromEntries(
  assets
    .filter((s) => s.endsWith('.webp'))
    .sort()
    .map((name) => [name.slice(0, -5), read('assets/' + name, 'base64')]),
)
// The light fields and scans don't change on most builds. Keep compressed
// copies beside the bundler's dependencies. A clean install needs no cache.
const encoder=read('src/reliefPacking.js')
const cache=new URL('../node_modules/.cache/yuanmingyuan/',import.meta.url)
mkdirSync(cache,{recursive:true})
function pack(name){
  const data=read('assets/'+name,null)
  const digest=createHash('sha256').update('9:'+process.versions.zlib+':'+process.platform).update(data.readUInt32LE(0)?encoder:'').update(data).digest('hex')
  const out=new URL(name+'.gz',cache)
  try{
    const packed=readFileSync(out)
    if(packed.toString('ascii',0,64)===digest)return packed.subarray(64).toString('base64')
  }catch(e){
    if(e.code!=='ENOENT')throw e
  }
  const folded=foldRelief(data)
  if(folded!==data&&!Buffer.from(unfoldRelief(folded.buffer)).equals(data))throw Error('Round trip failed for '+name)
  const body=gzipSync(folded,{level:9})
  const tmp=new URL(name+'.tmp-'+process.pid,cache)
  writeFileSync(tmp,Buffer.concat([Buffer.from(digest),body]))
  renameSync(tmp,out)
  return body.toString('base64')
}
const reliefs=Object.fromEntries(assets.filter(s=>s.endsWith('.rel')).sort().map(name=>[
 name.slice(0,-4),pack(name)
]))
function payload(group,kind){
  return Object.entries(group).map(([key,data])=>{
    if(!/^[a-zA-Z0-9_.-]+$/.test(key))throw new Error('Invalid asset name '+key)
    return '<script data-kind="'+kind+'" data-asset="'+key+'" type="application/octet-stream">'+data+'</script>'
  }).join('\n')
}
const script=outputFiles[0].text
// Preserve the notices even if someone copies just the offline HTML.
const notices = ['THREE-LICENSE.txt', 'MA-SHAN-ZHENG-OFL.txt','LXGW-WENKAI-TC-OFL.txt'].map((name) => read(name)).join('\n\n')
const page = read('src/page.html')
  .replace('/*CSS*/', () => read('src/style.css'))
  .replace('FONT_DATA', () => read('assets/brush.woff2', 'base64'))
  .replace('<!--ASSETS-->', ()=> payload(reliefs,'rel')+'\n'+payload(files,'webp'))
  .replace('/*SCRIPT*/', () => script.replaceAll('</script', '<\\/script'))
  .replace('</body>', () => '<!--\n' + notices.replaceAll('-->', '-- >') + '\n-->\n</body>')
writeFileSync(new URL('../index.html', import.meta.url), page)
console.log('Offline index.html', Math.round(Buffer.byteLength(page) / 1024) + ' KiB')
