// Forged leaves paired on either side of the through passage. Scrolls and
// nails use instanced geometry so that their silhouette is open to the sky.
import {PI,TAU,max,sqrt,cos,sin,round} from './math.js'
import {curve} from './mouldings.js'
import {Bronze,Coating} from './surfaces.js'

const pair=[-1,1], dark=0x493b30,gilt=0xc4934e,strap=0x67482e

function ironRing(g,x,y,z,r,radius,c,n=32){
  g.pipe(Array.from({length:n+1},(_,j)=>[x+r*cos(TAU*j/n),y+r*sin(TAU*j/n),z]),radius,c,6,Bronze)
}

const fleuron=detail=>g=>{
  const N=detail?14:7
  for(const k of pair)for(const s of pair){
    const line=curve([[0.,.388],[.179,.204],[.345,.302],[.377,.42],[.211,.463],[.048,.407]],detail?4:2)
    const lobe=Array.from({length:N+1},(_,j)=>{
      const t=j/N,a=PI*(.024+t*2.732),r=.246*(1.-.849*t)
      return [s*(.251+r*cos(a)),k*(.035+r*sin(a)),.005]
    })
    g.pipe(lobe,.018,dark,detail?7:4,Bronze)
    if(!detail)continue
    g.pipe(line.map(([x,y])=>[s*x,k*y,.027]),.022,strap,6,Bronze)
    const [x,y,z]=lobe.at(-1)
    g.orb(x,y,z,.038,.037,.023,gilt,Bronze,6,4)
    g.orb(.179*s,.202*k,.048,.031,.028,.025,gilt,Bronze,6,4)
  }
  g.box(0,0,.021,.041,.987,.05,dark,Bronze)
  if(detail){
    ironRing(g,0,0,.026,.127,.024,gilt,17)
    g.orb(0,0,.053,.089,.097,.05,gilt,Bronze,12,6)
  }
}
const stem=fleuron(true),plain=fleuron(false)
stem.level=d=>d<14?stem:plain

// Fanlights may be circular or segmental. Their bars radiate from a
// small boss on the springing line, in the plane of the transom.
export function glassFan(g,x,y,z,r,h,n=11){
  if(g.far)return
  g.at(x,y,z,0,()=>{
    const path=(t,q)=>[q*r*sin(t*PI),q*h*cos(t*PI),.012]
    for(let k of [.421,.763,.987]){
      const ring=Array.from({length:35},(_,i)=>path(i/34-.5,k))
      g.pipe(ring,k>.8?.038:.021,dark,6,Bronze)
    }
    g.box(0,0,0,2*r+.041,.115,.091,strap,Coating)
    for(let j=0;j<n;j++){
      let a=(j+.5)/n-.5
      const p=path(a,1)
      g.rod(path(a,.009),p,.021,.017,strap,5,Bronze)
      if(!g.near)continue
      for(let k of [.421,.763]){
        const [X,Y]=path(a,k)
        g.orb(X,Y,.034,.041,.043,.031,gilt,Bronze,7,4)
      }
      const [X,Y]=path(a,.874)
      ironRing(g,X,Y,.026,.076,.013,strap,10)
    }
    if(g.near){
      g.orb(0,.014,.083,.147,.148,.077,gilt,Bronze,15,7)
      g.box(0,.015,.061,2*r,.024,.021,gilt,Bronze)
    }
  })
}
export function openGate(g,x,z,width,height,dx=.13){
  if(g.far)return
  const w=width*.5-.056
  const nx=max(2,round((w-.118)/.489)),ny=max(2,round((height-.352)/.657))
  const sx=(w-.136)/nx,sy=(height-.294)/ny
  for(const s of pair)g.at(x+s*width*.5,0,z,-s*(PI/2-dx),()=>{
    const X=-s*w*.5
    for(let k of pair)g.box(X+k*(w*.5-.048),height*.5+.04,0,.096,height-.079,.143,dark,Coating)
    for(let j=0;j<=ny;j++){
      const y=.182+j*sy,large=j===0||j===ny
      g.box(X,y,0,w,large?.195:.049,large?.114:.069,dark,Bronze)
      if(!g.near)continue
      if(large)for(let i=0;i<nx*4;i++)
        g.orb(X+((i+.5)/(nx*4)-.5)*(w-.214),y,.063,.041,.038,.029,gilt,Bronze,6,4)
      if(!j)continue
      for(let i=0;i<nx;i++){
        const u=X+((i+.5)/nx-.5)*(w-.136)
        g.stamp(stem,u,y-sy*.5,0,0,66,sx,sy,.657)
      }
    }
    for(let i=1;i<nx;i++)g.box(X+(i-nx/2)*sx,height*.5,0,.038,height-.267,.041,dark,Bronze)
    if(!g.near)return
    for(let i=0;i<4;i++){
      const y=.39+1.21*i
      if(y>height-.08)continue
      g.post(-s*.018,y-.151,0,.081,.332,gilt,Bronze,13,.085,.921,true)
      for(const k of pair)g.box(-s*.174,y,k*.062,.348,.096,.042,gilt,Bronze)
    }
    for(const k of pair)g.at(-s*(w-.083),1.349,.084*k,k===1?0:PI,()=>{
      g.box(0,0,0,.223,.393,.063,strap,Bronze)
      g.orb(0,0,.041,.093,.098,.061,gilt,Bronze,14,8)
      ironRing(g,0,-.105,.086,.127,.023,gilt)
    })
  })
}

// Weave an iron mesh into a round-arched opening. The wire ends
// terminate in the intrados even at the two short outermost bars.
export function lattice(g,x,y,z,w,h,cap=0){
  if(g.far)return
  const count=g.near?round(w/.146):round(w/.371)
  const height=round((h-cap)/(g.near?.302:.588))
  const r=w*.5
  for(let j=0;j<=count;j++){
    const x0=w*(j/count-.5),b=h-cap+cap*sqrt(max(0,1-(x0/r)**2))
    const R=j%4?.0075:.011
    g.rod([x+x0,y,z],[x+x0,y+b,z],R,R,dark,5,Bronze)
  }
  for(let j=0;j<=height;j++){
    const y0=y+(h-cap)*j/height
    g.box(x,y0,z+.012,w,j%3?.014:.022,.024,strap,Bronze)
  }
  if(cap)glassFan(g,x,y+h-cap,z+.015,r,cap,9)
}
