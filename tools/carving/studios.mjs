// One irradiance volume per accessible floor. Reuse the construction
// callbacks to include the actual screens, cabinets, door leaves and stairs.
// Keep only geometry within the room envelope plus a little for the reveals.
import {writeFileSync,openSync,closeSync,readFileSync,writeSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {Draft} from '../../src/mesh.js'
import * as S from '../../src/surfaces.js'
import {sceneModel} from './sceneModel.mjs'

const w=sceneModel(),rooms=w.roofs.filter(b=>b.inside)
const all=[...w.groups.values()].flatMap(g=>g.items)
const dir=process.env.STUDIO_CACHE||mkdtempSync(join(tmpdir(),'palace-rooms-'))
const file=join(dir,'room.dat'),bin=join(dir,'interior'),out=join(dir,'radiance')
const bytes=arr=>Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength)
const floorData=[],cache=new Map()
const paper=t=>[S.Window,S.Door,S.Silk,S.Check,S.Rhombus,S.SixPetals].includes(t)
const dark=new Set([S.Wood,S.Zitan,S.Coating,S.Rug,S.LacquerScreen,S.Sandalwood,S.Tile,S.Board])
const pale=new Set([S.Stucco,S.Limewash,S.Porcelain,S.Dehua,S.Marble,S.Brocade,S.Hanging])
const faceInfo=t=>dark.has(t)?.18:pale.has(t)?.591:t===S.Rails?.11:.263
function emit(b,room){
 const fd=openSync(file,'w')
 const [a,h,r]=b.inside,[rise,upper]=b.loft||[0,0]
 const ceiling=rise+upper||h
 writeSync(fd,bytes(Float32Array.of(a,h,r,rise,upper)))
 const buf=new Float32Array(13*8192)
 const C=Math.cos(b.a||0),Sine=Math.sin(b.a||0)
 let n=0,count=0
 function flush(){
   writeSync(fd,Buffer.from(buf.buffer,0,n*4))
   n=0
 }
 function draw(g,local=null){
    let x=0,y=0,z=0,c=1,s=0,width=1,height=1,depth=1
    if(local){
      const u=local.x-b.x,v=local.z-b.z
      x=C*u-Sine*v;y=local.y-b.y;z=Sine*u+C*v
      c=Math.cos(local.a-b.a);s=Math.sin(local.a-b.a)
      width=local.w;height=local.h;depth=local.d
    }
    const points=new Float32Array(g.p.length)
    for(let i=0;i<points.length;i+=3){
       if(local){
         const u=g.p[i]*width,v=g.p[i+2]*depth
         points[i]=x+u*c+v*s
         points[i+1]=y+g.p[i+1]*height
         points[i+2]=z-u*s+v*c
       }else{
         const u=g.p[i]-b.x,v=g.p[i+2]-b.z
         points[i]=C*u-Sine*v
         points[i+1]=g.p[i+1]-b.y
         points[i+2]=Sine*u+C*v
       }
    }
    for(let j=0;j<g.idx.length;j+=3){
       const p=3*g.idx[j],q=3*g.idx[j+1],t=3*g.idx[j+2]
       const X=points[p],Y=points[p+1],Z=points[p+2]
       const x1=points[q],y1=points[q+1],z1=points[q+2]
       const x2=points[t],y2=points[t+1],z2=points[t+2]
       if(Math.max(X,x1,x2)<-a-.24||Math.min(X,x1,x2)>a+.24||
          Math.max(Y,y1,y2)<.033||Math.min(Y,y1,y2)>ceiling+.38||
          Math.max(Z,z1,z2)<-r-.24||Math.min(Z,z1,z2)>r+.24)continue
       const u=x1-X,v=y1-Y,f=z1-Z,U=x2-X,V=y2-Y,F=z2-Z
       const nx=v*F-V*f,ny=f*U-u*F,nz=u*V-v*U
       const area=nx*nx+ny*ny+nz*nz
       if(area<.00000036)continue
       const material=g.uv[p+2]
       // Only the outer paper panes are luminous. A lattice painted onto a
       // screen or rotated into the hall is a passive reflector.
       const outer=Math.max(Math.abs((X+x1+x2)/3)-a,Math.abs((Z+z1+z2)/3)-r)
       const emitting=paper(material)&&outer>-.161
       const opacity=faceInfo(material)
       buf[n++]=X;buf[n++]=Y;buf[n++]=Z
       buf[n++]=x1;buf[n++]=y1;buf[n++]=z1
       buf[n++]=x2;buf[n++]=y2;buf[n++]=z2
       buf[n++]=opacity;buf[n++]=opacity;buf[n++]=opacity
       buf[n++]=emitting?(material===S.Door?.402:.628):0
       count++
       if(n===buf.length)flush()
    }
 }
 const g=new Draft()
 g.at(room.x,room.y,room.z,room.a,()=>room.fun(g))
 draw(g)
 for(const item of g.attachments){
    // Give the through-paper term its average solid angle across muntins.
    // At this probe spacing an individual fret is subpixel.
    const build=item.build.level?.(13)||item.build
    if(!cache.has(build)){
      const p=new Draft()
      build(p)
      cache.set(build,p.uv.some((t,i)=>i%3===2&&t>=S.Check&&t<=S.SixPetals)?null:p)
    }
    const p=cache.get(build)
    if(p)draw(p,item)
 }
 flush()
 closeSync(fd)
 return count
}
try{
 execFileSync('c++',['-std=c++17','-O3','-pthread','tools/carving/studios.cpp','-o',bin],{stdio:'inherit'})
 for(const [i,b] of rooms.entries()){
   b.a??=0
   const item=all.find(o=>Math.abs(o.x-b.x)+Math.abs(o.z-b.z)+Math.abs(o.y-b.y)<.007)
   if(!item)throw Error('Missing furnished room '+b.x)
   const key=join(dir,'floor'+i)
   if(!process.env.RESUME||!process.env.REUSE?.split(',').includes(String(i))){
     console.log(i+1,'/',rooms.length,b.x,b.z,'surfaces',emit(b,item))
     // Tiny, deep window reveals in the western shrine subtend
     // less than one percent of the sky near the back wall.
     const samples=Number(process.env.SAMPLES||232)
     const count=b.loft&&b.inside[3]<1.1?Math.max(2280,samples*10):samples
     execFileSync(bin,[file,out,String(count)],{stdio:'inherit'})
     cache.clear()
     writeFileSync(key,readFileSync(out))
   }
   const result=readFileSync(key)
   for(let j=0;j<=(b.loft?1:0);j++){
      const size=84*24*32*4
      const body=result.subarray(j*size,(j+1)*size)
      if(body.length!==size)throw Error('Broken volume')
      floorData.push([bytes(Float32Array.of(b.x,b.y+(j?b.loft[0]:0),b.z,...b.inside.slice(0,3))),body])
   }
 }
 if(floorData.length>168)throw Error('Raise the height of the lighting volume')
 const header=bytes(Int32Array.of(0,floorData.length,84,24,32))
 writeFileSync(process.env.STUDIO_OUTPUT||'assets/studios.rel',Buffer.concat([header,...floorData.flat()]))
 console.log('Baked',floorData.length,'floors')
}finally{
 if(!process.env.STUDIO_CACHE)rmSync(dir,{recursive:true,force:true})
}
