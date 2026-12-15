// Public-domain images from The Metropolitan Museum of Art Open
// Access collection. Keep the mounting and omit the museum backdrop.
// Split the long handscrolls and the large drawing across multiple layers.
import sharp from 'sharp'
import {readFile,writeFile} from 'node:fs/promises'
const dir=process.argv[2]||'/tmp/ymy-study/v2/ink'
const items=[
 [49150,1,144,119,870,3717],
 [40021,1,167,116,860,3677],
 [36071,1,154,119,858,3668],
 [49157,0,0,0,3891,1800],
 [49151,0,0,0,4000,1826]
]
const spans=[]
for(const [i,[id,num,left,top,width,height]] of items.entries()){
 const data=JSON.parse(await readFile(dir+'/'+id+'.json'))
 if(!data.isPublicDomain)throw Error('Open Access status required')
 const file=dir+'/art'+id+(num?'-'+num:'')+'.jpg'
 const art=sharp(file).extract({left,top,width,height})
 const upright=i<3
 const upscaled=await art.resize(upright?512:1024,upright?1536:512,{fit:'fill'}).png().toBuffer()
 if(upright)spans.push({input:upscaled,left:i*512,top:0})
 else for(let q=0;q<2;q++){
  const input=await sharp(upscaled).extract({left:q*512,top:0,width:512,height:512}).png().toBuffer()
  const box=9+(i-3)*2+q
  spans.push({input,left:box%3*512,top:Math.floor(box/3)*512})
 }
}
// Lang Shining, One Hundred Horses, 1991.134. The mounted work
// is 97.8 cm from edge to edge. Leave the mount along the long side.
const horse=JSON.parse(await readFile(dir+'/44632.json'))
if(!horse.isPublicDomain)throw Error('Open Access status required')
const picture=await sharp(dir+'/art44632-4.jpg')
  .extract({left:0,top:127,width:3919,height:2595})
  .resize(2048,1536,{fit:'fill'}).png().toBuffer()
for(let j=0;j<12;j++){
  const input=await sharp(picture).extract({left:j%4*512,top:Math.floor(j/4)*512,width:512,height:512}).png().toBuffer()
  spans.push({input,left:(13+j)%3*512,top:Math.floor((13+j)/3)*512})
}
const output=await sharp({create:{width:1536,height:4608,channels:3,background:'#d5c198'}})
  .composite(spans).webp({quality:94,smartSubsample:true}).toBuffer()
await writeFile(new URL('../../assets/ink.webp',import.meta.url),output)
console.log('Hanging scrolls and handscrolls',output.length)
