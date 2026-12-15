// Shi jin chuang. The render on the wall, stone rebates, painted reveals
// and openwork lattice are separate surfaces. Every opening is cut through
// the entire wall so light and views continue across the court.
import {stretcher} from './lime.js'
import {TAU,PI,min,max,abs,sin,cos,hypot,atan2,round,tint} from './math.js'
import * as S from './surfaces.js'
import {coping} from './copings.js'
import {GREY} from './roof.js'
import {moonGate,wall} from './masonry.js'

const pale=0xe4dece,blueBrick=0x746e64,flush=0x958d7e
const deep=0x49473e,red=0x892f20,green=0x30564a
const sides=[-1,1]
const roundWindow=()=>1
const square=t=>1/(cos(t)**10+sin(t)**10)**.1
function petal(t){
  // Four equal arcs meeting at cusps on the diagonals.
  const a=max(abs(cos(t)),abs(sin(t)))
  return .503*a+Math.sqrt(.497**2-.503**2*(1-a*a))
}
const eight=t=>cos(PI/8)/cos((t+PI*2.125)%(PI/4)-PI/8)
const six=t=>cos(PI/6)/cos((t+2*PI)%(PI/3)-PI/6)
const fruit=t=>.929-.075*cos(t*4)+.032*cos(t*8)-.03*cos(t*2)
const shapes=[roundWindow,eight,petal,six,fruit,square]

// A flat strap with a chamfer along each edge. Consecutive pairs of
// offsets share a mitred corner at bends in the lattice.
function bar(g,pts,r=.018,c=flush,d=.057){
  const fine=g.near,material=c===red||c===green?S.Coating:S.Stone
  const section=fine?[[-1,-.87],[-.739,-1],[.739,-1],[1,-.87],[1,.87],[.739,1],[-.739,1],[-1,.87]]:[[-1,-1],[1,-1],[1,1],[-1,1]]
  const normal=(a,b)=>{
    const x=a[1]-b[1],y=b[0]-a[0],v=1/hypot(x,y)
    return [x*v,y*v]
  }
  const loop=hypot(pts[0][0]-pts.at(-1)[0],pts[0][1]-pts.at(-1)[1])<.0001
  let prev
  for(let i=0;i<pts.length;i++){
    const p=pts[i],a=normal(i?pts[i-1]:loop?pts.at(-2):p,i||loop?p:pts[1])
    const b=i+1<pts.length?normal(p,pts[i+1]):loop?normal(p,pts[1]):a
    const f=r/max(.42,1+a[0]*b[0]+a[1]*b[1])
    const ring=section.map(([u,v])=>[p[0]+f*u*(a[0]+b[0]),p[1]+f*u*(a[1]+b[1]),v*d])
    if(prev)for(let j=0;j<ring.length;j++){
      const k=(j+1)%ring.length
      g.face(prev[j],prev[k],ring[k],ring[j],c,material,.065,.13,j===1||j===5?1:.832)
    }
    prev=ring
  }
}
function flower(g){
  const point=(t,r)=>[r*cos(t),r*sin(t)]
  const loop=(x,y,r,n=18)=>bar(g,Array.from({length:n+1},(_,i)=>[x+cos(TAU*i/n)*r,y+sin(TAU*i/n)*r]),.016,0xb6b1a1,.064)
  const beam=(p,r,c)=>bar(g,p,r,c,.06)
  const rc=(a,u,v)=>[u*cos(a)-v*sin(a),u*sin(a)+v*cos(a)]
  const rim=Array.from({length:89},(_,i)=>{
    const a=TAU*i/88
    return point(a,.687*petal(a))
  })
  beam(rim,.024,0xbab5a5)
  loop(0,0,.124,22)
  for(let i=0;i<4;i++){
    const a=i*PI/2
    const pt=(x,y)=>rc(a,x,y)
    for(let s of sides){
      const path=[]
      for(let j=0;j<=20;j++){
        const t=j/20*PI
        path.push(pt(.225+.215*cos(t),s*(.018+.161*sin(t))))
      }
      beam(path,.021,0xbbb6aa)
      beam([pt(.177,s*.182),pt(.225,s*.26),pt(.33,s*.235)],.017,0xaea99c)
      loop(...pt(.404,s*.182),.103)
    }
    loop(...pt(.548,0),.103)
  }
}
// A geometrical lattice: two superimposed sets of hexagons meet pairs
// of rectangular keys. The outline follows the splayed brick jamb.
function hexagons(g){
  for(let n of [.168,.335,.388,.686]){
    bar(g,Array.from({length:7},(_,i)=>[n*cos(i*PI/3),n*sin(i*PI/3)]),.019,red,.06)
  }
  for(let j=0;j<6;j++){
    const a=j*PI/3
    const p=(r,s=0)=>[r*cos(a)-s*sin(a),r*sin(a)+s*cos(a)]
    bar(g,[p(.166),p(.335)],.022,red)
    for(let s of sides){
      bar(g,[[.345,.061],[.453,.061],[.453,.162],[.53,.162],[.53,.061],[.632,.061]].map(([x,y])=>p(x,y*s)),.017,red)
    }
    const b=(x,y=0)=>[x*cos(a+PI/6)-y*sin(a+PI/6),x*sin(a+PI/6)+y*cos(a+PI/6)]
    bar(g,[b(.172),b(.595)],.016,red)
    bar(g,[b(.462,-.106),b(.462,.106)],.017,red)
  }
}
function keys(g) {
  const box=(r,x=0,y=0,c=green)=>bar(g,[[-r,-r],[r,-r],[r,r],[-r,r],[-r,-r]].map(([u,v])=>[x+u,y+v]),.018,c,.072)
  box(.151);box(.348);box(.412);box(.645)
  for(let i=0;i<4;i++){
    const a=i*PI/2
    const p=(x,y)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]
    box(.093,...p(.53,.53))
    for(let s of sides){
      bar(g,[p(.412,s*.143),p(.645,s*.143)],.018,green)
      bar(g,[p(.412,s*.291),p(.645,s*.291)],.018,green)
      bar(g,[p(.151,s*.066),p(.25,s*.066),p(.25,s*.247),p(.35,s*.247)],.018,green)
    }
  }
}
const grilles=[null,null,flower,hexagons,null,keys]

