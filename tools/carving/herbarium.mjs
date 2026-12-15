// Convert Poly Haven's plant meshes to compact layers. The original UV sets
// are preserved. In particular the leaf masks match the twigs they came with.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import {MeshoptSimplifier as simplify} from 'meshoptimizer'
import {gltf,pack} from './specimens.mjs'
const folder=process.argv[2]
const textures=process.argv[3]||folder
const {save,finish}=pack()
function islands({size,ids}){
 const parent=Int32Array.from({length:size},(_,i)=>i)
 function find(i){
   let root=i
   while(root!==parent[root])root=parent[root]
   while(i!==root){
     const prev=parent[i]
     parent[i]=root
     i=prev
   }
   return root
 }
 for(let i=0;i<ids.length;i+=3){
   let root=find(ids[i])
   for(let j=1;j<=2;j++)parent[find(ids[i+j])]=root
 }
 const order=new Map(),groups=[]
 for(let i=0;i<ids.length;i+=3){
   let root=find(ids[i])
   if(!order.has(root)){
     order.set(root,groups.length)
     groups.push([])
   }
   groups[order.get(root)].push(ids[i],ids[i+1],ids[i+2])
 }
 return groups
}
const [hawthorn]=gltf('tree_small_02')
if(process.env.REPORT)for(const mesh of hawthorn){
 const groups=islands(mesh)
 const counts={}
 for(const group of groups)counts[group.length/3]=(counts[group.length/3]||0)+1
 console.log(mesh.size,groups.length,Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,9))
}
if(process.env.REPORT){
 const m=hawthorn[1],lookup={}
 for(let group of islands(m)){
    if(lookup[group.length])continue
    lookup[group.length]=1
    const v=[...new Set(group)]
    const limits=(arr,n)=>[...Array(n)].map((x,i)=>{
      const ys=v.map(j=>arr[j*n+i])
      return [Math.min(...ys),Math.max(...ys)].map(a=>+a.toFixed(3)).join('~')
    }).join(';')
    console.log(group.length/3,v.length,limits(m.xyz,3),limits(m.uv,2))
 }
 process.exit()
}

await simplify.ready
// Keep the tips of all leaves in place. A low-poly treatment is applied
// within a single leaf only, never across a pair of adjacent leaves.
function folded(m,ratio) {
 const groups=islands(m),result=[]
 const lut=new Map()
 let high=0
 for(const group of groups){
   const lookup=new Map(),keys=[]
   for(const id of group){
     if(!lookup.has(id)){lookup.set(id,keys.length);keys.push(id)}
   }
   // Exporters can reorder corners even on islands with the same
   // number of triangles. Cache by the entire local index sequence.
   const triangle=Uint32Array.from(group,k=>lookup.get(k))
   const key=Buffer.from(triangle.buffer).toString('base64')
   if(!lut.has(key)){
     const xyz=new Float32Array(3*keys.length)
     for(const [j,i] of keys.entries())xyz.set(m.xyz.subarray(3*i,3*i+3),3*j)
     let target=3*Math.max(3,Math.round(Math.sqrt(group.length/3)*ratio))
     const [indices]=simplify.simplify(triangle,xyz,3,target,.647,['RegularizeLight','Permissive'])
     lut.set(key,indices.length?indices:triangle)
   }
   const inner=lut.get(key)
   if(inner.length>75)high++
   for(let i=0;i<inner.length;i++)result.push(keys[inner[i]])
 }
 console.log(lut.size,'shapes','blades',m.ids.length/3,'->',result.length/3,'large',high)
 return new Uint32Array(result)
}
for(const [i,id] of ['shrub_02','shrub_03','shrub_04'].entries()){
  const plants=gltf(id)
  for(const [s] of plants.slice(0,i===2?1:3))save([[s,s.ids,21+i]])
}
const timber=(m,count)=>simplify.simplify(m.ids,m.xyz,3,count*3,.103,['RegularizeLight','Permissive'])[0]
const [branch,leaves,stem]=hawthorn
save([[branch,timber(branch,13051),25],[leaves,folded(leaves,.853),24],[stem,timber(stem,8588),26]])
fs.writeFileSync('assets/stand.rel',finish())

// Reserve one full sheet for each atlas to keep the alpha masks isolated at mip levels.
const layers=[]
for(const name of ['shrub_02','shrub_03','shrub_04','tree_small_02_leaves','tree_small_02_branch','tree_small_02']){
 const diff=path.join(folder,name+'_diff_1k.jpg')
 let c=sharp(diff)
 if(layers.length<4){
   const alpha=path.join(textures,name+(layers.length===3?'_alpha':'_Alpha')+'_1k.jpg')
   const mask=await sharp(alpha).greyscale().raw().toBuffer()
   c=sharp(await c.joinChannel(mask,{raw:{width:1024,height:1024,channels:1}}).png().toBuffer())
 }
 const input=await c.resize(768,768).png().toBuffer()
 const i=layers.length
 layers.push({input,left:i%3*768,top:Math.floor(i/3)*768})
}
await sharp({create:{width:2304,height:1536,channels:4,background:'#0000'}}).composite(layers).webp({quality:90,alphaQuality:98}).toFile('assets/stand.webp')
