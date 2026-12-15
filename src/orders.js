import {castOrnament} from './carving.js'
import * as S from './surfaces.js'
import {PI,TAU,sin,cos,min,max,clamp,smooth,mix} from './math.js'
import {stoneCourse,floralPanel} from './reliefs.js'
import {bone,shadow,white,fillet,curve,volute,slab} from './mouldings.js'

const carving=castOrnament('corinthian',S.Marble,8.33,27)
function plinth(g) {
  stoneCourse(g,[[-.068,1.613,1.613],[.197,1.613,1.613],[.226,1.566,1.566],
    [.261,1.532,1.532],[.291,1.544,1.544],[.356,1.477,1.477]],bone)
  g.lathe(0,0,[
    [.34,1.461],[.406,1.464],[.446,1.443],[.467,1.36],[.508,1.35],[.532,1.403],
    [.61,1.465],[.687,1.473],[.743,1.46],[.799,1.414],[.842,1.34],[.862,1.218],
    [.869,1.197],[.922,1.189],[.969,1.141],[1.083,1.068],[1.136,1.064],
    [1.169,1.18],[1.234,1.211],[1.291,1.185],[1.335,1.141],[1.366,1.057],
    [1.394,1.063],[1.464,1.064],[1.527,1.014],[1.583,.994]
  ],white,S.Stone,35)
}
function base(g){
  g.box(0,.183,0,3.202,.463,3.202,bone,S.Stone)
  g.lathe(0,0,[[.366,1.453],[.657,1.474],[.83,1.271],[1.241,1.19],[1.548,1]],
    white,S.Stone,12)
}
plinth.level=d=>d<17?plinth:base
const trunk=q=>g=>{
  const N=q===2?126:q?72:18
  const rows=q?[0,.007,.019,.034,.143,.41,.789,.963,.983,.993,1]:[0,.434,1]
  let start=g.count
  for(const [j,v] of rows.entries())for(let i=0;i<=N;i++){
    const a=TAU*i/N
    const A=min(1,v*36,(1-v)*34)
    const shape=1.-.137*v+.024*sin(v*PI)
    const k=18*a
    const trough=.5-.5*cos(k)
    const flute=q?.049*A*trough**.71:0
    const r=shape-flute
    const normal=q?.36*A*sin(k):0
    const l=1/Math.sqrt(1+normal**2)
    const light=.984-.139*trough*A
    g.v(cos(a)*r,v,sin(a)*r,l*(cos(a)-normal*sin(a)),.006,l*(sin(a)+normal*cos(a)),
      white,S.Stone,1.047*i/N,v*1.938,light)
    if(i&&j)g.quad(start-N-2,start-1,start,start-N-1)
    start++
  }
}
const shaft=trunk(2),reeded=trunk(1),plain=trunk(0)
shaft.level=d=>d<11?shaft:d<39?reeded:plain
function abacus(g){
  stoneCourse(g,[[2.072,1.403,1.403],[2.143,1.461,1.461],[2.226,1.527,1.527],
    [2.319,1.591,1.591],[2.376,1.663,1.663],[2.444,1.668,1.668],[2.527,1.724,1.724],
    [2.608,1.73,1.73],[2.673,1.69,1.69]],white)
}

export function pillar(g,x,y,z,h,r=.32){
  if(!g.near){
    if(g.far)g.box(x,y+.5*h,z,r*2,h,r*2,white)
    else{
      g.post(x,y,z,r,h,white,S.Stone,9,r*.862)
      for(let t of [0,h-r])g.box(x,y+t+.5*r,z,r*3.09,r,3.09*r,bone,S.Stone)
    }
    return
  }
  const reach=209
  g.stamp(plinth,x,y,z,0,reach,r)
  const top=y+h-2.642*r
  g.stamp(shaft,x,y+1.51*r,z,0,reach,r,h-4.056*r,r)
  g.stamp(carving,x,top,z,0,reach,r,r,r,bone)
  g.stamp(abacus,x,top,z,0,reach,r)
}

