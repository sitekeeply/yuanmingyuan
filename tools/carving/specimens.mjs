// Preserve the position, normal, alpha silhouette and UV of each blade.
// Bind one explicit texture index per vertex, so a clump can mix plants.
import fs from 'node:fs'
import path from 'node:path'
import {Quaternion, Vector3} from 'three'

export function gltf(name,folder=process.argv[2]) {
  const data=JSON.parse(fs.readFileSync(path.join(folder,name+'.gltf')))
  const source=fs.readFileSync(path.join(folder,name+'.bin'))
  function read(i,n=3){
    const accessor=data.accessors[i],block=data.bufferViews[accessor.bufferView]
    const Type=accessor.componentType===5126?Float32Array:accessor.componentType===5125?Uint32Array:Uint16Array
    return new Type(source.buffer,source.byteOffset+(block.byteOffset||0)+(accessor.byteOffset||0),n*accessor.count)
  }
  return data.nodes.filter(n=>n.mesh!==undefined).map(node=>{
    const quat=new Quaternion(...(node.rotation||[0,0,0,1]))
    const v=new Vector3()
    return data.meshes[node.mesh].primitives.map(p=>{
      const a=p.attributes
      const set=data.materials[p.material].pbrMetallicRoughness.baseColorTexture.texCoord||0
      const xyz=read(a.POSITION), uv=read(a['TEXCOORD_'+set],2),normal=read(a.NORMAL)
      const ids=new Uint32Array(read(p.indices,1))
      const size=xyz.length/3
      for(let i=0;i<size;i++){
        v.fromArray(xyz,3*i).applyQuaternion(quat).toArray(xyz,3*i)
        v.fromArray(normal,3*i).applyQuaternion(quat).toArray(normal,3*i)
      }
      return {xyz,uv,normal,ids,size}
    })
  })
}

export function pack(){
 const output=[]
 const none=Buffer.alloc(8)
output.push(none)
const usable=(v,a,b)=>Math.min(b,Math.max(v,a))

 let index=0
function save(sets){
 const indices=[],mapping=[]
 function add(m,ids,layer){
   const remap=new Int32Array(m.size).fill(-1)
   for(const id of ids){
     if(remap[id]===-1){
       const block=Buffer.alloc(14)
       for(let j=0;j<3;j++){
         block.writeInt16LE(usable(Math.round(m.xyz[3*id+j]*5010),-32767,32767),j*2)
         block.writeInt8(usable(Math.round(m.normal[3*id+j]*127),-127,127),6+j)
       }
       block[9]=layer
       for(let j=0;j<2;j++){
         block.writeUInt16LE(usable(Math.round(m.uv[2*id+j]*65535),0,65535),10+2*j)
       }
       remap[id]=mapping.length
       mapping.push(block)
     }
     indices.push(remap[id])
   }
 }
 for(const m of sets)add(...m)
 const n=mapping.length
 let ids=n>65535?new Uint32Array(indices):new Uint16Array(indices)
 const stats=Buffer.alloc(8)
 stats.writeUInt32LE(n)
 stats.writeUInt32LE(indices.length,4)
 let size=8+n*14+ids.byteLength
 output.push(stats,Buffer.concat(mapping),Buffer.from(ids.buffer),Buffer.alloc((-size)&3))
 console.log('design',++index,'vertices',n,'faces',ids.length/3,'bytes',size)
}

 return {save,finish(){none.writeUInt32LE(index,4);return Buffer.concat(output)}}
}
