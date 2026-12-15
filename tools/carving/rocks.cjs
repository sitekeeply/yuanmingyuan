async function bake(){const {MeshoptSimplifier:simplifier}=await import('meshoptimizer');await simplifier.ready;
const fs=require('fs'),dir=process.argv[2]+'/'
const data=JSON.parse(fs.readFileSync(dir+'rock_moss_set_01_gltf_1k.gltf'))
const source=fs.readFileSync(dir+'rock.bin')
const take=(i,kind,n)=>{
  const a=data.accessors[i]
  const b=data.bufferViews[a.bufferView]
  return new kind(source.buffer,source.byteOffset+b.byteOffset+(a.byteOffset||0),a.count*n)
}
const prefix=Buffer.alloc(8)
prefix.writeUInt32LE(data.meshes.length,4)
const parts=[prefix]
for(const m of data.meshes){
  const a=m.primitives[0],attr=a.attributes
  const xyz=take(attr.POSITION,Float32Array,3),normals=take(attr.NORMAL,Float32Array,3),uv=take(attr.TEXCOORD_0,Float32Array,2)
  const indices=take(a.indices,data.accessors[a.indices].componentType===5125?Uint32Array:Uint16Array,1)
  const bound=data.accessors[attr.POSITION]
  const center=bound.max.map((a,i)=>(a+bound.min[i])/2),rad=bound.max.map((a,i)=>(a-bound.min[i])/2)
  const n=xyz.length/3
  console.log(n,indices.length/3,rad.map(t=>t.toFixed(2)),Math.min(...uv),Math.max(...uv))
  const buf=Buffer.alloc(8+n*14+indices.length*2)
  buf.writeUInt32LE(n)
  buf.writeUInt32LE(indices.length,4)
  for(let i=0;i<n;i++){
    const b=i*14+8
    const gain=Math.hypot(...rad.map((f,j)=>f*normals[i*3+j]))||1
    for(let j=0;j<3;j++){
      buf.writeInt16LE(Math.round((xyz[i*3+j]-center[j])/rad[j]*32767),b+2*j)
      buf.writeInt8(Math.round(127*rad[j]*normals[i*3+j]/gain),b+6+j)
    }
    for(let j=0;j<2;j++)buf.writeUInt16LE(Math.round(Math.min(1,Math.max(0,uv[i*2+j]))*65535),b+10+j*2)
  }
  for(let i=0;i<indices.length;i++)buf.writeUInt16LE(indices[i],8+14*n+2*i)
  parts.push(buf)
  for(const lod of [505,2320]){
  const [reduced]=simplifier.simplify(new Uint32Array(indices),xyz,3,Math.min(lod*3,indices.length),.24,["RegularizeLight"]);const slim=Buffer.alloc(4+reduced.length*2);slim.writeUInt32LE(reduced.length); for(let i=0;i<reduced.length;i++)slim.writeUInt16LE(reduced[i],4+i*2);parts.push(slim);console.log("low",reduced.length/3)
}
}
fs.writeFileSync('assets/shore.rel',Buffer.concat(parts))
}
bake()