function bowl(q,metal) {
  return g=>{
    const sides=q===2?44:q?23:12
    const mat=metal?S.Bronze:S.Stone
    const col=0xfdfaf2
    if(q<1){
      g.lathe(0,0,[[0,.157],[.077,.156],[.184,.079],[.248,.143],[.39,.223],
        [.518,.237],[.71,.172],[.799,.216],[.999,.036],[1.043,0]],col,mat,sides)
      return
    }
    stoneCourse(g,[[-.042,.176,.176],[.041,.179,.179],[.059,.17,.17],
      [.061,.151,.151],[.071,.141,.141]],col,mat)
    const profile=[[.07,.148],[.081,.143],[.099,.133],[.098,.122],[.111,.117],[.115,.091],
      [.139,.076],[.18,.067],[.207,.078],[.218,.094],[.224,.131],[.238,.136],[.246,.121],
      [.263,.122],[.292,.177],[.364,.217],[.417,.233],[.466,.238],[.537,.233],
      [.571,.219],[.613,.194],[.667,.166],[.703,.166],[.721,.191],[.732,.211],
      [.741,.216],[.776,.217],[.791,.212],[.801,.191],[.808,.186],[.873,.151],
      [.899,.069],[.92,.061],[.933,.075],[.948,.069],[.976,.046],[1.012,.032],[1.069,0]]
    g.lathe(0,0,profile,col,mat,sides)
    for(const s of [-1,1]){
      const side=([[.21,.431],[.282,.509],[.298,.607],[.291,.683],
        [.256,.713],[.227,.687],[.223,.654],[.238,.638],[.251,.646]])
      const path=[]
      for(let i=1;i<side.length;i++){
        const [x,y]=side[i-1],[X,Y]=side[i]
        const n=q===2?3:1
        for(let j=0;j<n;j++)path.push([s*mix(x,X,j/n),mix(y,Y,j/n),.001])
      }
      g.pipe(path,.0197,col,q===2?9:5,mat)
      g.rod([s*.186,.609,0],[s*.289,.593,0],.032,.019,col,7,mat)
    }
    if(q<2)return
    for(let i=0;i<14;i++)g.at(0,0,0,TAU*i/14,()=>{
      g.patch(6,9,(u,v)=>{
        const angle=(2*u-1)*.207*(.18+.82*sin(PI*v)**.62)
        const R=.123+.247*v-.104*v*v-.026*v**4+.022*sin(PI*v)*sin(u*PI)
        return [sin(angle)*R,.265+.224*v,cos(angle)*R]
      },col,mat,1,1,(u,v)=>.841+.138*sin(PI*u))
      const points=[]
      for(let j=0;j<=8;j++){
        const t=j/8,r=.129+.073*t
        points.push([sin((t-.5)*.018)*r,.861-.061*t,cos(0)*r])
      }
      g.pipe(points,.011,col,6,mat)
    })
    g.lathe(0,0,[[.513,.23],[.523,.237],[.562,.234],[.569,.224]],0xf8edca,
      metal?mat:S.Acanthus,38)
    for(let i=0;i<16;i++){
      const a=TAU*i/16
      g.orb(.218*cos(a),.577,.218*sin(a),.012,.016,.013,col,mat,7,4)
    }
  }
}
const ornaments=[false,true].map(metal=>{
  const near=bowl(2,metal),mid=bowl(1,metal),far=bowl(0,metal)
  near.level=d=>d<15?near:d<47?mid:far
  return near
})
export function vessel(g,x,y,z,h,color,gilt){
  if(g.far)return
  if(g.near)g.stamp(ornaments[gilt?1:0],x,y,z,0,216,h,h,h,color)
  else g.lathe(x,z,[[y,.14*h],[y+h*.21,.09*h],[y+h*.45,.226*h],
    [y+h*.756,.193*h],[y+h,0]],color,S.Stone,7)
}

