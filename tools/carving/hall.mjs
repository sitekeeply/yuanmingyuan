// Recompute the daylight probes with the actual set of furniture, posts,
// risers, screens and lamps in the audience hall, in local metres.
import {readFileSync,readdirSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Draft} from '../../src/mesh.js'
import {install} from '../../src/carving.js'
import {upperRoom,groundRoom} from '../../src/yichun.js'
import {timberStair} from '../../src/upperRoom.js'
import {furnish} from '../../src/interiors.js'

for(const name of readdirSync('assets').filter(n=>n.endsWith('.rel')&&n!=='aperture.rel')){
  const data=readFileSync('assets/'+name)
  install(name.slice(0,-4),data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
}
function roomGeometry(kind){
const mesh=new Draft()
if(kind){
  const high=kind===2
  if(high)upperRoom(mesh)
  else {
    groundRoom(mesh)
    timberStair(mesh,9.846,0,-2.345,2.652,1.753,5.833,29)
  }
  // Hinged door leaves project inwards beside the light aperture.
  for(let s of [-1,1])mesh.at(s*(high?2.509:2.709),0,high?3.933:4.549,-s*1.499,()=>{
    const L=(high?5.28:5.68)*.477,h=high?5.962:3.426
    mesh.box(-s*L*.5,h*.5,0,L,h,.12,0x432112)
  })
} else furnish(mesh,{w:36.45,d:16,bays:7,deep:3,h:6.54,porch:1.94,inside:'court'})
const prebuilt=new Map()
const chunks=[]
function triangles(g,x=0,y=0,z=0,angle=0,w=1,h=1,d=1){
  const C=Math.cos(angle),S=Math.sin(angle)
  const data=new Float32Array(g.idx.length*3)
  let k=0
  for(const i of g.idx){
    const a=g.p[3*i]*w,b=g.p[3*i+1]*h,c=g.p[3*i+2]*d
    data[k++]=x+a*C+c*S
    data[k++]=y+b
    data[k++]=z+c*C-a*S
  }
  chunks.push(Buffer.from(data.buffer))
}
triangles(mesh)
for (const a of mesh.attachments){
  const key=a.build.level?.(kind?7:16)||a.build
  if(!prebuilt.has(key)){
    const m=new Draft()
    key(m)
    prebuilt.set(key,m)
  }
  triangles(prebuilt.get(key),a.x,a.y,a.z,a.a,a.w,a.h,a.d)
}
return Buffer.concat(chunks)
}
const tmp=mkdtempSync(join(tmpdir(),'palace-bake-'))
try{
  const file=join(tmp,'hall.f32'),cmd=join(tmp,'lighting')

  execFileSync('c++',['-std=c++17','-O3','-pthread','tools/carving/hall.cpp','-o',cmd],{stdio:'inherit'})
  for(const [kind,key] of ['aperture','frontHall','shrine'].entries()){
    if(process.argv[2]&&process.argv[2]!==key&&!(process.argv[2]==='fanghu'&&kind))continue
    const dest='assets/'+key+'.rel'
    console.log(key)
    writeFileSync(file,roomGeometry(kind))
    execFileSync(cmd,[file,dest,...(kind?[String(kind)]:[])],{stdio:'inherit'})

  // Separate fields and delta encode six-bit values along X before gzip.
  const output=readFileSync(dest),a=output.subarray(16),size=a.length/4
  const copy=Buffer.from(a)
  for(let j=0;j<4;j++){
    let v=0
    for(let i=0;i<size;i++){
      const t=Math.round(copy[i*4+j]/4)
      a[size*j+i]=t-v
      v=t
    }
  }
  writeFileSync(dest,output)
  }
}finally{rmSync(tmp,{recursive:true,force:true})}
