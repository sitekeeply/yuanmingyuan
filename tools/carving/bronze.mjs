// Input: unpack ambientCG 1K JPG archives in Metal015 and Metal056A.
// Pits and fine abrasion are combined in one tangent-space surface.
import sharp from 'sharp'
import path from 'node:path'
const dir=process.argv[2]
const size=512
async function layer(id,kind){
 const file=path.join(dir,id,id+'_1K-JPG_'+kind+'.jpg')
 return sharp(file).resize(size,size).removeAlpha().toColourspace('srgb').raw().toBuffer()
}
const n=await layer('Metal015','NormalDX')
const r=await layer('Metal015','Roughness')
const m=await layer('Metal015','Metalness')
const a=await layer('Metal056A','Roughness')
const byte=x=>Math.round(Math.min(255,Math.max(0,x)))
for(let i=0;i<n.length;i+=3){
  n[i]=byte(127.5+(n[i]-128)*4.7)
  n[i+1]=byte(127.5+(n[i+1]-127)*4.7)
  n[i+2]=byte(119+(r[i]-125)*1.28+(255-m[i])*.16+(a[i]-50)*.91)
}
await sharp(n,{raw:{width:size,height:size,channels:3}}).webp({quality:94,smartSubsample:true}).toFile('assets/relief_chased.webp')