const baluster=quality=>g=>{
  const profile=quality===2?[[-.061,.113],[.008,.117],[.047,.114],[.059,.109],[.072,.083],
    [.093,.081],[.111,.06],[.156,.058],[.177,.067],[.188,.076],[.214,.101],[.253,.114],
    [.289,.117],[.338,.107],[.379,.082],[.413,.069],[.481,.056],[.529,.057],[.566,.062],
    [.598,.074],[.606,.077],[.619,.096],[.631,.111],[.659,.114],[.692,.115],[.74,.12]]:
    [[-.048,.121],[.119,.069],[.196,.083],[.277,.118],[.389,.081],
      [.519,.057],[.673,.112],[.74,.12]]
  g.lathe(0,0,profile,bone,S.Stone,quality===2?21:quality?9:6)
  if(quality===2){
    g.lathe(0,0,[[.14,.063],[.154,.073],[.169,.069],[.172,.061]],white,S.Stone,20)
    g.lathe(0,0,[[.566,.064],[.576,.078],[.589,.081],[.597,.073]],white,S.Stone,20)
  }
}
const spindle=baluster(2),simple=baluster(1),outside=baluster(0)
spindle.level=d=>d<8.7?spindle:d<22?simple:outside
const die=g=>{
  g.box(0,.523,0,.318,1.068,.341,bone,S.Stone)
  for(let j=0;j<4;j++)g.at(0,0,0,j*PI*.5,()=>{
    g.panel(0,.513,.176,.246,.5,0xb7aea0,S.Acanthus)
    for(let k of [-1,1])g.box(k*.131,.51,.181,.018,.589,.029,white,S.Stone)
  })
  stoneCourse(g,[[.782,.15,.167],[.821,.161,.177],[.877,.181,.192],[.945,.198,.211],
    [.968,.213,.225],[1.042,.221,.231],[1.072,.209,.217],[1.107,.183,.192]],white)
}

export function gallery(g,L,dy=0){
  if(g.far||L<.05)return
  const panels=max(1,Math.round(L/2.614))
  const span=L/panels,N=max(1,Math.round(span/.417))
  const point=(m,s,z,y)=>[L*m,dy*m+y,s*z]
  function rail(section){
    for(let i=1;i<section.length;i++){
      const [z1,y1]=section[i-1],[z2,y2]=section[i]
      for(const s of [-1,1]){
        const a=point(0,s,z1,y1),b=point(1,s,z1,y1),c=point(1,s,z2,y2),d=point(0,s,z2,y2)
        if(s>0)g.face(a,b,c,d,white,S.Stone,L*.39,.092)
        else g.face(d,c,b,a,white,S.Stone,L*.39,.092)
      }
    }
  }
  rail(g.near?[[0,-.045],[.173,-.045],[.176,.042],[.162,.079],[.149,.096],[.149,.131],
      [.131,.151],[0,.151]]:[[0,0],[.144,0],[.144,.16],[0,.16]])
  rail(g.near?[[0,.799],[.13,.799],[.13,.831],[.142,.834],[.14,.859],
      [.171,.897],[.183,.908],[.183,.959],[.167,.983],[.157,.996],[0,.996]]:
      [[0,.797],[.149,.797],[.149,.997],[0,.997]])
  for(let i=0;i<=panels*N;i++){
    const t=i/(panels*N),x=L*t
    if(g.near){
      if(i%N===0)g.stamp(die,x,dy*t,0,0,211,1)
      else g.stamp(spindle,x,dy*t+.147,0,0,211,1)
    } else if(i%N===0||i%2===0)g.box(x,dy*t+.514,0,i%N?.171:.322,.763,.23,bone,S.Stone)
  }
}

// Straight flights with turned balusters and carved spandrels. The walk
// ramp is still supplied by Garden.steps and shares the exact end levels.
export function flight(w,x,z,W,Y,B,L,angle=0,underside=true,count=0) {
  w.steps(x,z,W,Y,B,L,angle,false,count)
  w.draw(x,B,z,angle,g=>{
    if(g.far)return
    const rise=Y-B
    for(const s of [-1,1]){
      g.at(s*W/2,rise+.144,0,-PI/2,()=>gallery(g,L,-rise))
      if(!underside)continue
      g.at(s*(W/2+.006),0,0,s*PI/2,()=>{
        const boundary=[[-s*.21,.141],[-s*(L-.639),.141],[-s*.21,rise-.299]]
        const plate=[[-s*.327,.232],[-s*(L-1.193),.232],[-s*.327,rise-.463]]
        slab(g,boundary,.011,.072,0xa99f88,S.Stone)
        slab(g,plate,.032,.074,0xd4c9b2,S.Stone)
        for(const line of [boundary,plate]){
          for(let j=0;j<3;j++){
            const [u,v]=line[j],[a,b]=line[(j+1)%3]
            g.rod([u,v,.039],[a,b,.039],.032,.032,white,7,S.Stone)
          }
        }
        if(g.near&&rise>1.818){
          const height=rise-.743
          floralPanel(g,-s*.373,.257,.037,-s*(L-1.708),height,min(.071,.023*height))
        }
      })
    }
  })
}
