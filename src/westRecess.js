// Small octagonal building between the aviary and the transverse canal.
// The passing path continues through both open bays.
import {ground as G} from './world.js'
import {PI,sin,cos,abs,max,min,sqrt,tint,random,TAU} from './math.js'
import {pitch} from './tiles.js'
import {pillar,vessel,gallery} from './orders.js'
import {stoneCourse,relief} from './reliefs.js'
import {arch} from './baroque.js'
import {curve,profile,slab,volute,bone,white} from './mouldings.js'
import * as S from './surfaces.js'

const X=1760.419,Z=207
const pair=[-1,1],cream=0xd7bd8c,gold=0xd7aa56,lime=0xe2c998,blue=0x49768b,brick=0xac784b
const radius=3.349,B=radius*sin(PI/8),C=radius*cos(PI/8),H=4.644
function cupola(g){
  const k=cos(PI/8),s=sin(PI/8)
  const band=(p,c=white,t=S.Stone)=>g.lathe(0,0,p,c,t,8,1,PI/8)
  const row=(r,y,h,extent)=>{
    const f=(u,t)=>[(u*2-1)*s*r*(1-t),y+h*(.561*t+.491*t*t)+.081*(2*u-1)**6*(1-t)**2,r*k*(1-t)]
    for(let j=0;j<8;j++)g.at(0,0,0,j*PI/4,()=>{
      pitch(g,f,extent,2*r*s,9,7,blue,blue,false,.079,.317,s/k)
      if(g.far)return
      const y0=y+.054
      const points=Array.from({length:12},(_,i)=>{
        const [u,v,w]=f(1,extent*i/11)
        return [u,v+.088,w]
      })
      g.pipe(points,.095,gold,9,S.Kiln)
      g.orb(r*s,y+.161,r*k,.097,.146,.097,gold,S.Bronze,8,6)
      if(j%2===0)g.box(0,y0-.197,r*k,r*s*2+.047,.141,.143,gold,S.Bronze)
    })
    return [f(.5,extent)[1],r*(1-extent)]
  }
  const [y,r]=row(3.903,H+.139,2.126,.413)
  band([[y-.127,r],[y+.109,r+.023],[y+.181,r-.117],[y+.729,r-.119],
    [y+.781,r+.081],[y+.891,r+.092],[y+.927,r-.037]],cream)
  for(let i=0;i<8;i++)g.at(0,0,0,i*PI/4,()=>{
    const b=(r-.103)*k
    g.panel(0,y+.447,b+.011,1.464,.506,0x334146,S.Glazing,1,.427)
    if(!g.far){
      for(let j=-2;j<=2;j++)g.box(.251*j,y+.457,b+.063,.039,.574,.044,gold,S.Bronze)
      g.box(0,y+.451,b+.062,1.541,.043,.067,gold,S.Bronze)
      g.box(r*s*.932,y+.426,b+.018,.245,.707,.267,white,S.Stone)
    }
  })
  const [A,T]=row(r+.444,y+.987,1.588,.91)
  band([[A-.139,T+.147],[A+.038,T+.182],[A+.158,T+.213],[A+.246,T+.087],[A+.261,.0]],bone)
  vessel(g,0,A+.244,0,1.148,gold,true)
}
function bay(g,j){
  const r=.996,cap=2.608
  const solid=j%2===1
  if(solid){
    g.box(0,H*.5,-.087,2*B+.061,H,.454,cream,S.Stucco)
    if(g.far)return
    g.box(0,.291,-.057,2.069,.621,.693,brick,S.Blocks)
    for(let s of pair)g.at(0,0,s*.253-.065,s<0?PI:0,()=>{
      g.box(0,2.021,0,1.288,2.291,.084,0xd5ae73,S.Stucco)
      g.panel(0,2.014,.081,1.033,2.046,0xf3d795,S.ScrollLeaf)
      g.stamp(relief(S.ScrollLeaf,1.573),0,2.014,.081,0,26,1.034,2.045,.126,lime)
      for(let k of pair){
        g.box(.564*k,2.012,.124,.097,2.173,.133,bone,S.Stone)
        g.box(0,2.019+1.069*k,.121,1.147,.088,.135,bone,S.Stone)
      }
      g.panel(0,3.646,.043,1.473,.47,0xd7b071,S.Swag)
    })
  }else{
    const n=g.near?33:11,positions=Array.from({length:n+1},(_,i)=>[r*sin((i/n-.5)*PI),cap+r*cos((i/n-.5)*PI)])
    slab(g,[[-B,H],[-B,cap],...positions,[B,cap],[B,H]],.196,.43,bone)
    if(!g.far){
      for(let s of pair)g.at(0,0,s*.216,s>0?0:PI,()=>{
        profile(g,[[-r,0],...positions,[r,0]],[[-.051,-.041],[-.022,.076],[.071,.077],
          [.122,.016],[.178,.134],[.214,.116],[.257,-.031]],white)
        g.panel(0,3.989,.039,.471,.451,0xddba77,S.EnamelShell)
        g.stamp(relief(S.EnamelShell),0,3.989,.043,0,34,.473,.449,.107,0xe6c080)
        if(g.near)for(let k of pair)volute(g,k*.579,3.87,.09,.233,k>0?1.11:PI-1.11,k)
      })
      if(!j||j===4)g.at(-r,.029,-.01,0,()=>gallery(g,2*r))
    }
  }
  g.at(B,0,0,PI/8,()=>{
    g.box(0,H/2,-.023,.618,H,.643,cream,S.Stone)
    pillar(g,0,.106,.341,H-.637,.205)
    if(!g.far){
      stoneCourse(g,[[.018,.41,.553],[.133,.414,.55],[.157,.329,.543]],bone)
      g.box(0,4.21,.319,.799,.262,.802,white,S.Stone)
    }
  })
}
function draw(g){
  const band=(p,c,t=S.Stone)=>g.lathe(0,0,p,c,t,8,1,PI/8)
  band([[-.903,3.672],[-.026,3.731],[.0,3.757],[.087,3.777],[.147,3.644],[.151,0]],0xc5b097)
  band([[H-.519,3.359],[H-.479,3.392],[H-.401,3.521],[H-.344,3.536],[H-.295,3.476],
    [H-.146,3.537],[H-.104,3.671],[H+.023,3.733],[H+.099,3.621],[H+.137,0]],bone)
  for(let i=0;i<8;i++)g.at(0,0,0,i*PI/4,()=>g.at(0,.158,C,0,()=>bay(g,i)))
  cupola(g)
  if(g.far)return
  band([[H-.341,3.494],[H-.424,3.37],[H-.224,2.877],[H+.108,.681],[H-.43,0]],lime,S.Woven)
  band([[H-.813,.116],[H-.752,.191],[H-.504,.271],[H-.422,.529],[H-.198,.553]],gold,S.Bronze)
  for(let j=0;j<8;j++)g.at(0,0,0,j*PI/4,()=>{
    g.rod([B,H-.321,C],[.137,H-.431,.31],.058,.047,gold,8,S.Kiln)
    if(iOpen(j))return
    g.at(0,0,C+.387,0,()=>{
      const p=curve([[-1.001,H-.27],[-.676,H-.119],[-.41,H+.127],[0,H+.332],
        [.41,H+.127],[.676,H-.119],[1.001,H-.27]],6)
      slab(g,p,.041,.216,0xdbb574)
      profile(g,p,[[-.047,-.227],[-.031,.071],[.007,.096],[.061,.074],[.073,-.057]],bone)
      g.orb(0,H-.03,.078,.24,.227,.09,gold,S.Bronze,14,8)
    })
  })
}
const iOpen=j=>j%2===1

