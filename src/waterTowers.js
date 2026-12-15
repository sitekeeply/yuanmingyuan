// The two freestanding waterworks. Thirteen receding square courses, a
// crown spray and forty-four copper risers round each. Pipe positions and
// pressure are illustrative. Dimensions are in scene metres.
import {cos,sin,sqrt,max,abs,TAU,PI,round,mix,random,tint} from './math.js'
import * as S from './surfaces.js'
import {stoneCourse,relief} from './reliefs.js'
import {ground as G} from './world.js'
import {poolY,jet,basin} from './basins.js'

const foot=4.126
const height=.729
const rim=foot+12*height
const chalk=0xe1d9c4
const ash=0xc9bfa9
const satin=0xd8cdba
const copper=0x835d3a

function die(g){
  stoneCourse(g,[[-.217,1.983,1.983],[.736,1.993,1.993],[.781,2.043,2.043],
    [.838,2.043,2.043],[.903,1.938,1.938],[1.096,1.874,1.874],
    [2.036,1.874,1.874],[2.106,1.909,1.909],[2.129,1.954,1.954],[2.227,2.054,2.054],
    [2.319,2.061,2.061],[2.349,2.038,2.038],[2.376,1.943,1.943],
    [3.897,1.943,1.943],[3.962,2.067,2.067],[4.032,2.082,2.082],
    [4.063,2.157,2.157],[foot-.026,2.157,2.157],[foot,2.116,2.116]],satin,S.WetStone)
  if(g.far)return
  for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
    g.panel(0,3.134,1.954,3.257,1.367,0xb1a48d,S.Acanthus)
    if(g.near){
      g.stamp(relief(S.Acanthus),0,3.134,1.951,0,24,3.252,1.371,.122,0xd2c9af)
      g.panel(0,1.568,1.882,3.192,.845,0xb7a787,S.Relief)
      g.stamp(relief(S.Relief),0,1.568,1.884,0,15,3.145,.846,.064,satin)
    }
    for(let side of [-1,1]){
      const u=side*1.836
      g.box(u,3.116,1.947,.361,1.53,.323,chalk,S.WetStone)
      g.box(u,1.521,1.909,.287,1.167,.281,ash,S.WetStone)
      if(!g.near)continue
      for(let k of [0,1]){
        g.box(u,2.408+1.387*k,1.978,.396,.159,.362,chalk,S.WetStone)
        g.box(u,1.086+.923*k,1.923,.354,.157,.374,satin,S.WetStone)
      }
      g.box(side*1.639,3.161,1.993,.06,1.46,.056,ash,S.Stone)
      g.box(0,3.144+side*.692,1.994,3.51,.06,.062,ash,S.Stone)
      g.box(side*1.779,3.117,2.103,.042,1.241,.043,ash,S.Stone)
    }
  })
}

function cascade(g){
  die(g)
  for(let j=0;j<12;j++){
    const r=1.873-.128*j
    const y=foot+j*height
    const h=height
    const square=(a,b)=>[y+a,r+b,r+b]
    const profile=g.near?[
      square(0,.034),square(.045,.034),square(.072,-.021),square(.081,-.064),square(.109,-.08),
      square(.586,-.108),square(.597,-.057),square(.618,-.051),square(.658,-.021),
      square(.682,.014),square(h-.013,.014),square(h,0)]:
      [square(0,0),square(h-.072,-.039),square(h,0)]
    stoneCourse(g,profile,j%3===1?chalk:satin,S.WetStone)
    if(!g.near)continue
    for(let k=0;k<4;k++)g.at(0,y,0,k*PI/2,()=>{
      const W=r*2-.547
      g.panel(0,.347,r-.076,W,.431,0xb7a994,S.Acanthus)
      for(let t of [-1,1]){
        g.box(0,.346+t*.216,r-.055,W+.048,.036,.041,ash,S.WetStone)
        g.box(t*W*.5,.344,r-.055,.041,.45,.042,ash,S.WetStone)
        g.box(t*(r-.172),.338,r-.114,.146,.519,.174,chalk,S.WetStone)
        g.box(t*(r-.172),.564,r-.104,.199,.084,.189,satin,S.WetStone)
      }
    })
  }
  g.lathe(0,0,[[rim-.066,.457],[rim+.052,.471],[rim+.075,.452],[rim+.284,.224],
    [rim+.389,.267],[rim+.443,.283],[rim+.461,.233],[rim+.469,.108],[rim+.382,.095]],
    copper,S.Verdigris,g.near?37:12)
}

