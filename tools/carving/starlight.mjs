// NASA's Scientific Visualization Studio, Ernie Wright. Both maps are
// intended for computer graphics. See the credits in the offline article.
// Input from https://svs.gsfc.nasa.gov/4720/ and /4851/.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js'
import { FloatType } from 'three'

const folder=process.argv[2]
const raw=fs.readFileSync(path.join(folder,'starmap_2020_4k.exr'))
const {width,height,data}=new EXRLoader().setDataType(FloatType)
  .parse(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
const sky=Buffer.alloc(width*height*3)
for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const k=(j*width+i)*4
  const P=((height-1-j)*width+i)*3
  for(let c=0;c<3;c++){
    const L=Math.max(0,data[k+c])
    sky[P+c]=Math.round(Math.min(255,255*Math.pow(L,.773)))
  }
}
await sharp(sky,{raw:{width,height,channels:3}}).webp({quality:85}).toFile('assets/celestial.webp')
await sharp(path.join(folder,'lroc_color_2k.jpg')).resize(1024).webp({quality:93}).toFile('assets/selene.webp')
