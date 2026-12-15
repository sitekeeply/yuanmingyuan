// The surviving garden has an open patch here. The north fountain,
// elevated loggia and two terraces are an interpretation of the prints
// and accounts of the "Huanghuadeng north waterworks".
import {PI,TAU,cos,sin,max,min,mix,abs,hypot,atan2,sqrt} from './math.js'
import {X} from './labyrinth.js'
import {ground as G} from './world.js'
import {basin,jet,poolY} from './basins.js'
import {gable} from './frontispiece.js'
import {windowPane} from './glass.js'
import {pillar,vessel,gallery,flight} from './orders.js'
import {stoneCourse,relief} from './reliefs.js'
import {white,bone,slab} from './mouldings.js'
import {arch} from './baroque.js'
import {castOrnament} from './carving.js'
import {roof} from './roof.js'
import {formalTree} from './topiary.js'
import * as S from './surfaces.js'

const pair=[-1,1],gold=0xc49047,clay=0xe1c9a4,blue=0x527374
const y1=G+1.771,y2=y1+1.742
const beast=castOrnament('couchant',S.Marble,12,36)
function waterCarrier(w,s){
  const x=X+s*2.296,z=39.179,k=.491
  w.draw(x,y1,z,0,g=>{
    stoneCourse(g,[[0,.483,.852],[.117,.482,.879],[.174,.431,.826],
      [.243,.409,.831],[.277,.447,.883],[.309,.446,.864]],0xb4ae9e)
    const Y=.301
    if(g.near)g.stamp(beast,0,Y,.193,0,174,s*k,k,k,0xd7cdb6)
    else g.box(0,.539,0,.631,.486,1.282,bone,S.Stone)
    if(g.far)return
    const section=[
      [.671,.145],[.692,.179],[.749,.173],[.769,.141],[.781,.127],[.819,.094],
      [.862,.089],[.946,.144],[.979,.15],[1.061,.167],[1.117,.15],[1.149,.106],
      [1.202,.071],[1.266,.059],[1.319,.056],[1.326,.064],[1.344,.065],[1.372,.081],
      [1.381,.092],[1.401,.086],[1.401,.047],[1.235,.043]
    ]
    g.lathe(0,-.197,section,bone,S.Marble,26)
    if(g.near){
      for(let j=0;j<11;j++){
        const a=TAU*j/11
        g.at(0,0,-.197,a,()=>{
          const p=[[.0,.973,.154],[0,1.019,.171],[0,1.082,.165],[0,1.157,.101]]
          g.pipe(p,.012,bone,6,S.Stone)
        })
      }
      for(let t of pair)g.pipe([[.127*t,1.101,-.196],[t*.187,1.157,-.196],[t*.152,1.238,-.196],
        [t*.062,1.231,-.196]],.018,0xb58842,8,S.Bronze)
      g.lathe(0,-.197,[[1.292,.042],[1.381,.042],[1.381,.031],[1.349,.028]],0x79502c,S.Bronze,13)
    }
  })
  w.block(x,z,.888,1.728,y1,1.463)
  jet(w,[x,y1+1.385,z-.196],[x-.571*s,poolY,42.632],1.242,.0337)
  jet(w,[x,y1+1.396,z-.201],[x-.981*s,poolY,42.081],.774,.017)
  jet(w,[x,y1+1.396,z-.194],[x+.114*s,poolY,42.523],.699,.016)
}
function rail(w,x,z,u,v,h,block=true){
  const d=hypot(x-u,z-v),a=atan2(z-v,u-x)
  w.draw(X+x,h,z,a,g=>gallery(g,d))
  if(block)w.block(X+(x+u)*.5,(z+v)*.5,d,.286,h,.965,a)
}

