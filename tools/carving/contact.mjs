// Rebuild contact visibility for table objects. Does not require WebGL.
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {Draft} from '../../src/mesh.js'
import {objects,planes} from '../../src/contact.js'
import '../../src/atelier.js'
import '../../src/studio.js'
import '../../src/supper.js'
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
const f=a=>bytes(Float32Array.from(a)),i=a=>bytes(Uint32Array.from(a))
const tmp=mkdtempSync(join(tmpdir(),'occlusion-'))
const bin=join(tmp,'compiler')
const rays=process.env.SAMPLES||'96'
function compile(name,{fn,range,projection,floor}){
 const g=new Draft()
 fn(g)
 if(g.attachments.length)throw Error('Bake a complete object, without attachments')
 console.log(name,g.count,'vertices',projection.length,'planes')
 const file=join(tmp,'input'),output=join(tmp,'ao')
 const receivers=projection.map(([id,x=0,z=0,a=0,offset=0])=>{
   const [w,d,y]=planes[id]
   return f([w,d,y+offset,x,z,a])
 })
 writeFileSync(file,Buffer.concat([i([g.count,g.idx.length/3,+floor]),f([range*1000]),i([projection.length]),
   f(g.p),f(g.n),i(g.idx),...receivers]))
 execFileSync(bin,[file,output,rays],{stdio:'inherit'})
 const result=readFileSync(output)
 const size=512*512
 if(result.length!==g.count+size*projection.length)throw Error('Wrong length')
 function write(key,raw){writeFileSync('assets/'+key+'.rel',Buffer.concat([Buffer.alloc(4),raw]))}
 write('baked_'+name,result.subarray(0,g.count))
 for(let j=0;j<projection.length;j++){
   const plate=result.subarray(g.count+j*size,g.count+(j+1)*size)
   // A small tent on the interiors suppresses MC noise. Hold discontinuities.
   const map=Buffer.from(plate)
   for(let y=1;y<511;y++)for(let x=1;x<511;x++){
     const k=y*512+x,c=plate[k]
     let sum=2*c,total=2
     for(let d of [-513,-512,-511,-1,1,511,512,513]){
       const t=plate[k+d],w=1/(1+((c-t)/21)**2)
       sum+=t*w;total+=w
     }
     map[k]=Math.min(255,Math.round(sum/total/2)*2)
   }
   write('plate'+projection[j][0],map)
 }
}
try{
 execFileSync('c++',['-std=c++17','-O3','-pthread','tools/carving/contact.cpp','-o',bin],{stdio:'inherit'})
 for(let [name,object] of objects){
   if(process.argv.length>2&&!process.argv.includes(name))continue
   compile(name,object)
 }
}finally{rmSync(tmp,{recursive:true,force:true})}