// Cast in sections. Slight swellings at the socket, a stepped ferrule
// and a hollow spout cut into the top are visible from a low camera.
function pipe(g){
  const start=g.count
  g.lathe(0,0,[[-.64,.172],[-.015,.172],[.028,.138],[.063,.097],[.217,.095],
      [.242,.116],[.268,.117],[.294,.095],[.31,.08],[.762,.08],
      [.774,.083],[.785,.097],[.808,.097],[.82,.081],[.836,.081],[.843,.092],
      [.861,.092],[.875,.078],[.907,.058],[.951,.047],[.969,.067],[.993,.067],
      [1,.064],[1,.034],[.968,.029],[.944,.031]],copper,S.Verdigris,15)
  // The join in the lathe texture does not change the amount of patina.
  for(let i=start;i<g.count;i++){
    const j=3*i,y=g.p[j+1]
    g.uv[j]=.421+.189*sin(y*31.)+.093*cos(g.p[j]*32)
  }
  g.lathe(0,0,[[.36,.079],[.366,.09],[.389,.09],[.397,.079]],0xb3934a,S.Bronze,16)
  g.lathe(0,0,[[.777,.095],[.785,.103],[.808,.103],[.815,.094]],0xa78142,S.Bronze,16)
}
function shaft(g){
  g.lathe(0,0,[[-.21,.111],[.782,.081],[.871,.113],[1,.055]],0x565542,S.Bronze,7)
}
pipe.level=d=>d<16?pipe:shaft
function stream(w,x,y,z,u,v,h,r){
  // Choose a flight time from the true desired height above the outlet.
  const strength=(sqrt(h)+sqrt(h+y-poolY))**2/4
  jet(w,[x,y,z],[u,poolY,v],strength,r)
}
export function waterTower(w,x,z) {
  const randomize=random(round(x*9))
  basin(w,x,z,6.214,6.649,.032,8)
  w.block(x,z,4.216,4.216,G,12.96)
  w.draw(x,G,z,0,cascade)
  for(let j=0;j<16;j++){
    const t=j*TAU/16
    const R=(j%4===2?3.787:j%2===0?3.161:3.672)+.133*randomize()
    const h=(j%2===0?1.361:.671)+.253*randomize()
    stream(w,x+.134*cos(t),G+rim+.445,z+.134*sin(t),x+R*cos(t),z+R*sin(t),h,.041)
  }
  const pieces=[]
  for(let k=0;k<2;k++){
    const total=k?20:24
    for(let j=0;j<total;j++){
      const a=(j+k*.5)*TAU/total
      const local=cos(4*a),direction=k?1:-1
      const rho=(k?4.014:5.171)-.245*local
      const h=(k?3.572:1.846)+.673*local+.29*cos(8*a)+.16*randomize()
      const base=k?1.196:1.066
      const X=rho*cos(a),Z=rho*1.048*sin(a)
      pieces.push({x:X,z:Z,h,base})
      const distance=rho+direction*.687
      stream(w,x+X,poolY+h-.016,z+Z,x+distance*cos(a),z+distance*1.048*sin(a),
        .201+.468*randomize(),.027)
    }
  }
  w.draw(x,poolY,z,0,g=>{
    if(g.far)return
    for(const {x,z,h,base} of pieces){
      if(g.near)g.stamp(pipe,x,0,z,0,173,base,h,base)
      else g.post(x,-.12,z,.092,h+.12,copper,S.Verdigris,4,.054)
    }
  })
}
