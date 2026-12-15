// Export the same slopes, buildings and trees seen by the viewer. No GPU
// features or external source files are required to recompute this field.
import {chromium} from 'playwright-core'
import {readdirSync,readFileSync, writeFileSync,openSync,closeSync,writeSync,rmSync,mkdtempSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {sceneModel} from './sceneModel.mjs'
import {Draft} from '../../src/mesh.js'
import {times} from '../../src/light.js'

const dir=process.env.LIGHT_CACHE||mkdtempSync(join(tmpdir(),'reflected-light-'))
const f=join(dir,'triangles.dat'),cmd=join(dir,'indirect')
async function exportScene(){
  const browser=await chromium.launch({
    ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),
    args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']
  })
  // The canvas that rasterises the paths and water boundaries is the one
  // in our own viewer. Use the current offline build for those metrics.
  try{
    const page=await browser.newPage({offline:true,viewport:{width:560,height:350}})
    await page.goto(new URL('../../index.html',import.meta.url).href)
    await page.waitForFunction(()=>window.tour?.garden?.foliage,undefined,{timeout:60000})
    const fd=openSync(join(dir,'land.dat'),'w')
    try {
      await page.exposeFunction('streamHeights',part=>writeSync(fd,Buffer.from(part,'base64')))
      await page.evaluate(async()=>{
        const w=tour.garden,land=w.terrain
        const stride=2560,height=1984,q=stride*height
        // Signed terrain height in cm followed by the coverage of paving.
        const bytes=new Uint8Array(3*q)
        const y=new Int16Array(bytes.buffer,0,q)
        for(let i=0;i<q;i++){
          y[i]=Math.round(land.alt[i]*100)
          bytes[q*2+i]=land.land.image.data[4*i]
        }
        for(let i=0;i<bytes.length;i+=49152)await window.streamHeights(btoa(String.fromCharCode(...bytes.subarray(i,i+49152))))
        const crowns=[]
        for(const {x,y,z,size,sy,k} of w.foliage) {
          if(x<-23||z<-23||x>2423||z>1840)continue
          const r=[3.4,4,3,3.17,1.4,3.67,3.05,1.5,5][k]*size
          crowns.push(x,y+sy*(k===5?2.95:7.261),z,r,sy*(k===5?2.34:3.61))
        }
        const a=new Uint8Array(new Float32Array(crowns).buffer)
        for(let i=0;i<a.length;i+=49152)await window.streamHeights(btoa(String.fromCharCode(...a.subarray(i,i+49152))))
      })
    }finally{closeSync(fd)}
  } finally{await browser.close()}
  const w=sceneModel()
  const fd=openSync(f,'w'),vertices=new Float32Array(13*4096)
  const lamps=[]
  let n=0,count=0
  const flush=()=>{
    if(n)writeSync(fd,Buffer.from(vertices.buffer,0,n*4))
    count+=n/13
    n=0
  }
  try{
    writeSync(fd,Buffer.from(new Float32Array(times.slice(0,3).flatMap(t=>[...t.sun,...t.direct,...t.ambient])).buffer))
    for(const cell of w.groups.values()){
      for(const o of cell.items){
        const g=new Draft(1)
        g.at(o.x,o.y,o.z,o.a,()=>o.fun(g))
        lamps.push(...g.lights)
        const {idx,p,c,uv}=g
        for(let k=0;k<idx.length;k+=3){
          const a=3*idx[k],b=3*idx[k+1],d=3*idx[k+2]
          const u=p[b]-p[a],v=p[b+1]-p[a+1],t=p[b+2]-p[a+2]
          const x=p[d]-p[a],y=p[d+1]-p[a+1],z=p[d+2]-p[a+2]
          if((v*z-t*y)**2+(t*x-u*z)**2+(u*y-v*x)**2<.00013)continue
          for(let i of [a,b,d]){
            vertices[n++]=p[i];vertices[n++]=p[i+1];vertices[n++]=p[i+2]
          }
          let j=idx[k]*4
          for(let l=0;l<3;l++)vertices[n++]=c[j++]/255
          vertices[n++]=uv[a+2]
          if(n===vertices.length)flush()
        }
      }
    }
    flush()
  }finally{closeSync(fd)}
  writeFileSync(join(dir,'lamps.dat'),Buffer.from(new Float32Array(lamps).buffer))
  console.log(count,'triangles',lamps.length/4,'lamps')
}
try{
  if(!process.env.RELIGHT)await exportScene()
  if(!process.env.DUMP_ONLY){
    execFileSync('c++',['-std=c++17','-O3','-pthread','tools/carving/courtlight.cpp','-o',cmd],{stdio:'inherit'})
    execFileSync(cmd,[dir,process.env.ILLUMINATION||'assets/light.rel'],{stdio:'inherit'})
  }
}finally{
  if(!process.env.LIGHT_CACHE)rmSync(dir,{recursive:true,force:true})
}
