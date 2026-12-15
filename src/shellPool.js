// Haiyantang, looking east. A single hollow bivalve is set on rockwork
// between the flights of steps. The two halves share a continuous lip.
import {hypot,cos,sin,PI,TAU,abs,min,max,sqrt,smooth,mix,tint,random,clamp} from './math.js'
import * as S from './surfaces.js'
import {white,bone,shadow,border as borderAt,curve,fillet,slab,profile,volute} from './mouldings.js'
import {stoneCourse,relief} from './reliefs.js'
import {castOrnament} from './carving.js'
import {balusters,urn} from './baroque.js'
import {ground as G} from './world.js'
import {poolY,jet} from './basins.js'
import {scallop} from './niche.js'

const pair=[-1,1]
const mask=castOrnament('mascaron',S.Verdigris,9,28)
const swag=castOrnament('swag',S.Marble,8,28)
const pearl=0xddd6c4

  const rib=u=>.5-.5*cos(TAU*36*u)
  const shell=(u,v,inside)=>{
    const a=u*TAU
    const fold=rib(u)**.55
    const C=cos(a),s=sin(a),t=.5+.5*C
    const R=.931+.053*fold
    const X=2.849*s*R
    const Z=17.427-1.473*C*(.931+.052*fold)
    const cut=smooth(.194,.307,abs(s))*(1.-smooth(.54,.656,abs(s)))*(1.-smooth(-.93,-.73,C))
    const H=2.754+1.568*t+.036*(fold-.39)-.316*cut
    if(inside){
      const r=sin(.5*PI*v)**.904
      const rise=1-cos(.5*PI*v)
      const x=X*r
      const y=mix(2.004,H,rise)+r*(1-r)*.135*(fold-.45)
      const z=mix(18.117,Z,r)
      return [x,y,z]
    }
    const q=sin(PI*.5*v),rise=1-cos(PI*.5*v)
    const turn=mix(.81,1.,q)
    const offset=.145+.017*fold
    const x=X*turn/(1.-offset*.38)
    const z=17.433+(Z-17.433)*(.747+.262*q)-C*offset
    const y=mix(1.426+.071*(1-fold),H-.027,rise)
    return [x,y,z]
  }
  const inner=(u,v)=>shell(u,v,true),outer=(u,v)=>shell(u,v,false)
