// node tools/carving/verge.mjs <directory of Poly Haven ground scans + verge/ glTFs>
// The field and the foreground have to agree on the species, leaf silhouettes,
// size and pigmentation. Bake groups of the same blades to use beyond the macro range.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { MeshoptSimplifier as simplify } from 'meshoptimizer'
import { gltf, pack } from './specimens.mjs'
import { random, TAU, cos, sin, abs, min, max, floor, clamp, round } from '../../src/math.js'
const base=process.argv[2],directory=path.join(base,'verge')
const names=['grass_bermuda_01','grass_medium_01','grass_medium_02','dandelion_01','fern_02','nettle_plant','weed_plant_02']
const models=names.map(name=>gltf(name,directory).map(([m])=>m))
const originals=[],layers=[]
const side=640
async function tile(input){
 const i=layers.length
 layers.push({input:await input.resize(side,side).png().toBuffer(),left:i%5*side,top:floor(i/5)*side})
}
for(const name of names) {
 const mask=await sharp(path.join(directory,name+'_alpha.jpg')).greyscale().raw().toBuffer()
 const rgba=await sharp(path.join(directory,name+'_diff_1k.jpg'))
    .joinChannel(mask,{raw:{width:1024,height:1024,channels:1}}).raw().toBuffer()
 originals.push(rgba)
 await tile(sharp(rgba,{raw:{width:1024,height:1024,channels:4}}))
}
const r=random(2389),{save,finish}=pack()
function plant(id,index=0,x=0,z=0,angle=0,size=1,height=size){
 const src=models[id][index],xyz=src.xyz.slice(),normal=src.normal.slice()
 const c=cos(angle),s=sin(angle)
 for(let i=0;i<xyz.length;i+=3){
   const dx=xyz[i],dz=xyz[i+2],nx=normal[i],nz=normal[i+2]
   xyz[i]=x+size*(dx*c+dz*s)
   xyz[i+1]*=height
   xyz[i+2]=z+size*(dz*c-dx*s)
   normal[i]=nx*c+nz*s
   normal[i+2]=nz*c-nx*s
 }
 return {...src,xyz,normal}
}
// Rasterise unlit tufts with 4x multisampling and an upright orthographic
// camera. Cast the same slight tilt as on the corresponding curved meshes.
async function field(layer,width,height){
 const n=side*2
 const depth=new Float32Array(n*n).fill(-3),rgba=Buffer.alloc(4*n*n)
 function stroke(m,tex,gain){
   const {xyz,normal,uv,ids}=m
   const xy=xyz.slice()
   for(let i=0;i<xyz.length;i+=3){
     xy[i]=n*(.5+xyz[i]/width)
     xy[i+1]=n*(.943-(xyz[i+1]-.23*xyz[i+2])/height)
   }
   for(let j=0;j<ids.length;j+=3){
     const a=ids[j],b=ids[j+1],c=ids[j+2]
     const x=xy[a*3],y=xy[a*3+1],u=xy[b*3],v=xy[b*3+1],s=xy[c*3],t=xy[c*3+1]
     const dx=u-x,dy=v-y,rx=s-x,ry=t-y,det=dx*ry-dy*rx
     if(abs(det)<.0001)continue
     const x1=max(floor(min(x,u,s)),0),x2=min(max(x,u,s),n)
     const y1=max(floor(min(y,v,t)),0),y2=min(max(y,v,t),n)
     for(let row=y1;row<y2;row++)for(let col=x1;col<x2;col++){
       const U=((col+.5-x)*ry-(row+.5-y)*rx)/det
       const V=(dx*(row+.5-y)-dy*(col+.5-x))/det,W=1-U-V
       if(min(U,V,W)<0)continue
       const blend=(arr,d,k)=>W*arr[d*a+k]+U*arr[d*b+k]+V*arr[d*c+k]
       const z=blend(xyz,3,2),i=col+row*n
       if(depth[i]>z)continue
       const pos=(clamp(floor(blend(uv,2,1)*1024),0,1023)*1024+clamp(floor(blend(uv,2,0)*1024),0,1023))*4
       if(tex[pos+3]<96)continue
       depth[i]=z
       const l=gain*(.802+.137*abs(blend(normal,3,2))+.169*abs(blend(normal,3,1))+.116*(z/.071))
       for(let k=0;k<3;k++)rgba[4*i+k]=min(255,l*tex[pos+k])
       rgba[4*i+3]=255
     }
   }
 }
 const total=[63,48,69][layer]
 for(let j=0;j<total;j++){
   const x=(r()-.5)*width*.686,z=(r()-.5)*.139,f=1-4*x*x/(width*width)
   const gain=.856+.313*r()
   const size=(.841+.682*r())*f
   const a=r()*TAU
   if(layer===1 && j<7){
     stroke(plant(1,3+floor(r()*3),x,z,a,.688+.47*r(),.57+.29*r()), originals[1],gain)
   }else if(j<[12,19,16][layer]){
     const id=r()>.787?2:1
     stroke(plant(id,id===2?0:r()>.75?6:0,x,z,a,size,size*(.704+.247*r())), originals[id],gain)
   }else{
     const id=j%9===1?floor(2*r()):j%3===0?15+floor(6*r()):3+floor(6*r())
     stroke(plant(0,id,x,z,a,size), originals[0],gain)
   }
 }
 await tile(sharp(rgba,{raw:{width:n,height:n,channels:4}}))
}
await field(0,.593,.238)
await field(1,.627,.379)
await field(2,.582,.246)
await sharp({create:{width:5*side,height:2*side,channels:4,background:'#0000'}})
 .composite(layers).webp({quality:91,alphaQuality:96}).toFile('assets/wild.webp')

await simplify.ready
for(let layer=0;layer<3;layer++){
 const sets=[]
 for(let j=0;j<[13,15,10][layer];j++){
   const a=r()*TAU,d=.166*r()**.55
   const species=layer===2&&j%3===0?1:0
   const kind=species===1?11+floor(r()*6):j===3||j===5&&layer===2?floor(r()*2):j%3?3+floor(r()*6):15+floor(r()*6)
   const m=plant(species,kind,cos(a)*d,sin(a)*d,r()*TAU,.953+.771*r())
   sets.push([m,m.ids,species])
 }
 save(sets)
}
for(const [id,k,target] of [
 [1,0,551],[1,6,437],[2,0,516],[2,2,891],
 [1,3],[1,5],[2,4,1162],
 [3,0,4491],[3,2,1462],[4,0,1825],[4,2],
 [5,1,846],[5,4,1285],[6,0,1046],[6,3,792],
]){
 const m=models[id][k]
 const indices=target?simplify.simplify(m.ids,m.xyz,3,target*3,.022,['RegularizeLight','Permissive'])[0]:m.ids
 save([[m,indices,id]])
}
fs.writeFileSync('assets/wild.rel',finish())

for(const id of ['forest_leaves_03','brown_mud_leaves_01']){
 const load=type=>sharp(path.join(base,id+'_'+type+'_1k.jpg')).resize(512,512).removeAlpha()
 await load('Diffuse').webp({quality:92}).toFile('assets/'+id+'.webp')
 const normal=await load('nor_gl').raw().toBuffer(),arm=await load('arm').raw().toBuffer()
 for(let j=0;j<normal.length;j+=3){
   normal[j+1]=255-normal[j+1]
   normal[j+2]=round(.655*arm[j]+.345*arm[j+1])
 }
 await sharp(normal,{raw:{width:512,height:512,channels:3}}).webp({quality:95}).toFile('assets/relief_'+id+'.webp')
}
