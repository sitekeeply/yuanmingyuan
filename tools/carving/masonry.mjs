// CC0 rock_wall_06 from Poly Haven. Store height, the two normal components
// and ambient occlusion in the existing material arrays.
import path from 'node:path'
import sharp from 'sharp'
const name='rock_wall_06'
const read=(suffix)=>sharp(path.join(process.argv[2],name+'_'+suffix+'.jpg')).resize(512,512).removeAlpha().toColourspace('srgb').raw().toBuffer()
const [d,n,a,h]=await Promise.all(['Diffuse_2k','nor_gl_1k','arm_1k','Displacement_1k'].map(read))
const byte=x=>Math.round(Math.min(255,Math.max(0,x)))
for(let i=0;i<d.length;i+=3){
  const ambient=.419+.74*a[i]/255
  for(let j=0;j<3;j++)d[i+j]=byte((d[i+j]*1.26-41)*ambient)
  n[i+1]=255-n[i+1]
  n[i+2]=h[i]
}
for(const [id,map] of [[name,d],['relief_'+name,n]]){
  await sharp(map,{raw:{width:512,height:512,channels:3}}).webp({quality:96,smartSubsample:true}).toFile('assets/'+id+'.webp')
}

// Nine paving stones. Preserve the finish on the surface of each one.
// The renderer handles joints, visible damage and the course arrangement.
async function pavers(){
  const map=key=>sharp(path.join(process.argv[2],'large_floor_tiles_02_'+key+'_1k.jpg')).resize(512,512).removeAlpha().toColourspace('srgb').raw().toBuffer()
  const [d,n,a]=await Promise.all(['Diffuse','nor_gl','arm'].map(map))
  for(let i=0;i<n.length;i+=3){
    n[i]=byte(127.5+11*(n[i]-125.22))
    n[i+1]=byte(127.5-11*(n[i+1]-124.74))
    n[i+2]=byte(127.5+1.96*(a[i]-202)+1.68*(a[i+1]-213))
    for(let j=0;j<3;j++)d[i+j]=byte(d[i+j]*(.366+.00353*a[i]))
  }
  for(const [id,map] of [['large_floor_tiles_02',d],['relief_large_floor_tiles_02',n]]){
    await sharp(map,{raw:{width:512,height:512,channels:3}}).webp({quality:94,smartSubsample:true}).toFile('assets/'+id+'.webp')
  }
}
await pavers()

// Triplanar mineral and lichen layers use one sampler read per plane.
// Red/green are local slopes. Blue is the measured pigment, darkened
// by ambient occlusion in deep cracks.
for(const [name,x,y,boost] of [['marble_rock_01',127,127,1.36],['lichen_rock',130,132,1.35]]){
 const load=key=>sharp(path.join(process.argv[2],name+'_'+key+'_1k.jpg')).resize(512,512).removeAlpha().toColourspace('srgb').raw().toBuffer()
 const [c,n,a]=await Promise.all(['Diffuse','nor_gl','arm'].map(load))
 for(let i=0;i<n.length;i+=3){
   n[i]=byte(127.5+boost*(n[i]-x))
   n[i+1]=byte(127.5-boost*(n[i+1]-y))
   const green=(.23*c[i]+.597*c[i+1]+.173*c[i+2])
   n[i+2]=byte(green*(.237+.00336*a[i]))
 }
 await sharp(n,{raw:{width:512,height:512,channels:3}}).webp({quality:94,smartSubsample:true}).toFile('assets/relief_'+name+'.webp')
}
