// Fangwai Guan. Five flat spans crossed the transverse canal. A narrow
// waist opens onto the two aprons. Distances along the deck are in metres.
import {PI,TAU,cos,sin,hypot,mix,max,min,random,tint,round,abs,atan2} from './math.js'
import {ground as G} from './world.js'
import {stoneCourse,relief} from './reliefs.js'
import {curve,slab,profile,volute,bone,white} from './mouldings.js'
import {vessel} from './orders.js'
import * as S from './surfaces.js'

const pair=[-1,1],umber=0xb69057,gilt=0xc89a4a,dark=0x795b2e
const X=1795,Z=190,L=4.625,span=1.85
const sunken=0xaa9983,cap=0xd8cbb0,cream=0xe0c993
const waist=z=>1.775+1.875*(z/L)**2
function coping(g){
  const n=g.near?48:16,r=random(1489)
  const point=(z,y,s,t=0)=>[(waist(z)+t)*s,y,z]
  const bands=g.far?[[-.44,-.019],[-.11,.0],[.039,0]]:[
    [-.482,-.058],[-.441,.024],[-.394,.037],[-.291,.027],[-.263,-.039],
    [-.243,-.049],[-.201,-.047],[-.187,-.018],[-.153,.061],[-.106,.086],
    [-.086,.084],[-.052,.096],[-.033,.101],[.014,.099],[.031,.088],[.068,.034],
    [.075,-.281],[.036,-.313]
  ]
  for(let i=0;i<n;i++){
    const a=L*(i*2/n-1),b=L*((i+1)*2/n-1)
    const at=(z,v)=>[v*waist(z),.016,z]
    g.face(at(a,-1),at(b,-1),at(b,1),at(a,1),0xb8ac94,S.Stone,span,.216)
    g.face(point(a,-.482,-1,-.06),point(a,-.482,1,-.06),point(b,-.482,1,-.06),point(b,-.482,-1,-.06),
      sunken,S.Blocks,1.91,.084)
    for(let s of pair)for(let j=1;j<bands.length;j++){
      const [y,t]=bands[j-1],[h,u]=bands[j]
      const p=z=>point(z,y,s,t),q=z=>point(z,h,s,u)
      const v=s<0?a:b,w=s<0?b:a
      g.face(p(v),p(w),q(w),q(v),j<7?0xbfae93:cap,j<5?S.Blocks:S.Stone,(b-a)*.422,hypot(h-y,u-t)*.478,j<7?.811:1)
    }
  }
  if(!g.far){
    // Long masonry joints run parallel to the coping and flare with it.
    const rows=14
    for(let j=0;j<rows;j++){
      const a=mix(-L,L,j/rows),b=mix(-L,L,(j+1)/rows)
      const count=round(waist((a+b)/2)*2/1.221)
      for(let i=0;i<count;i++){
        const c=tint(i===0||i===count-1?0xb7a792:0xddd1b8,.962+.067*r())
        const y=.037+.003*r()
        const at=(u,z)=>[(u*2-1)*(waist(z)-.242),y,z]
        const u=(i+.004)/count,v=(i+.996)/count
        g.face(at(u,b-.004),at(v,b-.004),at(v,a+.004),at(u,a+.004),c,S.Stone,.392,.252)
      }
    }
  }
  for(let j=0;j<=5;j++){
    const z=(j-2.5)*span,w=waist(z)
    const end=j===0||j===5
    const D=end?.414:.218
    g.at(0,0,z,0,()=>{
      g.box(0,-1.49,0,2*w-.049,2.174,D*2,sunken,S.Blocks)
      if(g.far)return
      stoneCourse(g,[[-1.589,w+.081,D+.06],[-1.413,w+.073,D+.049],[-1.306,w-.021,D],
        [-1.187,w-.047,D-.028],[-.884,w-.047,D-.028],[-.831,w+.033,D+.079],
        [-.794,w+.064,D+.097],[-.756,w+.121,D+.118],[-.721,w+.133,D+.151],
        [-.637,w+.144,D+.167],[-.542,w+.209,D+.258],[-.474,w+.246,D+.287]],0xbbad95)
      for(let s of pair)g.at(w*s,0,0,s*PI/2,()=>{
        g.box(0,-.907,.092,.54,.717,.342,bone,S.Stone)
        g.panel(0,-.907,.272,.466,.551,0xe5d3af,S.ScrollLeaf)
        g.stamp(relief(S.ScrollLeaf),0,-.907,.276,0,67,.469,.569,.176,bone)
        for(let k of pair)volute(g,k*.243,-.799,.29,.193,k>0?.69:PI-.69,k,bone)
      })
    })
  }
}

