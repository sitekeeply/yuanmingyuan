import {PI,TAU,sin,cos,abs,max,min,mix,hypot} from './math.js'
import * as S from './surfaces.js'
import {slab,profile,bone,white,volute,border,curve} from './mouldings.js'
import {ground as G} from './world.js'
import {relief,stoneCourse} from './reliefs.js'
import {pillar,gallery} from './orders.js'
import {castOrnament} from './carving.js'
import {dome} from './lanternDome.js'
import {X,Z} from './labyrinth.js'
import {drum,high} from './rotundaSteps.js'
export {portal} from './mazePortals.js'

const gold=0xc9954a,cedar=0x66321e,biscuit=0xcbad7d,cream=0xe0c7a3,rose=0x99533b
const pair=[-1,1]
const swag=castOrnament('swag',S.Marble,17,49)
const r=3.63,H=4.642,span=r*sin(PI/8),reach=r*cos(PI/8)
function rosette(g,y,z){
  g.rod([0,y,z-.169],[0,y,z],.285,.262,biscuit,16,S.Stone)
  g.panel(0,y,z+.003,.389,.378,0xe8ceb3,S.EnamelPeony)
  g.stamp(relief(S.EnamelPeony),0,y,z+.005,0,38,.388,.379,.109,white)
}
function bay(g,k){
  const radius=1.082,h=2.587
  const opening=k>=3&&k<=5
  const n=g.near?31:12
  const arc=Array.from({length:n+1},(_,i)=>{
    const a=(i/n-.5)*PI
    return [radius*sin(a),h+radius*cos(a)]
  })
  slab(g,[[-span,H],[-span,h],...arc,[span,h],[span,H]],.184,.368,cream)
  if(g.far){
    g.box(-span,h*.5,0,.44,h,.447,bone,S.Stone)
    return
  }
  g.at(-span,0,0,-PI/8,()=>{
    stoneCourse(g,[[0,.411,.411],[.211,.417,.408],[.264,.332,.337],[.79,.336,.325],
      [.826,.354,.36],[.861,.382,.385],[.947,.356,.37]],cream)
    pillar(g,0,.902,0,3.161,.245)
    g.box(0,4.222,0,.74,.446,.749,bone,S.Stone)
  })
  for(let s of pair){
    g.box(s*(radius+.105),h*.5,0,.199,h,.351,white,S.Stone)
    g.box(s*(radius+.093),h-.054,.0,.357,.172,.613,cream,S.Stone)
    g.box(s*(radius+.092),h+.037,0,.391,.057,.679,bone,S.Stone)
  }
  for(let f of pair)g.at(0,0,.183*f,f<0?PI:0,()=>{
    const profilePath=[[-radius,0],...arc,[radius,0]]
    profile(g,profilePath,[[-.074,-.036],[-.059,.043],[-.028,.059],[.023,.076],
      [.071,.05],[.093,.065],[.126,.116],[.174,.116],[.198,.079],[.211,-.017]],bone)
    rosette(g,3.714,.146)
    if(g.near){
      g.pipe(border(arc,.053).map(([x,y])=>[x,y,.056]),.027,gold,7,S.Kiln)
      for(let t of pair){
        const line=curve([[.153,3.754],[.684,3.641],[.937,3.44],[1.085,3.473],[1.061,3.614],[.91,3.557]],5)
        g.pipe(line.map(([x,y])=>[x*t,y,.043]),.064,biscuit,8,S.Stone)
      }
      g.stamp(swag,0,4.183,.034,0,33,.685,.651,.693,cream)
    }
    g.box(0,4.29,.013,2.261,.159,.184,biscuit,S.Kiln)
    g.panel(0,4.29,.109,2.132,.128,bone,S.Swag,4)
  })
  if(opening)return
  const W=2.235
  g.box(0,.128,0,W,.247,.349,bone,S.Stone)
  g.box(0,.907,0,W,.128,.24,biscuit,S.Stone)
  g.box(0,.771,0,W,.203,.209,cream,S.Stone)
  if(k===0){
    g.box(0,.514,0,W,.693,.192,cream,S.Stone)
    for(let s of pair)g.at(0,0,s*.117,s<0?PI:0,()=>{
      g.panel(0,.517,0,W-.129,.529,0xc29560,S.Swag)
      g.stamp(relief(S.Swag,.62),0,.517,.003,0,26,2.103,.527,.116,white)
      g.box(0,.861,0,2.307,.064,.167,white,S.Stone)
    })
    return
  }
  if(g.near)for(let j=-3;j<=3;j++){
    const x=.284*j
    const shape=curve([[0,.23],[.084,.271],[.091,.362],[-.04,.466],[-.096,.543],[-.048,.632],[0,.713]],4)
    g.pipe(shape.map(([u,v])=>[x+u,v,.0]),.047,cream,7,S.Stone)
    g.pipe(shape.map(([u,v])=>[x-u,v,.0]),.032,bone,7,S.Stone)
  }
}
function furniture(g){
  // A curved carved chair and upholstered back are an interpretation of
  // the Western seat described for the central pavilion.
  const mat=0xaa6b45,cloth=0xb7694d
  for(let s of pair){
    for(let t of pair){
      const leg=curve([[.467,.004,.407],[.466,.039,.411],[.408,.133,.334],[.393,.274,.327],
        [.43,.433,.371],[.437,.522,.367]],7)
      g.pipe(leg.map(([x,y,z])=>[s*x,y,t*z]),.044,cedar,9,S.Zitan)
      g.orb(s*.457,.047,t*.396,.058,.057,.071,gold,S.Bronze,12,8)
      g.orb(s*.427,.433,t*.355,.059,.066,.059,mat,S.Wood,13,9)
    }
    const scroll=curve([[.487,.413,.312],[.469,.604,.227],[.47,.726,.299],
      [.474,.75,.397],[.461,.839,.328],[.437,.86,.127],[.456,.829,-.153],[.465,.983,-.431]],7)
    g.pipe(scroll.map(([x,y,z])=>[x*s,y,z]),.044,cedar,11,S.Zitan)
    g.pipe(scroll.map(([x,y,z])=>[(x-.035)*s,y+.011,z]),.009,gold,6,S.Bronze)
    g.orb(.463*s,.864,.013,.061,.049,.166,cloth,S.SilkSeat,14,7)
  }
  stoneCourse(g,[[.384,.433,.371],[.428,.474,.409],[.462,.469,.411],[.504,.494,.421]],cedar,S.Zitan)
  g.box(0,.501,0,1.002,.036,.889,gold,S.Bronze)
  g.orb(0,.546,-.011,.537,.068,.494,cloth,S.SilkSeat,46,14)
  for(let s of pair){
    const top=curve([[.422,.507],[.412,.858],[.486,1.218],[.497,1.376],[.428,1.455],
      [.213,1.536],[.127,1.624],[0,1.635]],6)
    slab(g,[[0,.506],...top.map(([x,y])=>[x*s,y])],-.369,.109,cedar,S.Zitan)
    g.pipe(top.map(([x,y])=>[x*s,y,-.357]),.051,cedar,9,S.Zitan)
    g.pipe(top.map(([x,y])=>[x*s,y,-.309]),.009,gold,7,S.Bronze)
    volute(g,.359*s,1.408,-.335,.087,s*1.523,s,gold)
  }
  g.orb(0,1.059,-.381,.427,.511,.083,cloth,S.SilkSeat,44,23)
  for(let j=0;j<42;j++){
    const a=j*TAU/42
    g.orb(.399*cos(a),1.061+.476*sin(a),-.353,.012,.013,.011,gold,S.Bronze,9,4)
  }
  g.panel(0,.444,.411,.766,.067,gold,S.Sandalwood,3)
}
function porch(g){
  const ring=(pairs,col,mat=S.Stone)=>g.lathe(0,0,pairs,col,mat,8,1,PI/8)
  ring([[-.011,3.972],[.027,3.949],[.027,0]],cream)
  ring([[4.117,3.649],[4.191,3.907],[4.247,3.967],[4.282,3.991],[4.298,3.929],[4.493,3.919],
    [4.562,3.984],[4.596,4.091],[4.649,4.103],[4.679,4.171],[4.758,4.235],[4.766,0]],bone)
  for(let k=0;k<8;k++)g.at(0,0,0,k*PI/4,()=>{
    g.at(0,0,reach,0,()=>bay(g,k))
    if(!g.far){
      g.box(0,4.441,3.621,3.035,.246,.096,0xc59455,S.Kiln)
      g.panel(0,4.447,3.679,2.921,.214,0xe5c287,S.Swag,4)
    }
  })
  dome(g,H+.443)
  if(g.far)return
  ring([[4.371,3.418],[4.171,3.347],[4.161,3.311],[4.126,3.221],[4.14,3.187],[4.18,3.078],
    [4.372,2.827],[4.516,1.802],[4.566,1.436],[4.562,0]],0xd6b776,S.Wood)
  for(let i=0;i<8;i++)g.at(0,0,0,i*PI/4,()=>{
    g.rod([0,4.116,3.009],[0,4.473,.601],.059,.077,biscuit,8,S.Wood)
    g.rod([0,4.061,3.019],[0,4.426,.631],.032,.052,gold,8,S.Kiln)
    if(g.near){
      g.face([-.27,4.399,.841],[.27,4.399,.841],[1.003,4.116,2.718],[-1.003,4.116,2.718],
          0xd3b891,S.Rosette)
    }
  })
  g.lathe(0,0,[[4.566,.925],[4.443,.962],[4.277,.537],[4.238,.268],[4.094,.176],
    [4.026,.232],[3.997,.251],[3.903,.116],[3.801,0]],gold,S.Bronze,24)
  g.at(0,.049,-1.407,0,()=>{
    if(g.near){
      g.face([-1.067,.001,1.332],[1.067,.001,1.332],[1.067,.001,-1.279],[-1.067,.001,-1.279],0xe4c67f,S.Rug)
      g.stamp(furniture,0,.006,0,0,84,1.137)
    }
  })
}
export function mazePavilion(w){
  drum(w)
  w.draw(X,high,Z,0,porch)
  w.block(X,Z-1.41,1.092,1.018,high,1.665)
  w.roofs.push({x:X,z:Z,w:8.011,d:8.011,y:high,a:0,col:0x7a536d,lit:.37})
}