function loggia(g) {
  const W=3.796,D=1.634,B=W*2/3,H=3.319
  g.box(0,H*.5-.027,0,W*2,H,2*D,clay,S.Stucco)
  g.box(0,-1.127,.756,W*2,2.318,2*D+1.556,bone,S.Blocks)
  const ring=(a,y,z,rows,col)=>g.at(0,y,z,0,()=>stoneCourse(g,
    rows.map(([b,c])=>[b,W+c,a+c]),col))
  ring(D,0,0,[[H-.359,.017],[H-.316,.074],[H-.226,.091],
    [H-.177,.122],[H-.109,.179],[H-.083,.263],[H+.002,.351],[H+.092,.365],
    [H+.166,.277],[H+.202,.169]],bone)
  ring(D+.781,0,.768,[[-.261,.002],[-.184,.117],[-.149,.189],[-.047,.216],
    [.042,.212],[.061,.147]],white)
  for(let t of pair)g.at(0,0,0,t>0?0:PI,()=>{
    for(let j=-1;j<=1;j++){
      windowPane(g,j*B,j?.543:.273,D,j?1.136:1.286,j?1.941:2.296,true)
      if(!g.far&&j){
        g.panel(j*B,.253,D+.011,1.411,.264,0xcfb995,S.Swag)
      }
      if(t>0&&!g.far){
        g.panel(j*B,-1.044,D+1.547,B-.207,1.352,0xcfc5ab,j?S.ScrollLeaf:S.Fleury)
        g.stamp(relief(j?S.ScrollLeaf:S.Fleury),j*B,-1.033,D+1.549,0,65,B-.216,1.339,.123,white)
        for(let o of pair){
          g.box(j*B+o*.457*B,-1.017,D+1.61,.097,1.347,.168,white,S.Stone)
          g.box(j*B,-1.028+o*.652,D+1.61,B-.121,.087,.171,white,S.Stone)
        }
      }
    }
    for(let j=0;j<4;j++)pillar(g,(j-1.5)*B,.019,D+.012,H-.183,.184)
    g.at(W,0,0,PI/2,()=>{
      windowPane(g,0,.558,0,1.103,1.763,true)
      if(!g.far)for(let s of pair)g.box(1.383*s,1.506,.099,.29,2.982,.239,white,S.Stone)
    })
    if(t>0)gable(g,0,H+.003,D+.418,4.189,1.446)
    for(let s of pair)vessel(g,s*W,H+.161,D,.881,gold,true)
  })
  roof(g,2*W+.731,2*D+.813,H+.169,{style:'wudian',col:0xb9833e,trim:0x956539,
    rise:1.172,edge:.091,lift:.111})
}

function northCourt(w){
  const x=4.993,stair=1.838,z=38.372
  w.platform(X,35.944,11.79,7.392,y1,G-.106)
  w.platform(X,33.076,11.773,1.727,y2,y1-.123)
  w.platform(X,35.376,7.817,3.195,y2,y1-.137)
  w.draw(X,y2,33.893,0,loggia)
  w.roofs.push({x:X,z:33.893,w:8.422,d:4.117,a:0,col:0xb68746,lit:0})
  w.block(X,33.92,7.883,3.411,y2,4.038)
  rail(w,-3.998,36.91,3.998,36.91,y2)
  for(let s of pair){
    rail(w,5.878*s,32.322,5.878*s,33.87,y2)
    rail(w,3.797*s,32.313,5.837*s,32.313,y2)
    flight(w,X+x*s,33.93,stair,y2,y1,3.117,0,true,11)
    flight(w,X+5.88*s,z,2.436,y1,G,3.154,s*PI*.5,true,11)
    rail(w,5.412*s,39.601,2.934*s,39.601,y1)
    w.draw(X+s*5.635,y1,39.601,0,g=>{
      for(let y of [.081,.893])g.box(0,y,0,.531,.153,.248,bone,S.Stone)
    })
    waterCarrier(w,s)
  }
  rail(w,-1.653,39.602,1.653,39.602,y1)
  basin(w,X,42.068,4.286,1.543,0,4,1.174)
}

