import {unfoldRelief} from './reliefPacking.js'
import {take} from './resources.js'
// Packed signed-distance sculptures. The file carries the surface, shading
// occlusion and edge polish. Rebuild the smoothed normals once per design.
const library = new Map()
export function install(name,data) {
  const head = new Uint32Array(data,0,2), n=head[0],length=head[1]*3
  if(n===0){library.set(name,data);return}
  const box = new Float32Array(data,8,6)
  const points = new Uint16Array(data,32,n*4)
  const Index=n<65536?Uint16Array:Uint32Array,idx=new Index(data,32+8*n,length)
  const p=new Float32Array(3*n), normals=new Float32Array(3*n)
  for(let i=0;i<n;i++)for(let k=0;k<3;k++)p[3*i+k]=box[k]+box[k+3]*points[i*4+k]/65535
  for(let j=0;j<length;j+=3){
    const a=idx[j]*3,b=idx[j+1]*3,c=idx[j+2]*3
    const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2]
    const u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2]
    const i=y*w-z*v, k=z*u-x*w, l=x*v-y*u
    const wt=1/Math.sqrt(Math.max(1e-14,Math.hypot(i,k,l)))
    for(let s=j;s<j+3;s++){
      const h=idx[s]*3
      normals[h]+=i*wt
      normals[h+1]+=k*wt
      normals[h+2]+=l*wt
    }
  }
  for(let i=0;i<3*n;i+=3){
    const q=1/(Math.hypot(normals[i],normals[i+1],normals[i+2])||1)
    normals[i]*=q;normals[i+1]*=q;normals[i+2]*=q
  }
  library.set(name,{n,points,p,idx,normals})
}
export async function readCarvings(resources) {
  await Promise.all(Object.keys(resources).map(async key=>{
    const bytes=take(resources,key)
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    install(key,unfoldRelief(await new Response(stream).arrayBuffer()))
  }))
}
export function carve(g,id,material,color=0xffffff,w=1,h=w,d=w) {
  const surface=library.get(id)
  if (!surface) throw Error('Unknown sculpture '+id)
  const {n,points,p,idx,normals:m}=surface,start=g.count
  for(let j=0,k=0;j<n;j++,k+=3){
    let x=m[k]/w,y=m[k+1]/h,z=m[k+2]/d
    const inv=1/(Math.hypot(x,y,z)||1)
    const a=points[4*j+3]
    g.v(w*p[k],h*p[k+1],d*p[k+2],x*inv,y*inv,z*inv,color,material,(a>>8)/255,0,(a&255)/255)
  }
  for(const i of idx)g.idx.push(start+i)
}
export const surfaceData=id=>library.get(id)
export const discard=id=>library.delete(id)

export function castOrnament(id,material,detail=12,coarse=47){
  const close=g=>carve(g,id,material)
  const side=g=>carve(g,id+'_side',material)
  const far=g=>carve(g,id+'_far',material)
  close.level=d=>d<detail?close:d<coarse?side:far
  return close
}
