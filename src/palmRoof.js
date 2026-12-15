// A small thatched square roof. The shoulders rise with the upturned
// corners. The bundle courses, purlins and hip irons follow one curve.
import {sin,cos,PI,abs,min,max,mix,random,tint,TAU} from './math.js'
import {timberColumn} from './columns.js'
import * as S from './surfaces.js'

const timber=0x2f5744,green=0x407059,old=0x33473a,wood=0x775336
const radius=4.02,height=3.593
const post=2.354
function canopy(u,t,dy=0){
  const s=2*u-1,k=1-t
  const shoulder=Math.abs(s)**3.87*k*k
  const z=radius*k+.239*shoulder
  return [s*z,height+.761*shoulder+1.368*t+1.493*t*t+.227*t**5+dy,z]
}
function finish(g){
   const c=0x758588
   const h=height+3.088
   const drum=[[h-.112,.25],[h-.041,.265],[h+.019,.221],[h+.127,.26],[h+.145,.296],
     [h+.192,.294],[h+.209,.25],[h+.247,.164],[h+.266,.147],[h+.331,.127],
     [h+.389,.129],[h+.414,.172],[h+.491,.211],[h+.579,.204],[h+.672,.145],[h+.817,.019],[h+.831,0]]
   g.lathe(0,0,drum,c,S.Marble,g.near?28:9)
   if(g.far)return
   g.lathe(0,0,[[h+.32,.138],[h+.343,.14],[h+.381,.146],[h+.399,.133]],0xbd8f46,S.Bronze,18)
}
function crown(g,seed){
  const n=g.far?6:g.near?36:14
  const rng=random(seed)
  const start=g.count
  g.patch(n,n,canopyTop,0xf7e9d3,S.Thatch,1,1,(u,v)=>
    .858+.113*sin(v*2.61)+.059*sin(PI*u))
  function canopyTop(u,t){
    const v=t*.987
    const hair=.008*sin(142*u+.24*sin(15*t))*(1-t)+.013*cos(61*u+6*t)+
       .013*sin(19.23*u+4.9*t)+.014*sin(55.74*t+.772*sin(31*u))+ (g.near?.0173*(rng()-.5):0)
    return canopy(u,v,hair)
  }
  for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){
    const t=y*.987/n,u=x/n
    const index=(start+x+y*(n+1))*3
    const [U]=canopy(u,t)
    g.uv[index]=U*.421+(u-.5)*1.398+seed*.031
    g.uv[index+1]=(1-t)*2.467+seed*.013
  }
  // The dark edge below the reap is visible from the bridge.
  g.patch(n,1,(u,v)=>{
    const [x,y,z]=canopy(u,0)
    return [x*(.985+v*.015),y-.191+.187*v,z-.05+.05*v]
  },0xbdb397,S.Thatch,6.141,.139,(u,v)=>.643+.291*v)
  g.patch(n,Math.max(4,n/2),(u,v)=>canopy(u,v,-.197),0x997a4d,S.Woven,4,2,.76,true)
  const line=(u,start,end,dy,n=28)=>Array.from({length:n+1},(_,i)=>canopy(u,mix(start,end,i/n),dy))
  g.pipe(line(.997,-.011,1,.036,n),.082,0x65706f,g.near?12:6,S.Marble)
  if(g.far)return
  for(let i=0;i<=12;i++){
    const t=i/13
    const a=canopy(.998,t,.067),b=canopy(.998,t+.063,.064)
    g.rod(a,b,.095,.088,tint(0x545e5e,.86+.172*rng()),9,S.Marble)
    g.rod(a,canopy(.998,t+.011,.065),.103,.103,0x697373,9,S.Marble)
  }
  // Hip timber, barge board, the four exposed curves of the soffit.
  g.pipe(line(1,-.009,1,-.239,n),.124,old,9,S.Wood,.837)
  for(const [t,dy,r,c] of [[.016,-.217,.073,timber],[.032,-.268,.042,green],[.161,-.282,.118,old],[.347,-.28,.114,old],
     [.614,-.256,.11,wood],[.849,-.222,.094,wood]]){
    const path=Array.from({length:n+1},(_,i)=>canopy(i/n,t,dy))
    g.pipe(path,r,c,9,S.Wood,.887)
  }
  for(let i=0;i<=34;i++){
    const u=(i+.5)/35,outer=abs(u-.5)
    const end=outer>.389?.19:outer>.274?.456:outer>.124?.751:.994
    g.pipe(line(u,.002,end,-.205,Math.ceil(end*n*.57)),.056,tint(wood,.87+.191*rng()),7,S.Wood,.819)
    if(!g.near)continue
    const [x,y,z]=canopy(u,.002,-.205)
    g.rod([x,y,z+.019],[x,y,z-.073],.057,.057,timber,12,S.Coating)
    g.rod([x,y,z+.022],[x,y,z+.018],.032,.032,0xab8848,10,S.Bronze)
  }
}

