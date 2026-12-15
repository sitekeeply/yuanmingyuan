// UV projection for two public-domain textiles from The Metropolitan
// Museum of Art. Retain the actual irregularity of the woven borders.
// Input files are the primaryImage for each Open Access record.
import sharp from 'sharp'
import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
const dir=process.argv[2]
if(!dir)throw Error('Specify the directory containing the museum records and photographs')
const pieces=[]
for(const [id,cols,rows,frame,outline] of [
 [42748,2,3,[400,610],[[12,14],[387,14],[389,592],[18,588]]],
 [67872,1,2,[411,450],[[56,20],[350,15],[397,422],[15,432]]]
]){
 const info=JSON.parse(await readFile(join(dir,id+'.json'),'utf8'))
 if(!info.isPublicDomain||info.objectID!==id)throw Error('Check Open Access record '+id)
 const src=await sharp(join(dir,id+'-full.jpg')).resize(1521,null,{withoutEnlargement:true}).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
 const {width:w,height:h}=src.info
 // Inverse of perspective projection for the second object, which was
 // photographed receding from the camera. Coordinates run warp to warp.
 const p=outline.map(([x,y])=>[x*w/frame[0],y*h/frame[1]])
 const lin=(a,b,t)=>a+t*(b-a)
 const k=(p[1][0]-p[0][0])/(p[2][0]-p[3][0])
 function shade(x,y,offset){
    const u=Math.floor(x),v=Math.floor(y),q=3*(v*w+u)+offset
    const c=i=>lin(src.data[i],src.data[i+3],x-u)
    return Math.round(lin(c(q),c(q+w*3),y-v))
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const bytes=Buffer.alloc(512*512*3)
   // Three guard pixels either side for anisotropic lookups.
   for(let y=0,index=0;y<512;y++){
     let v=Math.min(1,Math.max(0,(j+(y-2.5)/506)/rows))
     v=v*k/(1-v+v*k)
     for(let x=0;x<512;x++){
       const u=Math.min(1,Math.max(0,(i+(x-2.5)/506)/cols))
       const coord=t=>lin(lin(p[0][t],p[1][t],u),lin(p[3][t],p[2][t],u),v)
       const X=coord(0),Y=coord(1)
       for(let c=0;c<3;c++)bytes[index++]=shade(X,Y,c)
     }
   }
   const n=pieces.length
   pieces.push({input:bytes,raw:{width:512,height:512,channels:3},left:n%2*512,top:(n>>1)*512})
 }
 console.log(id,info.objectDate,info.creditLine)
}
await sharp({create:{width:1024,height:2048,channels:3,background:'black'}})
  .composite(pieces).webp({quality:89,effort:6,smartSubsample:true}).toFile('assets/carpets.webp')
