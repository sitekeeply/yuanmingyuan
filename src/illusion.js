// At the east end of the square river painted flats recede between two
// gateways. Project the town onto pairs of masonry walls from a station
// on the west bank. Each wall is solid, has a back, and can be walked round.
import {PI,cos,sin,hypot,atan2,mix,max,round} from './math.js'
import {white,bone,profile,slab} from './mouldings.js'
import {stoneCourse,relief} from './reliefs.js'
import {roof} from './roof.js'
import {vessel} from './orders.js'
import {ground as G} from './world.js'
import * as S from './surfaces.js'

const pair=[-1,1], ochre=0xd2a359,gold=0xe8b65e,cream=0xdac6a3
const Z=201, station=2164.19, wallX=2340.733, width=31.12
const horizon=.707, bottom=.874, height=17.386
const viewY=G+(bottom-horizon)*height
const outward=(x,u)=>(u-.5)*width*(x-station)/(wallX-station)
const pixelY=(x,v)=>viewY+height*(horizon-v)*(x-station)/(wallX-station)
const left=[
  [0,.052],[.026,.087],[.031,0],[.067,0],[.069,.138],[.166,.239],[.195,.275],
  [.212,.36],[.249,.316],[.274,.347],[.286,.411],[.342,.479],
  [.37,.498],[.398,.56],[.435,.595],[.491,.626],[.5,.623]
]
const right=[
  [0,.081],[.029,.102],[.032,.017],[.065,.015],[.066,.144],[.165,.226],[.199,.286],
  [.216,.368],[.234,.375],[.26,.413],[.294,.427],[.34,.499],
  [.373,.521],[.412,.584],[.469,.613],[.5,.623]
]
function cut(points,u){
  let j=1
  while(j<points.length-1&&u>points[j][0])j++
  const [a,b]=points[j-1],[x,y]=points[j]
  return mix(b,y,(u-a)/(x-a))
}
function stage(w,id,s,from,to,H){
  // A narrow overlap hides each join from the intended viewpoint.
  const behind=!s
  const slope=behind?0:1.708
  const start=behind?2363.104:wallX+id*3.318
  const end=start+slope
  const leftToRight=behind||s<0
  const U=u=>s>0?1-u:u
  const A=outward(start,U(from)),B=outward(end,U(to))
  const x=(start+end)/2,z=Z+(A+B)*.5
  const L=hypot(slope,B-A),angle=atan2((A-B)*(leftToRight?1:-1),slope*(leftToRight?1:-1))
  const N=behind?38:id===0?112:max(6,round(L*4))
  const maxH=behind?9.392:16.038
  w.block(x+.178,z,L,.457,G-.082,maxH,angle)
  w.draw(x,G,z,angle,g=>{
    const trace=[]
    
    for(let i=0;i<=N;i++){
      const t=i/N,frac=leftToRight?t:1-t
      const X=mix(start,end,frac),P=mix(A,B,frac)
      const u=.5+P/width*(wallX-station)/(X-station)
      let v=behind?.421+.036*cos((u-.34)*18)+.009*sin(t*26.13):cut(H,s>0?1-u:u)
      if(!behind&&id>=2)v+=.04
      const h=pixelY(X,v)-G
      trace.push({u,v,x:(t-.5)*L,h,X})
    }
    // Ramparts are plastered at the back. Artwork is applied only to
    // the west face, in the original perspective rather than stretched.
    const front=[[-L/2,-.147],...trace.map(o=>[o.x,o.h]),[L/2,-.147]]
    slab(g,front,-.001,.416,0xd4ba90,S.Stucco,1,false)
    const k=g.count
    for(let i=0;i<=N;i++){
      const {x,h,u,v,X}=trace[i]
      let y=G+.067
      let b=horizon+(viewY-y)*(wallX-station)/(X-station)/height
      for(const [Y,V] of [[.013,b+.003],[h-.014,v+.0006]])g.v(x,Y,.001,0,0,1,0xfffdf3,S.Perspective,u,V,.983)
      if(i)g.quad(k+2*i-2,k+2*i,k+2*i+1,k+2*i-1)
    }
    if(!g.far){
      const lip=trace.map(o=>[o.x,o.h])
      profile(g,lip,[[-.075,-.48],[-.087,.056],[-.046,.09],[.034,.096],[.054,-.497]],cream,S.Stone)
      g.box(0,.042,-.197,L+.072,.243,.601,0xc3ae8b,S.Blocks)
      if(g.near)for(let i=1;i<N;i++){
        const {x,h}=trace[i]
        if(i%8===0)g.box(x,h*.48,-.506,.211,h*.988,.223,0xad9074,S.Wood)
      }
    }
  })
}