// Small sheaves meet on irregular seams. Their ends protrude lower
// than the body of a strake. Stray fibres overhang the drip edge.
function bundles(g,seed){
  const rand=random(seed)
  for(let i=0;i<9;i++){
    const row=(i+.41)/9,count=Math.round(54*(1-row))
    for(let j=0;j<count;j++){
      const u=(j+.3+.42*rand())/count
      const t=row+.058*(rand()-.5)
      const tone=tint(0xb79965,.527+.421*rand())
      const lean=(rand()-.5)*.0062
      const n=2+Math.floor(7*rand())
      for(let k=0;k<n;k++){
        const p=u+(rand()-.5)*.873/count,r=t+.033*(rand()-.5)
        if(p<.004||p>.996)continue
        const h=.008+.013*rand()
        const a=canopy(p,r,h),b=canopy(p+lean,r+.044,h+.005),c=canopy(p+lean,Math.min(.992,r+.083),-.02)
        const v=.0011+.0051*rand()
        const cut=(x,w)=>[x[0]+v*w,x[1],x[2]]
        const color=tint(tone,.741+.616*rand())
        g.face(a,cut(b,1),cut(b,-1),null,color,S.Wood,.004,.069,.97)
        g.face(c,cut(b,-1),cut(b,1),null,color,S.Wood,.006,.091,.903)
      }
    }
  }
}

function reedTips(g,seed){
  const rng=random(seed)
  for(let j=0;j<197;j++){
    const u=(j+.5)/197
    const [x,y,z]=canopy(u,0)
    const lip=.017+.048*rng()
    const tone=0xba9360
    for(let strand=0;strand<11;strand++){
      const r=rng(),t=rng()
      const x1=x+.062*(t-.5)
      const dy=-r*.158
      const dz=.017+.035*rng()
      const tip=[x1+.053*(rng()-.5),y+dy-.049*rng()-.014,z+lip+dz*rng()]
      const root=[x1-.038*(u-.5),y+dy+.025,z-.049]
      const w=.003+.011*rng()
      const c=tint(tone,.432+.647*rng()-.093*r)
      g.face([root[0]-w,...root.slice(1)], [root[0]+w,...root.slice(1)],tip,null,c,S.Wood,.016,.158,.981,[0,.49-r,.97])
    }
  }
}

export function palmCrown(g){
  const girth=post*2
  const h=height-.158
  for(const s of [-1,1])for(const k of [-1,1])timberColumn(g,s*post,k*post,h,.172,timber,false)
  for(let j=0;j<4;j++)g.at(0,0,0,j*PI*.5,()=>{
    crown(g,551+j*129)
    g.box(0,h-.179,post,girth+.329,.327,.297,green,S.Wood)
    if(g.far)return
    if(g.near)g.detail(g=>{
       reedTips(g,6597+j*37)
       bundles(g,78745+j*359)
    },0,0,0,0,32,5)
    g.box(0,h-.375,post,girth+.357,.086,.318,old,S.Coating)
    g.box(0,h-.31,post,girth+.379,.039,.322,0xb78a4a,S.Bronze)
    g.box(0,h-.147,post,girth-.376,.214,.305,0xdee9c7,S.GreenVine)
    for(let s of [-1,1]){
       const p=post*s
       g.box(p,h-.003,post,.439,.158,.475,timber,S.Coating)
       g.rod([p,h-.927,post],[p-.721*s,h-.319,post],.086,.101,green,9,S.Wood)
       g.box(p-.238*s,h-.473,post,.463,.096,.164,old,S.Wood)
       g.box(p-.178*s,h-.548,post,.316,.093,.149,green,S.Wood)
       g.box(p-.129*s,h-.638,post,.217,.106,.124,old,S.Wood)
       if(g.near){
         for(let a of [-1,1])for(let i=0;i<4;i++){
           const r=i/4
           g.orb(p-.188*s-.496*r*s,h-.782+.413*r,post+.079*a,.029,.029,.019,0xc59b55,S.Bronze,10,6)
         }
       }
    }
    g.box(0,h+.088,post,girth+.821,.173,.229,wood,S.Wood)
    g.rod([-post-.459,h+.236,post],[post+.459,h+.236,post],.159,.159,timber,10,S.Wood)
    g.box(0,h+.456,post*.86,girth*.886,.177,.229,old,S.Wood)
  })
  finish(g)
  if(!g.far)for(let k of [-1,1]){
    g.box(0,h+.314,1.138*k,girth+.462,.237,.264,green,S.Wood)
    g.box(1.14*k,h+.618,0,.299,.267,3.296,old,S.Wood)
    for(let s of [-1,1])g.rod([k*1.14,h+.402,s*1.139],[k*1.14,h+1.549,s*1.139],.118,.118,timber,10,S.Wood)
    g.box(0,h+1.379,k*1.139,2.749,.184,.264,green,S.Coating)
  }
}