export function westRecess(w){
  w.flat(X,Z,8.735,9.113)
  w.roofs.push({x:X,z:Z,a:0,n:8,w:7.47,d:7.47,col:blue,y:G,lit:.456})
  for(let j=0;j<8;j++){
    const a=j*PI/4
    const c=cos(a),s=sin(a)
    if(j===2||j===6){
      for(let k of pair)w.block(X+C*s,Z+B*k,.918,.794,G,H)
    }else w.block(X+C*s,Z+C*c,2*B+.079,.672,G,j%2===1?H:1.193,a)
  }
  for(let j=0;j<4;j++)w.walk(X,Z,6.811,2.883,G+.151,j*PI/4)
  w.draw(X,G,Z,0,draw)
  // Cross branch of the canal, west of the main bridge.
  w.inlet(1769.264,205.368,3.239,20.741,-.113)
  w.bridge(1764.652,Z,1774.736,Z,3.041,.365,1,true)
  w.orchard??=[]
  for(let s of pair){
    for(let j=0;j<3;j++){
      w.orchard.push([X-1.11+j*2.871,Z+s*(5.627+j*.915),'shrub',2.191+j*.291])
      w.orchard.push([X-4.713+j*4.043,Z+s*(9.21+j*3.09),j===0?'pine':'elm',10.886+j*.73])
    }
    w.orchard.push([1773.672,Z+s*4.577,'shrub',3.1])
  }
  w.orchard.push([1766.011,181.441,'willow',11.674],[1770.344,181.979,'shrub',3.344],
    [1789.312,141.177,'pine',12.084],[1817.368,181.931,'shrub',2.621],[1819.663,175.742,'willow',8.648])
}