function surface(g,a,b,c,d,side,color){
  const k=g.count
  for(const [x,y,z] of [a,b,c,d])g.v(x,y,z,0,0,side,color,S.Limewash,y-.504,2.893-y,
    .858+.136*Math.sin(Math.PI*(y+.25)/3.05))
  if(side>0)g.quad(k,k+1,k+2,k+3)
  else g.quad(k+3,k+2,k+1,k)
}
function pierce(g,W,H,D,index){
  const shape=shapes[index],Y=H*.535
  const r=min(.719,(H-Y-.388)/1.24)
  const RX=r*(index===3?1.284:index===4?.886:1),RY=r
  const color=index===3||index===1?red:index===4||index===5?green:flush
  const width=D*.5
  const count=g.near?72:24
  const grid=Array.from({length:count+1},(_,i)=>i*TAU/count)
  for(let x of [-W,W])for(let y of [.418-Y,H-Y])grid.push((atan2(y,x)+TAU)%TAU)
  const unique=grid.sort((a,b)=>a-b).filter((t,i,p)=>!i||t-p[i-1]>.0001)
  const pt=(t,s,z)=>[shape(t)*RX*s*cos(t),Y+shape(t)*RY*s*sin(t),z]
  const edge=(t,z)=>{
    const m=min(W/max(.00001,abs(cos(t))),(sin(t)>0?H-Y:Y-.418)/max(.00001,abs(sin(t))))
    return [m*cos(t),Y+m*sin(t),z]
  }
  for(let i=1;i<unique.length;i++){
    const a=unique[i-1],b=unique[i]
    const shade=.941+.037*sin(a*22.93)
    const v=(a+b)*.5
    const normal=[-cos(v),-sin(v),0]
    g.face(pt(a,1,-width-.012),pt(b,1,-width-.012),pt(b,1,width+.012),pt(a,1,width+.012),
      tint(color,shade),S.Stone,.19,.551,.761,normal)
    for(let sign of sides){
      const z=sign*width
      const prof=g.near?[
        [1,.012,color],[1.031,.037,color],[1.081,.037,flush],[1.091,.015,deep],
        [1.123,.015,deep],[1.142,.045,blueBrick],[1.169,.045,blueBrick],[1.181,.061,deep],
        [1.206,.061,deep],[1.217,.032,deep],[1.217,.001,deep]
      ]:[[1,.012,color],[1.111,.035,flush],[1.217,.026,deep],[1.217,0,deep]]
      for(let j=1;j<prof.length;j++){
        const [u,d,c]=prof[j-1],[U,e]=prof[j],F=z+sign*d,B=z+sign*e
        const col=tint(c,shade)
        g.face(pt(a,u,F),pt(a,U,B),pt(b,U,B),pt(b,u,F),col,S.Stone,.074,.085,j===4?.724:.969,
          d===e?[0,0,sign]:null)
      }
      surface(g,pt(a,1.217,z),edge(a,z),edge(b,z),pt(b,1.217,z),sign,pale)
    }
  }
  if(g.near&&grilles[index])g.stamp(grilles[index],0,Y,0,0,74,RX/.69,RY/.69,1)
}
function section(g,L,h,d,seed,n){
  if(g.far)return wall(g,L,h,false,GREY,d)
  const span=L/n,R=span/2
  stretcher(g,0,-.157,0,L,1.171,d+.068,blueBrick,14)
  stretcher(g,0,.101,0,L,.394,d+.124,0x6e6962,5)
  g.box(0,.422,0,L,.098,d+.159,flush,S.Stone)
  g.box(0,.358,0,L,.073,d+.118,deep,S.Brick)
  g.box(0,.483,0,L,.033,d+.078,blueBrick,S.Stone)
  for(let i=0;i<n;i++){
    const x=(i+.5)*span-L*.5
    g.at(x,0,0,0,()=>pierce(g,R,h,d,(i+seed)%shapes.length))
  }
  for(let i=0;i<=n;i++){
    const x=(i*span-L*.5)*(1-.161/L)
    g.box(x,h/2,0,.156,h,d+.077,0xa09988,S.Stone)
    if(!g.near)continue
    for(let s of sides){
      g.box(x,h/2,d*.5*s,.104,h,.098,0x6a665e,S.Brick)
      g.box(x,.557,d*.5*s,.215,.12,.178,blueBrick,S.Stone)
      g.box(x,h-.339,d*.5*s,.224,.128,.158,blueBrick,S.Stone)
    }
  }
  coping(g,L,h,d,GREY,.219,.274)
}

