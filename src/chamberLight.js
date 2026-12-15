// Six-bit, delta-coded moments of diffuse radiance. Each floor occupies
// one of 3 x rows x 7 cells above the three larger audience-hall volumes.
// Half-texel insets in the fragment shader avoid filtering between rooms.
import {surfaceData,discard} from './carving.js'

export function lightingHeight(){
 const buffer=surfaceData('studios')
 const number=buffer?new Uint32Array(buffer,0,2)[1]:0
 return 48+24*Math.max(1,Math.ceil(number/21))
}
export function windowFields(voxels,roofs){
 const buffer=surfaceData('studios')
 if(!buffer)return
 const [,number,W,H,D]=new Uint32Array(buffer,0,5)
 const rows=Math.ceil(number/21),height=48+H*rows
 const count=W*H*D
 if(W!==84||H!==24||D!==32||number>168||buffer.byteLength!==20+(24+4*count)*number)
   throw Error('Invalid studio lighting')
 const rooms=roofs.filter(b=>b.inside)
 let offset=20
 for(let index=0;index<number;index++){
   const [x,y,z,half,span,radius]=new Float32Array(buffer,offset,6)
   const bytes=new Uint8Array(buffer,offset+24,count*4)
   offset+=24+count*4
   const room=rooms.find(b=>Math.abs(b.x-x)+Math.abs(b.z-z)<.002&&
    Math.abs(b.inside[0]-half)+Math.abs(b.inside[1]-span)+Math.abs(b.inside[2]-radius)<.002)
   if(!room)continue
   const upper=y>room.y+.33
   const origin=(index%3)*W+256*(48+Math.floor(index/3)%rows*H+height*D*Math.floor(index/(3*rows)))
   let avg=0
   for(let c=0;c<4;c++){
     let v=0,i=0
     for(let k=0;k<D;k++)for(let j=0;j<H;j++){
       const dst=4*(origin+(k*height+j)*256)+c
       for(let l=0;l<W;l++){
         v=(v+bytes[i++ + c*count])&255
         const value=Math.round(v*255/(c?62:63))
         voxels[dst+4*l]=value
         if(!c)avg+=v*v
       }
     }
   }
   const mean=avg/(count*63*63*.752)
   const gain=Math.min(4.93,Math.max(.833,Math.sqrt(.173/Math.max(.002,mean))))
   room[upper?'loftLight':'baseLight']=[index,gain]
 }
 discard('studios')
}