function shellStone(g){
  const N=g.near?360:g.far?49:90
  const k=g.near?27:g.far?5:11
  // Angular U increases from the back to the right, V moves from the
  // hinge out to the edge. Normals on the inside point up into the dish.
  g.patch(N,k,inner,0xd9d1bd,S.ShellStone,4.113,1.44,
    (u,v)=>.566+.337*v+.117*rib(u))
  g.patch(N,k,outer,pearl,S.ShellStone,4.113,1.44,
    (u,v)=>.633+.218*v+.165*rib(u),true)
  g.patch(N,g.near?7:1,(u,v)=>{
    const [x,y,z]=inner(u,1),[X,Y,Z]=outer(u,1)
    return [mix(x,X,v),mix(y,Y,v)+.044*sin(PI*v),mix(z,Z,v)]
  },white,S.WetStone,4.113,.153,(u,v)=>.776+.218*rib(u))
  g.patch(N,1,(u,v)=>{
    const [x,y,z]=outer(u,0)
    return [x*v,y,17.434+(z-17.434)*v]
  },shadow,S.WetStone,2.393,.861,.812,true)
  if(g.far)return
  for(let j=-3;j<=3;j++){
    const u=j/36
    const points=[]
    for(let i=0;i<=22;i++){
      const v=.223+.771*i/22
      const [x,y,z]=inner(u,v)
      points.push([x,y+.006,z+.016])
    }
    g.pipe(points,.028,white,7,S.WetStone)
    if(g.near){
      for(let i=0;i<14;i++){
        const v=.367+.611*i/14
        const [x,y,z]=inner((j+.483)/36,v)
        const r=.048-.007*sin(i)
        g.orb(x,y+.029*(1-v),z+.014,r,r*.983,r*.851,white,S.Marble,9,6)
      }
    }
  }
  // The lip is capped by three fluted scallops and rows of stone pearls.
  g.orb(0,2.596,18.809,.721,.333,.289,pearl,S.ShellStone,29,13)
  for(let i=0;i<3;i++)scallop(g,0,2.961,18.926+i*.138,.897-i*.214,-PI*.5,2.384)
  if(g.near)for(let j=-3;j<=3;j++){
    for(let i=0;i<4;i++){
      const [x,y,z]=outer(.5+j/36,.282+.117*i)
      g.orb(x,y,z+.017,.047,.05,.051,white,S.WetStone,9,6)
    }
  }
}
function pier(g){
  g.at(0,0,17.457,0,()=>{
    stoneCourse(g,[[-.16,1.616,1.12],[.577,1.633,1.171],[.641,1.552,1.132],
      [.787,1.427,1.004],[.837,1.449,1.074],[.891,1.472,1.081],[1.273,1.463,1.074],
      [1.329,1.513,1.13],[1.396,1.884,1.179],[1.477,1.926,1.217],[1.53,1.906,1.257]],bone,S.WetStone)
  })
  g.at(0,0,15.842,0,()=>{
    stoneCourse(g,[[-.107,4.849,.272],[.334,4.866,.267],[.523,4.698,.205],
        [1.084,4.681,.214],[1.13,4.731,.221],[1.232,4.762,.234],
        [1.311,4.612,.151],[5.987,4.612,.151],[6.149,4.673,.236],
        [6.237,4.72,.326],[6.314,4.739,.372],[6.38,4.71,.348]],bone,S.Stone)
  })
  for(const s of pair){
    g.at(s*4.311,0,15.909,0,()=>{
      stoneCourse(g,[[.323,.437,.243],[.615,.451,.336],[.783,.343,.293],
        [4.697,.354,.281],[4.732,.384,.313],[4.804,.401,.324],
        [5.877,.401,.319],[5.943,.457,.374],[6.177,.464,.397],
        [6.213,.524,.432],[6.316,.546,.454],[6.37,.507,.409]],white,S.Stone)
      if(g.near){
        for(let k of pair)g.box(.269*k,2.776,.299,.05,3.644,.067,bone,S.Stone)
        g.stamp(swag,0,3.807,.293,0,44,.407,.826,.506,white)
      }
    })
    urn(g,s*4.397,6.35,15.613,1.339)
    balusters(g,s*4.078,15.907,s*2.397,15.907,6.38)
  }
}
function fountainWall(g){
  const top=curve([[-2.654,6.246],[-2.788,6.968],[-2.29,7.158],
    [-1.593,7.252],[0,7.649],[1.593,7.252],[2.29,7.158],[2.788,6.968],[2.654,6.246]],5)
  const outline=[[-3.705,5.806],[-3.185,5.97],...top,[3.185,5.97],[3.705,5.806]]
  slab(g,[...outline,[3.986,4.419],[-3.986,4.419]],16.167,.775,0xcac1aa)
  profile(g,outline,[[-.046,16.151,.83],[-.039,16.334,.874],[.033,16.377,.93],
    [.11,16.386,1],[.146,16.352,.86],[.184,16.394,.971],[.188,16.453],
    [.248,16.47],[.274,16.423],[.275,15.82]],white)
  if(!g.far){
    fillet(g,borderAt(outline,-.201),16.186,.061)
    for(let s of pair){
      const line=curve([[3.821*s,4.817],[3.252*s,4.949],[2.637*s,5.404],[2.376*s,5.921],
        [2.088*s,6.271],[1.653*s,6.341],[1.52*s,6.084],[1.762*s,5.972]],7)
      const upper=borderAt(line,.168*s)
      slab(g,[...line,...upper.reverse()],16.281,.496,white)
      fillet(g,line,16.31,.069,white)
      fillet(g,borderAt(line,s*.162),16.293,.031,bone)
      volute(g,s*2.289,6.422,16.366,.447,s>0?-.821:PI+.821,s,white,2.314)
      if(g.near)g.stamp(swag,s*1.177,5.934,16.19,0,42,-s*.684,.816,1.017,white)
      g.box(.672*s,5.099,16.181,.713,.118,.31,white,S.Stone)
    }
    scallop(g,0,7.342,16.221,.916,-PI*.5,2.122)
    const band=[]
    for(let i=0;i<=40;i++){
      const a=TAU*i/40
      band.push([.711*cos(a),5.903+.669*sin(a)])
    }
    fillet(g,band,16.274,.101)
    // A smaller mask for the spout in the roundel.
    if(g.near)g.stamp(mask,0,5.873,16.266,0,126,.633,.633,.633,0x8c6547)
  }
  g.at(0,4.398,16.352,0,()=>{
    g.lathe(0,0,[[-.337,.326],[-.169,.563],[-.101,.657],[-.051,.603],
       [.184,.819],[.284,.971],[.334,1.006],[.408,1.073],[.472,1.088],[.501,1.01],
       [.386,.753],[.389,0]],pearl,S.WetStone,g.near?54:26)
  })
}

