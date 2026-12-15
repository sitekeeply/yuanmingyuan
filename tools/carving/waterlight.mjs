// Build a periodic density field for reflected sunlight. Sample the
// same two wave spectra that drive the reflections in the runtime.
import {slopes} from '../../src/ripples.js'
import sharp from 'sharp'
const {data,width:n}=slopes().image
const size=512,N=6*size,mask=size-1
const pixels=Buffer.alloc(size*size*3)
for(let channel=0;channel<3;channel++){
 const flux=new Float32Array(size*size)
 const band=channel===1?2:0
 const ref=2*(channel===0?2.71:channel===1?1.341:.832)
 const uv=channel===1?.142:.072
 const swell=channel===1?.87:1.21
 const amp=ref*uv*size*swell/255
 const u=i=>(i+n)&(n-1)
 for(let i=0;i<N;i++){
   const a=n*(i+.5)/N-.5,y=Math.floor(a),s=a-y
   for(let j=0;j<N;j++){
     const b=n*(j+.5)/N-.5,x=Math.floor(b),t=b-x
     const field=(ox)=>{
       const id=band+ox,l=u(x)*4+id,r=u(x+1)*4+id
       const lo=4*u(y)*n,hi=4*u(y+1)*n
       return (1-s)*((1-t)*data[l+lo]+t*data[r+lo])+s*((1-t)*data[l+hi]+t*data[r+hi])-127.5
     }
     // Small-slope reflection. The footprint shifts by twice the slope
     // times the distance to the receiver. Conserve energy at boundaries.
     const px=(j+.5)*size/N-.5+.044*amp*field(0),py=(i+.5)*size/N-.5+.049*amp*field(1)
     const X=Math.floor(px),Y=Math.floor(py),fx=px-X,fy=py-Y
     flux[(X&mask)+(Y&mask)*size]+=(1-fx)*(1-fy)
     flux[(X+1&mask)+(Y&mask)*size]+=fx*(1-fy)
     flux[(X&mask)+(Y+1&mask)*size]+=(1-fx)*fy
     flux[(X+1&mask)+(Y+1&mask)*size]+=fx*fy
   }
 }
 for(let i=0;i<flux.length;i++){
   const density=flux[i]*(size/N)**2
   pixels[i*3+channel]=Math.min(255,Math.round(108*Math.sqrt(density)))
 }
}
await sharp(pixels,{raw:{width:size,height:size,channels:3}}).webp({quality:97,smartSubsample:true}).toFile('assets/relief_waterlight.webp')