function riverGate(g){
  const r=1.438,h=4.311,a=3.593,top=7.248,d=1.877
  for(let s of pair){
    g.box(s*(a+r)*.5,top*.5,0,a-r,top+.018,d*2,ochre,S.Blocks)
    if(g.far)continue
    for(let i=0;i<7;i++){
      const y=i*.574+.242
      g.box(s*(a+r)*.5,y,0,a-r+(i%2?.219:.06),.553,d*2+.262,i%2?0xc09b6a:0xd8b97a,S.Stone)
      g.box(s*(a-.621),y,0,1.166,.536,d*2+.589,biscuit(i),S.Stone)
    }
    g.box(s*(a+r)*.5,h-.091,0,a-r+.541,.293,d*2+.889,bone,S.Stone)
    g.box(s*(a+r)*.5,h+.08,0,a-r+.422,.124,d*2+.772,ochre,S.Stone)
  }
  const n=g.near?38:16
  const circle=(t,r)=>[r*sin(PI*(t-.5)),h+r*cos(PI*(t-.5))]
  const arch=Array.from({length:n+1},(_,i)=>circle(i/n,r))
  slab(g,[[-a,top],[-a,h],...arch,[a,h],[a,top]],d,2*d,cream,S.Stone)
  stoneCourse(g,[[6.691,a+.044,d+.089],[6.778,a+.197,d+.227],[6.973,a+.349,d+.372],
    [7.043,a+.395,d+.391],[7.097,a+.423,d+.427],[7.261,a+.421,d+.415]],bone)
  if(!g.far)for(let s of pair)g.at(0,0,s*d,s<0?PI:0,()=>{
    profile(g,arch,[[-.006,-.05],[0,.082],[.033,.124],[.108,.149],[.156,.106],[.181,.031]],ochre)
    for(let j=0;j<13;j++) {
      const inner=j/13+.002,outer=(j+1)/13-.002
      const top=j===6?2.529:2.366
      slab(g,[circle(inner,r+.144),circle(outer,r+.144),circle(outer,top),circle(inner,top)],.217,.251,biscuit(j+1))
    }
    for(let k of pair){
      g.box(k*(a-.579),5.598,.019,.978,2.233,.22,ochre,S.Stone)
      g.panel(k*(a-.579),5.602,.142,.809,1.875,0xd5bd96,S.ScrollLeaf)
      g.stamp(relief(S.ScrollLeaf,1.89),k*(a-.579),5.602,.145,0,33,.802,1.874,.175,bone)
      g.box(k*(a-.571),6.653,.136,1.381,.168,.63,bone,S.Stone)
    }
  })
  roof(g,8.411,5.227,7.443,{style:'wudian',col:0xb5723c,trim:0x987343,lift:.071,rise:1.857,projection:.469})
  vessel(g,0,9.439,0,1.472,gold,true)
}
function biscuit(i){return i%2===1?0xe6c587:0xdabc86}

function landing(g){
  for(let j=0;j<10;j++){
    const y=-.159+j*.171,r=5.739-.285*j,b=3.874-.347*j
    const outline=[[-r,-.569],[-r,.121],[-r+.117,.283],[-r+1.145,b-.067],[-r+1.344,b],
      [r-1.344,b],[r-1.145,b-.067],[r-.117,.283],[r,.121],[r,-.569]]
    const p=g.count,n=outline.length
    for(const [x,z] of outline)g.v(x,y,z,0,1,0,white,S.Stone,x*.293,z*.317)
    for(let i=1;i<n-1;i++)g.idx.push(p,p+i,p+i+1)
    for(let i=1;i<n;i++){
      const [a,b]=outline[i-1],[x,z]=outline[i]
      g.face([a,y-.23,b],[x,y-.23,z],[x,y,z],[a,y,b],bone,S.Stone,hypot(x-a,z-b)*.414,.08,.857)
      if(g.near)g.rod([a,y-.049,b],[x,y-.049,z],.026,.026,bone,6,S.Stone)
    }
  }
}
function quay(w,x1,z1,x2,z2){
  const L=hypot(x2-x1,z2-z1),a=atan2(z1-z2,x2-x1),n=Math.ceil(L/34)
  for(let j=0;j<n;j++){
    const t=(j+.5)/n,x=mix(x1,x2,t),z=mix(z1,z2,t),width=L/n
    w.draw(x,G,z,a,g=>{
      const e=width*.5
      g.face([-e,-2.341,1.267],[e,-2.341,1.267],[e,-.043,.074],[-e,-.043,.074],0xbfb8a5,S.Blocks,width*.165,.619,.939)
      g.box(0,-.083,-.151,width+.038,.212,.642,bone,S.Stone)
      if(!g.far)for(let i=0;i<5;i++){
        const x=i*.231
        g.box(0,-.339-i*.369,.112+x*.492,width+.017,.351,.415,0xc7bfa9,S.Blocks)
      }
      if(g.far)return
      const count=round(width/1.289)
      for(let k=0;k<count;k++){
        const X=width*((k+.5)/count-.5)
        g.box(X,.042,-.109,width/count-.009,.143,.739,k%3?0xd2cbb8:0xded4c0,S.Stone)
      }
    })
  }
}

export function paintings(w) {
  w.rectPools.push({x:2252,z:201,w:162,d:32})
  // Seven pairs follow the interpretation in the park's introduction.
  w.flat(2351.17,Z,32.193,45.84,G,0,false)
  w.flat(2338.698,Z,7.231,35.693,G,0,false)
  w.reserve(2347,Z,38.717,54.473)
  const divisions=[.002,.176,.255,.319,.367,.409,.445,.469]
  for(const s of pair){
    for(let i=0;i<7;i++)stage(w,i,s,divisions[i]-(i?.023:0),divisions[i+1]+.006,s<0?left:right)
    const z=Z+s*14.947
    w.draw(2338.269,G,z,-PI/2,riverGate)
    w.roofs.push({x:2338.269,z,w:3.914,d:7.239,col:ochre,a:0})
    for(let k of pair)w.block(2338.269,z+k*2.413,4.223,2.201,G,7.329)
  }
  stage(w,7,0,.262,.738)
  w.draw(2333.787,0,Z,-PI/2,landing)
  for(let j=0;j<10;j++)w.walk(2333.782-(3.832-.357*j)*.5,Z,3.838-.357*j,8.67-j*.529,-.159+j*.171)
  for(let s of pair){
    quay(w,2252+81.548*s,201+s*16.337,2252-81.548*s,201+s*16.337)
    quay(w,2333.669,Z+s*(s>0?3.073:16.37),2333.669,Z+s*(s>0?16.37:3.073))
    w.flat(2252,201+s*20.271,163.992,5.916,G,0,false)
  }
  quay(w,2170.433,217.348,2170.433,184.628)
}