function urnJet(g){
  stoneCourse(g,[[-.523,1.064,1.064],[.067,1.103,1.103],[.178,1.104,1.104],
    [.212,1.066,1.066],[.378,1.054,1.054],[.427,1.075,1.075],[.497,1.026,1.026]],bone,S.WetStone)
  const profile=[[.464,1.017],[.481,1.073],[.528,1.076],[.557,.966],
     [.593,.956],[.626,.833],[.651,.797],[.689,.774],[.743,.747],
     [.826,.817],[.943,.954],[1.191,1.083],[1.272,1.086],[1.353,1.038],
     [1.398,.982],[1.436,1.007],[1.482,1.103],[1.523,1.108],[1.549,1.042],
     [1.638,.867],[1.742,.758],[1.836,.639],[1.878,.732],[1.927,.742],
     [1.979,.687],[2.061,.626],[2.227,.591],[2.318,.633],[2.389,.661],
     [2.452,.672],[2.489,.62],[2.501,.122],[2.332,.118]]
  const n=g.near?58:22
  g.lathe(0,0,profile,0xe5d9c1,S.WetStone,n)
  if(!g.near)return
  // Shallow channels pick out the gores of the body and lid.
  for(let j=0;j<21;j++){
    const a=TAU*j/21
    g.at(0,0,0,a,()=>{
      for(let [start,end,r] of [[8,13,.057],[18,21,.029]]){
        const pts=profile.slice(start,end+1).map(([y,t])=>[0,y,t-.017])
        g.pipe(pts,r,white,8,S.WetStone)
      }
      if(j%3===0)
       g.orb(0,2.368,.667,.063,.049,.064,white,S.Stone,10,7)
    })
  }
  g.lathe(0,0,[[2.412,.147],[2.502,.154],[2.544,.113],[2.584,.111],[2.595,.069],[2.492,.065]],
    0x886442,S.Bronze,24)
}
export function shellPool(w,X,Z){
  const loc=(x,y,z)=>[X-z,G+y,Z+x]
  w.draw(X,G,Z,-PI/2,g=>{
    pier(g)
    shellStone(g)
    fountainWall(g)
  })
  w.block(X-17.263,Z,3.667,5.321,G,4.226)
  const rng=random(164259)
  for(let i=0;i<68;i++){
    const a=PI*(rng()-.5)
    const d=.253+.834*sqrt(rng())
    const x=sin(a)*3.964*d,z=16.994+cos(a)*3.067*d
    const height=.141+.722*(1.246-d)+rng()*.24
    const R=.433+.338*rng()
    if(hypot(abs(x)-1.767,z-20.416)<.382+R*.917)continue
    w.rock(X-z,Z+x,R,height,R*1.138,poolY-.047+.214*(1.-d))
  }
  jet(w,loc(0,5.686,16.612),loc(0,4.884,17.048),.292,.059)
  w.spillways??=[]
  // Solve for the actual waterline in the ridged bowl. A circular water
  // surface would protrude through the outward-curving front edge.
  const fill=(u,v)=>{
    let a=0,b=1
    for(let i=0;i<15;i++){
      const t=(a+b)*.5
      if(inner(u,t)[1]<2.631)a=t
      else b=t
    }
    const [x,,z]=inner(u,b)
    return [X-mix(17.911,z,v),G+2.591,Z+v*x]
  }
  w.spillways.push({fill})
  function fall(radius,y,z,drop,reach,breadth,turn){
    const facing=-PI/2+turn
    w.spillways.push({x:X-z,y:G+y,z:Z,r:radius,reach,drop,breadth,facing,lipOnly:turn!==0})
    const n=turn===0?22:16
    for(let j=0;j<n;j++){
      const a=turn+breadth*((j+.5)*2/n-1)
      const p=(R,h)=>loc(R*sin(a),h,z+R*cos(a))
      w.jets.push({from:p(radius,y),to:p(radius+reach,y-drop),rise:drop*.268,r:.026,mist:true})
    }
  }
  fall(1.051,4.903,16.354,2.292,.48,1.149,0)
  for(const s of pair)fall(3.026,2.607,16.11,2.123,1.658,.14,.39*s)
  w.draw(X-26.4,poolY,Z,-PI/2,urnJet)
  w.block(X-26.4,Z,2.186,2.186,G,3.132)
  jet(w,[X-26.4,poolY+2.532,Z],[X-26.632,poolY,Z+.169],2.669,.074)
  for(let i=0;i<10;i++){
    const a=i*TAU/10
    jet(w,[X-26.4+.063*sin(a),poolY+2.54,Z+.063*cos(a)],
      [X-26.4+1.79*sin(a),poolY,Z+1.813*cos(a)],1.508+.131*sin(19*a+.318),.019)
  }
}
