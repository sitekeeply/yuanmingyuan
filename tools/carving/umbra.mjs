import {readFileSync,writeFileSync,writeSync,openSync,closeSync,mkdtempSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Draft} from '../../src/mesh.js'
import {sceneModel} from './sceneModel.mjs'
import {receivers,print,levels} from './shadeTiles.mjs'
const cache=process.env.SHADOW_CACHE
const dir=cache||mkdtempSync(join(tmpdir(),'garden-umbra-'))
const file=join(dir,'input'),output=join(dir,'images'),bin=join(dir,'compiler')
const raw=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
const target=process.env.SHADOW_OUTPUT||'assets/umbra.rel'
function exportGeometry(w,tiles){
 const fd=openSync(file,'w'),buffer=new Float32Array(9*8192)
 let n=0
 const flush=()=>{
    writeSync(fd,Buffer.from(buffer.buffer,0,n*4))
    n=0
 }
 writeSync(fd,raw(Int32Array.of(tiles.length)))
 const head=Buffer.alloc(20*tiles.length)
 for(const [i,t] of tiles.entries()){
   const {x=t.i,z=t.j,k,tier,y}=t
   head.writeInt32LE(x,i*20)
   head.writeInt32LE(z,i*20+4)
   head.writeInt32LE(k,i*20+8)
   head.writeInt32LE(tier,i*20+12)
   head.writeFloatLE(y,i*20+16)
 }
 writeSync(fd,head)
 for(const cell of w.groups.values())for(const item of cell.items){
   const {x,y,z,a,fun}=item
   // At medium range legs, columns and posts are closed meshes. Fine
   // scrollwork on the doors is well below the footprint of a floor pixel.
   const g=new Draft(1)
   g.at(x,y,z,a,()=>fun(g))
   const {p,idx}=g
   for(let k=0;k<idx.length;k+=3){
     const i=3*idx[k],j=3*idx[k+1],l=3*idx[k+2]
     const u=p[j]-p[i],v=p[j+1]-p[i+1],t=p[j+2]-p[i+2]
     const a=p[l]-p[i],b=p[l+1]-p[i+1],c=p[l+2]-p[i+2]
     if((v*c-t*b)**2+(t*a-u*c)**2+(u*b-v*a)**2<.000063)continue
     for(const m of [i,j,l]){
        buffer[n++]=p[m];buffer[n++]=p[m+1];buffer[n++]=p[m+2]
     }
     if(n===buffer.length)flush()
   }
 }
 if(n)flush()
 closeSync(fd)
}
function pack(tiles){
 const data=readFileSync(output)
 let offset=0
 const saved=[]
 for(const tile of tiles){
   let size=data.readUInt32LE(offset)
   offset+=4
   if(size){
     const length=32<<tile.tier
     if(size!==length*length)throw Error('Invalid size')
     saved.push({...tile,bytes:data.subarray(offset,offset+size)})
   }
   offset+=size
 }
 if(offset!==data.length)throw Error('File damaged')
 print(saved)
 // Descending power-of-two blocks can be placed consecutively in Morton
 // order without fragmentation. Store one channel per layer of 512².
 let current=0
 saved.sort((a,b)=>b.tier-a.tier)
 const head=Buffer.alloc(24)
 const index=Buffer.alloc(saved.length*12)
 for(const [i,t]of saved.entries()){
    const size=32<<t.tier
    const base=current>>18
    const j=(current&262143)/(size*size)
    const row=512/size
    if(j!==Math.round(j))throw Error('Misaligned')
    // Interleave the x and z bits. The block index is in units of 32².
    let X=0,Z=0
    for(let bit=0;bit<4;++bit){
      X|=(j>>(2*bit)&1)<<bit
      Z|=(j>>(2*bit+1)&1)<<bit
    }
    if(X>=row||Z>=row)throw Error('Morton overflow')
    const layer=base>>2,channel=base&3
    const tag=(X*size/32)+(Z*size/32)*16+t.tier*256+channel*1024+layer*4096
    index.writeUInt32LE(t.i+t.j*512+t.k*262144,i*12)
    index.writeUInt32LE(tag,i*12+4)
    index.writeUInt32LE(Math.round(t.y*1000),i*12+8)
    current+=size*size
 }
 const depth=Math.ceil(current/1048576)
 if(depth+levels+182>256)throw Error('Atlas limit '+depth)
 head.writeUInt32LE(saved.length,4)
 head.writeUInt32LE(depth,8)
 head.writeUInt32LE(levels,12)
 head.writeUInt32LE(current,16)
 console.log('Packing',depth+levels,'layers',current,'texels')
 writeFileSync(target,Buffer.concat([head,index,...saved.map(t=>t.bytes)]))
}
try{
 const w=sceneModel()
 const all=receivers(w)
 const rect=process.env.CLIP?.split(',').map(Number)
 const tiles=rect?all.filter(t=>t.i*5<rect[2]&&t.i*5+5>rect[0]&&t.j*5<rect[3]&&t.j*5+5>rect[1]):all
 if(!process.env.REPACK){
    exportGeometry(w,tiles)
    execFileSync('c++',['-std=c++17','-O3','-pthread','tools/carving/umbra.cpp','-o',bin],{stdio:'inherit'})
    execFileSync(bin,[file,output,process.env.SAMPLES||'112'],{stdio:'inherit'})
 }
 pack(tiles)
}finally{if(!cache)rmSync(dir,{recursive:true,force:true})}