// Each rail panel has sloping shoulders, two cast volutes and a small
// medallion, with an unfilled space below the handrail.
const panels=detail=>g=>{
  const arch=curve([[-.5,1.071],[-.38,1.088],[-.307,.963],[-.237,.774],[-.14,.708],
    [0,.676],[.14,.708],[.237,.774],[.307,.963],[.38,1.088],[.5,1.071]],detail?6:2)
  profile(g,arch,[[-.068,-.064],[-.073,.038],[-.053,.061],[-.029,.064],[-.009,.086],
    [.018,.069],[.056,.057],[.058,-.056],[.003,-.083],[-.048,-.076],[-.068,-.064]],gilt,S.Bronze)
  for(let s of pair){
    const path=curve([[.461,1.032],[.416,.83],[.377,.522],[.4,.277],[.341,.137],
      [.253,.138],[.197,.284],[.241,.409],[.307,.357],[.294,.253],[.261,.293]],detail?5:2)
    const lower=curve([[.406,.122],[.216,.158],[.136,.259],[.108,.413],[.069,.563],[0,.587]],detail?4:2)
    const scroll=(line,r,c,z=0)=>g.pipe(line.map(([x,y])=>[x*s,y,z]),r,c,detail?9:5,S.Bronze)
    scroll(path,.047,umber)
    scroll(lower,.033,gilt)
    if(!detail)continue
    scroll(path,.012,gilt,.042)
    scroll(lower,.011,honey,.026)
    for(let k=0;k<5;k++){
      const y=.312+.063*k
      const a=curve([[.372,y],[.31,y+.093],[.315,y+.146],[.351,y+.111]],4)
      scroll(a,.019,gilt,.016)
    }
    scroll(curve([[.131,.751],[.207,.792],[.229,.881],[.179,.934],[.148,.876]],5),.019,honey)
    g.orb(.258*s,.293,.01,.044,.055,.062,gilt,S.Bronze,9,6)
    const p=curve([[.188,.173],[.077,.242],[.042,.333],[.102,.385]],5)
    scroll(p,.022,gilt)
  }
  g.orb(0,.531,0,.073,.129,.092,gilt,S.Bronze,9,5)
  if(detail){
    g.pipe(arch.map(([x,y])=>[x,y+.051,.059]),.014,0xead08d,7,S.Bronze)
    for(let s of pair)g.orb(0,.534,.078*s,.038,.088,.033,0x6f9a82,S.Kiln,9,7)
  }
}
const honey=0xe3b673
const scroll=panels(true),small=panels(false)
scroll.level=d=>d<16?scroll:small
function stand(g){
  stoneCourse(g,[[0,.211,.214],[.116,.213,.214],[.158,.177,.184],[.221,.156,.166],[.25,.141,.133],
    [.862,.12,.119],[.937,.138,.141],[.991,.157,.148],[1.054,.189,.164],
    [1.116,.198,.171],[1.159,.164,.139]],0xc7ac7b)
  for(let j=0;j<4;j++)g.at(0,0,0,PI*.5*j,()=>{
    g.panel(0,.557,.143,.211,.59,0xecc783,S.ScrollLeaf)
    g.box(0,.992,.152,.289,.03,.037,gilt,S.Bronze)
  })
}
function fence(w,path,flowers=false,collision=true) {
  path.forEach(([x,z],j)=>{
    const side=path[j===path.length-1?j-1:j+1]
    const q=atan2(z-side[1],side[0]-x)
    w.draw(x,G+.048,z,q,g=>{
      if(g.far)return
      if(g.near)g.stamp(stand,0,0,0,0,197,1)
      else g.box(0,.593,0,.327,1.131,.311,cream,S.Stone)
      vessel(g,0,1.156,0,flowers?.714:.531,gilt,true)
    })
    if(!j)return
    const [u,v]=path[j-1],L=hypot(x-u,z-v)
    const rot=atan2(v-z,x-u)
    w.draw((x+u)*.5,G+.045,(z+v)*.5,rot,g=>{
      if(g.far)return
      g.box(0,.029,0,L+.021,.189,.273,cap,S.Stone)
      g.box(0,.139,0,L+.029,.058,.228,0xb48e52,S.Bronze)
      if(g.near)g.stamp(scroll,0,0,0,0,157,L-.093,1,1)
      else g.box(0,.919,0,L,.126,.151,umber,S.Bronze)
    })
    if(collision)w.block((x+u)*.5,(z+v)*.5,L+.041,.237,G,1.242,rot)
  })
}
function channel(w) {
  w.rectPools.push({x:X,z:Z,w:44,d:8})
  for(let s of pair){
    w.walk(X,Z+s*5.01,7.467,1.831,G+.017)
    w.platform(X,Z+s*5.374,7.563,1.739,G+.012,-.3)
    for(let i of pair){
      const d=9.323
      w.draw(X+i*12.768,G,Z+s*4.212,0,g=>{
        g.box(0,-1.201,0,d*2+.18,2.28,.83,sunken,S.Blocks)
        g.box(0,-.231,0,d*2+.182,.294,1.101,0xa4967f,S.Stone)
        if(g.far)return
        g.box(0,-.099,0,d*2+.24,.19,1.231,0xb8a788,S.Stone)
        if(g.near)for(let j=-7;j<=7;j++){
          g.box(1.244*j,.03,0,1.228,.128,1.282,j%3?0xb6ac92:0xc0b29e,S.Stone)
        }
      })
      w.walk(X+i*12.768,Z+s*4.724,18.774,2.031,G+.035)
    }
    w.draw(X+s*22.124,G,Z,0,g=>{
      g.box(0,-1.131,0,1.252,2.114,8.79,sunken,S.Blocks)
      g.box(0,-.072,0,1.353,.177,8.818,bone,S.Stone)
    })
    w.walk(X+s*22.451,Z,1.892,9.368,G)
  }
}
export function westernBridge(w){
  channel(w)
  w.draw(X,G,Z,0,coping)
  w.edges.push({x1:X,z1:Z-L,x2:X,z2:Z+L,w:4.796,y:G})
  for(let i=0;i<32;i++){
    const z=2*L*((i+.5)/32-.5)
    w.walk(X,Z+z,2*waist(z),L/16,G+.043)
  }
  for(let s of pair){
    const strip=Array.from({length:6},(_,j)=>{
      const z=(j-2.5)*span
      return [X+s*(waist(z)-.091),Z+z]
    })
    fence(w,strip,true)
    for(let t of pair){
      const a=Z+t*5.121
      fence(w,Array.from({length:6},(_,i)=>[X+s*(4.69+i*2.292),a+t*.143*cos(i*PI*.8)]),false)
    }
    // Short flourishes along the approach, with a gap at the crossing.
    fence(w,[[4.433,194.928],[3.44,196.276],[3.061,198.14],[3.101,200.041],[3.563,202.021],[4.443,203.544]]
      .map(([x,z])=>[X+s*x,z]),true)
    fence(w,[[4.316,210.294],[3.353,211.604],[2.766,213.424],[2.687,215.29],[2.963,216.638]]
      .map(([x,z])=>[X+s*x,z]),false)
  }
}
