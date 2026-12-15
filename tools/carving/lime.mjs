// Poly Haven CC0 measured finishes. Normal xy and a combined, centred
// pigment/cavity channel leave the plaster colour adjustable per building.
import path from 'node:path'
import sharp from 'sharp'
const byte=x=>Math.round(Math.min(255,Math.max(0,x)))
for(let [name,gain] of [['plaster_grey_04',1.78],['worn_mossy_plasterwall',2.38],
  ['red_plaster_weathered',3.9],['white_rough_plaster',.89],['worn_cracked_plaster',1.62]]){
  let read=key=>sharp(path.join(process.argv[2],name+'_'+key+'_1k.jpg')).resize(512,512)
      .removeAlpha().toColourspace('srgb').raw().toBuffer()
  const [c,n,a,h]=await Promise.all(['Diffuse','nor_gl','arm','Displacement'].map(read))
  let N=512*512
  const mean=(arr,j)=>arr.reduce((s,v,i)=>s+(i%3===j?v:0),0)/N
  const mix=(i)=>.25*c[i]+.63*c[i+1]+.12*c[i+2]+.31*a[i]+.174*h[i]
  const level=(.25*mean(c,0)+.63*mean(c,1)+.12*mean(c,2)+.31*mean(a,0)+.174*mean(h,0))
  let x=mean(n,0),y=mean(n,1)
  for(let i=0;i<n.length;i+=3){
    n[i]=byte(127.5+(n[i]-x)*gain)
    n[i+1]=byte(127.5-(n[i+1]-y)*gain)
    n[i+2]=byte(133+(mix(i)-level)*gain)
  }
  let output=await sharp(n,{raw:{width:512,height:512,channels:3}}).webp({quality:94,smartSubsample:true})
    .toFile('assets/relief_'+name+'.webp')
  console.log(name,output.size)
}
