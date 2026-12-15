// Sculpture and water of the two courts at Xieqiqu. The engraving places
// the vertical jet near the bottom of the composition, apart from the
// row of much higher outlets along the curved staircase.
import {castOrnament} from './carving.js'
import * as S from './surfaces.js'
import {jet,basin,poolY} from './basins.js'
import {PI,TAU,max,abs,min,cos,sin,hypot,mix,atan2,random,tint} from './math.js'
import {white,bone,shadow,profile,curve,fillet,slab,volute} from './mouldings.js'
import {stoneCourse,relief} from './reliefs.js'
import {vessel,pillar,gallery} from './orders.js'
import {ground as G} from './world.js'

const ram=castOrnament('ram',S.Verdigris,15,48)
const goose=castOrnament('greylag',S.Verdigris,10,44)
const duck=castOrnament('mallard',S.Verdigris,9,38)
const fish=castOrnament('fantail',S.Marble,10,46)
const hart=castOrnament('stag',S.Verdigris,13,42)
const mask=castOrnament('mascaron',S.Marble,11,42)
const pair=[-1,1]
const honey=0xc7b89f
function seat(g,h,r,d){
  stoneCourse(g,[[-.59,r,d],[h-.076,r,d],[h-.041,r+.027,d+.027],
    [h-.013,r+.028,d+.028],[h,r+.017,d+.017]],0xa2967f,S.WetStone)
}

function spout(w,x,y,z,rise,r=.082,radius=.994){
  // A central spray enclosed by separate lower branches of broken water.
  for(let i=0;i<7;i++){
    const t=TAU*i/7
    jet(w,[x+.042*sin(t),y,z+.042*cos(t)],
      [x+radius*(1.+.431*cos(7.844*i))*sin(t),poolY,z+radius*cos(t)],
      rise*(1.-.029*i),i===0?r:r*(.298+.122*cos(i*4.481)))
  }
}

function seaHorse(g,a){
  g.at(0,0,0,a,()=>{
    if(!g.far)g.lathe(0,0,[[-.68,.62],[-.241,.86],[-.089,.89],[.028,.883],[.044,.811],[.045,.779],
      [.071,.767],[.09,.732],[.109,.63],[.121,.608],[.121,0]],0xc6ba9d,S.WetStone,g.near?49:13)
    if(g.near)g.stamp(fish,0,.091,0,0,163,1,1,1,honey)
  })
}
function flock(w,X,Z){
  const a=-1.27,z=Z+1.347
  w.draw(X,poolY,z,0,g=>seaHorse(g,a))
  spout(w,X+.604*sin(a),poolY+.875,z+.604*cos(a),7.781,.078,1.237)
  for(const s of pair){
    function bird(u,v,h,yaw,type,wake){
      const x=X+u*s,z=Z+v,rot=-s*yaw
      const [shape,Y,D,col]=type?[duck,.478,.574,0x6b462b]:[goose,.898,.588,0x7d623f]
      const d=D*h
      w.draw(x,poolY-.058,z,rot,g=>{
        if(!g.near)return
        g.stamp(shape,0,0,0,0,129,h,h,h,col)
        g.post(0,-.496,0,.057*h,.53,0x473924,S.Verdigris,9)
      })
      if(wake>0)jet(w,[x+d*sin(rot),poolY-.058+Y*h,z+d*cos(rot)],
        [x+(wake+d)*sin(rot),poolY,z+(wake+d)*cos(rot)],.543+wake*.147,.018)
    }
    bird(1.828,2.782,1.132,3.934,false,2.124)
    bird(2.46,3.176,1.022,2.644,true,1.638)
    bird(4.272,5.69,1.246,2.514,true,2.861)
    bird(6.416,4.816,1.268,1.454,false,3.269)
    bird(8.98,.214,1.156,1.304,false,5.275)
    bird(8.117,-.53,1.19,1.918,true,3.44)
    bird(10.197,-1.511,1.079,.755,true,0)
    const u=s*10.96,v=3.162,angle=-s*1.79
    const Y=.209
    w.draw(X+u,poolY,Z+v,angle,g=>{
      seat(g,Y,.452,1.01)
      if(g.near)g.stamp(ram,0,Y,0,0,161,1.291,1.291,1.291,0x6e5337)
    })
    jet(w,[X+u+1.082*sin(angle),poolY+Y+1.172,Z+v+1.082*cos(angle)],
      [X+s*2.971,poolY,Z+1.206],1.418,.032)
    const rot=-s*1.184
    w.draw(X+9.88*s,poolY,Z-4.756,rot,g=>{
      seat(g,.161,.461,1.072)
      if(g.near)g.stamp(hart,0,.158,0,0,161,.639,.639,.639,0x7b5c35)
    })
    for(const [i,[x,y,z]] of [[.152,2.661,1.007],[.375,3.104,.178]].entries()){
      jet(w,[X+9.88*s+.639*(s*x*cos(rot)+z*sin(rot)),poolY+.158+.639*y,
        Z-4.756+.639*(z*cos(rot)-s*x*sin(rot))],
        [X+(4.551+1.779*i)*s,poolY,Z-1.41],1.063,.021)
    }
  }
}

