// 1k diffuse, ambient/roughness/metallic and tangent normals from Poly Haven.
// The two texture slices for each tree hold its colour, slope and cavities.
import sharp from 'sharp'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
const source=process.argv[2]
if(!source)throw Error('Pass the directory with the six Poly Haven scan sets')
const names=['sakura_bark','pine_bark','chinese_hackberry_bark','jolcham_oak_bark_01','chinese_cedar_bark','japanese_zelkova_bark']
const size=768,inputs=[]
for(const [j,key] of names.entries()){
  const get=type=>sharp(join(source,key+'_'+type+'_1k.jpg')).resize(size,size,{fit:'fill'}).removeAlpha().toColourspace('srgb').raw().toBuffer()
  const [col,n,arm]=await Promise.all(['Diffuse','nor_gl','arm'].map(get))
  for(let k=0;k<col.length;k+=3)n[k+2]=Math.round(.655*arm[k]+.345*arm[k+1])
  for(const [i,input] of [col,n].entries())
    inputs.push({input,raw:{width:size,height:size,channels:3},left:j%3*size,top:(Math.floor(j/3)+i*2)*size})
}
await sharp({create:{width:3*size,height:4*size,channels:3,background:'#888'}})
  .composite(inputs).webp({quality:92,effort:6,smartSubsample:true})
  .toFile(fileURLToPath(new URL('../../assets/cambium.webp',import.meta.url)))