// An elliptical overlook with short opposing flights. The walkable
// outline is the union of narrow chords of the same ellipse.
function belvedere(w){
  const r=4.126,d=1.841,z=46.684,h=2.111
  const outline=t=>[r*sin(t),d*cos(t)]
  for(let j=-16;j<16;j++){
    const x=(j+.5)/16
    w.walk(X+x*r,z,r/16+.006,2*d*sqrt(1-x*x),G+h)
  }
  w.draw(X,G,z,0,g=>{
    const p=(t,y,u)=>{
      let [x,z]=outline(t)
      const l=hypot(d*sin(t),r*cos(t))
      return [x+u*d*sin(t)/l,y,z+u*r*cos(t)/l]
    }
    const mould=[[-.089,.013],[.123,.038],[.166,-.074],[.242,-.116],[h-.316,-.116],
      [h-.244,-.072],[h-.237,-.023],[h-.169,.063],[h-.107,.107],[h,.104]]
    for(let j=1;j<mould.length;j++){
      const [y,u]=mould[j-1],[Y,U]=mould[j]
      const k=g.near?111:40
      for(let i=0;i<k;i++){
        const a=TAU*i/k,b=TAU*(i+1)/k
        g.face(p(a,y,u),p(b,y,u),p(b,Y,U),p(a,Y,U),j===4?0xb7a683:bone,
          j===4?S.Blocks:S.Stone,hypot(d*sin(a),r*cos(a))*TAU/k*.498,(Y-y)*.481)
      }
    }
    const cap=g.count
    for(let i=0;i<=96;i++){
      const [x,y,z]=p(TAU*i/96,h+.007,.105)
      g.v(x,y,z,0,1,0,bone,S.Floor,x*.261,z*.261,1)
      if(i>1)g.idx.push(cap,cap+i-1,cap+i)
    }
  })
  for(let s of pair){
    w.platform(X+s*3.776,z,.651,2.042,G+h,G-.093)
    flight(w,X+s*4.084,z,1.928,G+h,G,3.53,s*PI/2,true,13)
    for(let j=0;j<6;j++){
      const at=i=>{
        const a=(i/6-.5)*1.986
        return [r*sin(a),z+s*d*cos(a)]
      }
      const [x,v]=at(j),[a,b]=at(j+1)
      rail(w,x,v,a,b,G+h)
    }
  }
}
function squareShelter(g){
  const b=1.908,r=1.161,H=3.778
  for(let i=0;i<4;i++)g.at(0,0,0,i*PI*.5,()=>{
    g.box(b,H*.49,b,.827,H,.856,bone,S.Marble)
    if(!g.far){
      g.box(b,H-.147,b,.949,.307,1.059,white,S.Marble)
      g.box(b,.157,b,1.133,.324,1.091,bone,S.Stone)
      pillar(g,b,.317,b+.488,H-.654,.196)
      arch(g,0,0,b+.272,r,H-r-.416,.241,.621,bone)
      g.box(0,H-.169,b,3.017,.452,.798,bone,S.Stone)
      if(i!==0)g.at(-1.412,0,b,0,()=>gallery(g,2.821))
      vessel(g,b,H+.031,b,.831,gold,true)
    }
  })
  g.box(0,H-.05,0,4.837,.224,4.793,bone,S.Marble)
  roof(g,5.228,5.228,H+.123,{style:'zan',rise:2.745,col:blue,trim:gold,lift:.088,edge:.11})
}
function squarePavilion(w){
  const y=G+2.469,z=16.326
  w.flat(X,20.972,9,19.155,G,0,false)
  w.flat(X,26.488,8.921,6.057)
  w.hill(X-6.858,z-1.147,12.948,10.411,2.136)
  w.hill(X+7.856,z-.711,14.141,11.356,2.277)
  w.orchard??=[]
  for(let s of pair){
    w.orchard.push([X+s*10.541,14.721,'elm',12.432])
    w.orchard.push([X+s*7.757,20.328,'pine',9.473])
    w.orchard.push([X+s*6.251,21.931,'shrub',3.817])
    w.orchard.push([X+s*6.849,16.587,'shrub',4.043])
  }
  w.platform(X,z,6.748,6.787,y,G-.17)
  w.roofs.push({x:X,z,w:5.213,d:5.213,a:0,col:blue})
  w.draw(X,y,z,0,squareShelter)
  flight(w,X,z+3.366,3.163,y,G,5.615)
  for(let s of pair){
    rail(w,s*3.131,z-3.026,s*3.131,z+3.194,y)
    rail(w,s*3.113,z+3.227,s*1.558,z+3.227,y)
    for(let t of pair)w.block(X+s*1.91,z+t*1.91,1.084,1.079,y,3.827)
    w.block(X+s*1.931,z,.384,3.855,y,.917)
  }
  rail(w,-3.17,z-3.192,3.17,z-3.192,y)
  w.block(X,z-1.905,3.872,.391,y,.944)
}
export function mazeFountain(w){
  northCourt(w)
  belvedere(w)
  squarePavilion(w)
  for(let s of pair)for(let j of [0,1]){
    const x=X+9.342*s,z=33.841+11.76*j
    w.draw(x,G,z,0,g=>{
      g.lathe(0,0,[[.01,.656],[.216,.656],[.299,.719],[.312,.539],[.246,.52]],
        0xc1ac89,S.Stone,8,1,PI/8)
      g.post(0,.009,0,.566,.238,0x7e6953,S.Soil,8,.554,1,true)
    })
    w.block(x,z,1.183,1.222,G,.861)
    formalTree(w,x,z,G+.237,3.617,3)
  }
}