// The two sculpted vases at the edge of the southern apron.
function finial(g){
  stoneCourse(g,[[-.119,.694,.694],[.108,.718,.718],[.194,.681,.681],
    [.214,.622,.622],[.311,.563,.562],[.374,.484,.484],[.427,.46,.46],
    [.492,.452,.452],[.543,.484,.484],[.611,.514,.514],
    [.674,.584,.584],[.727,.682,.682],[.804,.698,.698],[.879,.62,.62]],bone)
  const shell=[[.879,.601],[.924,.591],[.955,.531],[1.,.478],[1.148,.481],
    [1.187,.507],[1.206,.501],[1.244,.446],[1.269,.45],[1.318,.511],
    [1.441,.619],[1.53,.674],[1.621,.696],[1.674,.658],
    [1.708,.689],[1.751,.718],[1.83,.708],[1.864,.655],[1.887,.648],
    [1.907,.678],[1.961,.664],[1.979,.632],[2.105,.522],[2.195,.409],
    [2.236,.38],[2.257,.399],[2.303,.404],[2.333,.339],[2.399,.292],
    [2.441,.271],[2.509,.293],[2.529,.311],[2.547,.324],[2.587,.308],
    [2.603,.33],[2.741,.445],[2.811,.459],[2.874,.437],[2.944,.373],
    [2.991,.291],[3.021,.317],[3.076,.31],[3.11,.224],[3.174,.127],
    [3.241,.112],[3.32,.149],[3.387,.123],[3.531,.012],[3.542,0]]
  g.lathe(0,0,shell,white,S.Marble,51)
  for(let i=0;i<18;i++)g.at(0,0,0,TAU*i/18,()=>{
    g.patch(8,10,(u,v)=>{
      const a=.16*(2*u-1)*(.19+.81*sin(PI*v)**.63)
      const r=.439+.328*Math.sqrt(v)-.118*v+.074*sin(u*PI)*sin(v*PI)
      return [sin(a)*r,1.283+.396*v,r*cos(a)]
    },white,S.Stone,1,1,(u,v)=>.863+.133*sin(u*PI))
    g.orb(0,2.366,.328,.034,.041,.041,white,S.Stone,9,6)
    g.orb(0,3.103,.227,.031,.059,.032,bone,S.Stone,8,5)
  })
}
function smallFinial(g){
  g.box(0,.337,0,1.288,.901,1.288,white,S.Stone)
  g.lathe(0,0,[[.818,.57],[1.222,.477],[1.679,.698],[1.98,.646],[2.227,.423],
      [2.568,.292],[2.811,.459],[3.081,.241],[3.544,0]],white,S.Stone,16)
}
finial.level=d=>d<26?finial:smallFinial

export function petalBasin(w,X){
  const z=192.688
  basin(w,X,z,16.289,10.588,.112,4)
  flock(w,X,z)
  for(let s of pair){
    let x=X+s*6.972,v=z+10.479
    w.draw(x,G,v,0,g=>{
      if(g.near)g.stamp(finial,0,0,0,0,178,1)
      else if(!g.far)smallFinial(g)
    })
    w.block(x,v,1.383,1.383,G,3.245)
  }
}
