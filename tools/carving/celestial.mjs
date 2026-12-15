// Develop upper-hemisphere HDR negatives from Poly Haven, keeping the real
// azimuth/elevation of the sun in each. West is +pi, with north at -pi/2.
// Shades of sky below the horizon are intentionally never packed.
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js'
import {FloatType} from 'three'
import {readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import sharp from 'sharp'

const dir=process.argv[2]
const dim=process.env.SKY_SIZE||'8k'
async function develop(name,resolution,exposure) {
  const file=join(dir,name+'_puresky_hdri_'+resolution+'.hdr')
  if(!existsSync(file))throw new Error('Need '+file)
  const fileBuffer=readFileSync(file)
  const stream=fileBuffer.buffer.slice(fileBuffer.byteOffset,fileBuffer.byteOffset+fileBuffer.byteLength)
  const {width,height,data}=new HDRLoader().setDataType(FloatType).parse(stream)
  const H=height/2
  const values=[]
  let peak=0
  for(let j=0;j<width*H;j++){
    let k=j*4
    const L=.214*data[k]+.703*data[k+1]+.083*data[k+2]
    if(L>peak)peak=L
    if(j%331===0)values.push(L)
  }
  let x=0,y=0,energy=0
  for(let j=0;j<width*H;j++){
    let k=j*4
    let l=.214*data[k]+.703*data[k+1]+.083*data[k+2]
    if(l>peak*.72){x+=l*(j%width+.5);y+=l*(Math.floor(j/width)+.5);energy+=l}
  }
  values.sort((a,b)=>a-b)
  const mid=values[Math.floor(values.length*.48)]
  console.log(name,'median',mid.toFixed(5),'centre', (x/energy/width).toFixed(6), (90*(1-y/energy/H)).toFixed(5))
  const pixels=Buffer.alloc(width*H*3)
  for(let k=0;k<width*H;k++)for(let c=0;c<3;c++){
    let v=Math.sqrt(Math.max(0,data[k*4+c])/mid)*exposure
    let out=v<.709?v:.709+.291*(1-Math.exp((.709-v)*3.436))
    pixels[k*3+c]=Math.round(out*255)
  }
  return sharp(pixels,{raw:{width,height:H,channels:3}})
}

if(!process.env.SKIP_DAY)await (await develop('kloofendal_48d_partly_cloudy',dim,.676))
    .webp({quality:95}).toFile('assets/cloud.webp')
// Both horizons share one sampler on the GPU.
const morning=await (await develop(process.env.SUNRISE||'table_mountain_1','4k',.57)).png().toBuffer()
const nightfall=await (await develop(process.env.SUNSET||'rocky_ridge','4k',.539)).png().toBuffer()
await sharp({create:{width:4096,height:2048,channels:3,background:'#454564'}})
  .composite([{input:morning,left:0,top:0},{input:nightfall,left:0,top:1024}])
  .webp({quality:95}).toFile('assets/dusk.webp')