// A row of windows can be broken by a moon gate. Its ends remain solid
// on a short, angled return at a corner.
export function piercedWall(w,start,end,opts={}){
  const [x1,z1]=start,[x2,z2]=end
  const L=hypot(x2-x1,z2-z1),a=atan2(z1-z2,x2-x1)
  const {d=.424,h=2.886,y=1.48,seed=0,spacing=3.57,gate=null,n=null}=opts
  const pos=l=>[x1+l*cos(a),z1-l*sin(a)]
  function part(u,v,id){
    const [x,z]=pos((u+v)/2),l=v-u
    if(l<=.01)return
    const count=n??max(1,round(l/spacing))
    if(l<2.413||!count)return w.wall(...pos(u),...pos(v),false,h,y,GREY,d)
    w.block(x,z,l,d,y,h,a)
    w.draw(x,y,z,a,g=>section(g,l,h,d,id,count))
  }
  if(gate===null)return part(0,L,seed)
  const [x,z]=pos(gate),wide=2.236
  part(0,gate-wide,seed)
  part(gate+wide,L,seed+3)
  const blocks=w.localParts(x,z,a,y-.017,h+.032)
  for(let s of sides)blocks(s*(wide+1.18)/2,0,wide-1.18,d)
  w.flat(x,z,2*wide,3.197,y,a,false)
  w.draw(x,y,z,a,g=>moonGate(g,max(h,2.976),false,GREY,d,true))
}

export function fence(w,points,h=2.887,y=1.48){
  for(let j=1;j<points.length;j++)w.wall(...points[j-1],...points[j],false,h,y,GREY,.428)
}
