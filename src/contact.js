// Diffuse self-occlusion of small stationary objects. A point a few mm
// from a saucer has a substantially different view of the window than
// its neighbour. Store a factor per vertex plus a few flat receivers.
import {surfaceData} from './carving.js'
import {cos,sin} from './math.js'
import {Plain,Cloth,Zitan} from './surfaces.js'
export const objects=new Map()
export const planes=[
 [2.871,1.468,-.00089],   // large painting table
 [1.899,1.213,.0041],     // cloth under the study drawing
 [.476,.476,.0122],       // bottom of the lacquer tray
 [1.44,1.04,-.0011],      // tea table
 [2.48,1.133,-.0009],     // writing table
 [1.52,.919,-.0011],      // landscape handscroll
 [1.363,.736,.005],       // under the rollers
 [.867,.421,.02821],      // tops of the tea-tray slats
 [1.326,.789,.00961],     // green felt under the calligraphy
 [1.024,.611,.01722],     // silk border of the mounted landscape
 [1.928,1.146,-.0008],  // side tables at Fengsan Wusi
 [2.758,1.419,-.0008]   // centre table
]
export const maps=Math.ceil(planes.length/4)
export function shadowed(key,fn,range,projection=[],floor=false){
  const build=g=>{
    const first=g.count
    fn(g)
    const data=surfaceData('baked_'+key)
    if(!data||data.byteLength!==g.count-first+4)return
    const bytes=new Uint8Array(data,4)
    for(let i=0;i<bytes.length;i++){
      let j=(first+i)*4+3
      g.c[j]=Math.round(g.c[j]*bytes[i]/255)
    }
  }
  objects.set(key,{fn,range,projection,floor})
  return build
}
export function project(g,index,from=g.count-4,to=g.count,x=0,z=0,angle=0,scale=1){
  const [w,d]=planes[index]
  const a=g.rot+angle,c=cos(a),s=sin(a)
  const X=g.x+x*g.k+z*g.s,Z=g.z+z*g.k-x*g.s
  for(let i=from*3;i<to*3;i+=3){
    const u=g.p[i]-X,v=g.p[i+2]-Z
    const mat=g.uv[i+2]
    const type=mat===Zitan?0:mat===Cloth?1:mat===Plain?2:3
    g.uv[i]=.5+(u*c-v*s)/(w*scale)
    g.uv[i+1]=.5+(u*s+v*c)/(d*scale)
    g.uv[i+2]=1024+index*4+type
  }
}
export function readLightmaps(atlas,first){
 const count=512*512
 for(let k=0;k<maps;k++){
   const dst=new Uint8Array(atlas.buffer,(first+k)*4*count,4*count)
   dst.fill(255)
   for(let c=0;c<4;c++){
     const data=surfaceData('plate'+(4*k+c))
     if(!data)continue
     const map=new Uint8Array(data,4)
     for(let i=0;i<count;i++)dst[i*4+c]=map[i]
   }
 }
}
