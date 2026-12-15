// Brick-lined circular openings in plaster garden walls. The course
// at the intrados is bonded across the thickness of the wall. Some
// garden entrances carry a raised openwork coping above the ring.
import {sin,cos,TAU,PI,atan2,min,max,abs,tint,mix,random} from './math.js'
import {GREY} from './roof.js'
import {coping} from './copings.js'
import * as S from './surfaces.js'

const R=1.426,Y=1.221,W=2.236,ring=.183,O=R+ring
const sides=[-1,1]
const dark=0x554f4e,pale=0x938b7d,slate=0x716f69
const arc=(x,r,z)=>[cos(x)*r,Y+sin(x)*r,z]
const bump=x=>.372+.372*cos(PI*x/W)

// Inset the face of every arch brick into a lightly recessed mortar bed.
// Successive radial courses meet at different joints across the soffit.
function arch(g,d,high) {
 const step=TAU/104,rng=random(41461)
 for(let i=0;i<104;i++){
   const a=i*step,b=a+step,theta=a+.5*step
   if(sin(theta)<-.921)continue
   const sign=(i%2)*.53
   const grey=tint(0x85837c,.934+.071*rng())
   const depth=d*.5+.019
   const normal=[-cos(theta),-sin(theta),0]
   const brick=(A,B,C,D,u,v,ao,normal,offset)=>{
     const p=g.count
     g.face(A,B,C,D,grey,S.ArchBrick,u,v,ao,normal)
     for(let j=p;j<g.count;j++){g.uv[3*j]+=i;g.uv[3*j+1]+=offset}
   }
   brick(arc(a,R,-depth),arc(b,R,-depth),arc(b,R,depth),arc(a,R,depth),1,d/.202,.883,normal,sign)
   for(let s of sides){
     const z=(depth+.009)*s
     const n=[0,0,s]
     brick(arc(a,R+.011,z),arc(b,R+.011,z),arc(b,O,z),arc(a,O,z),1,1,.996,n,0)
     const c=tint(grey,.961)
     g.face(arc(a,R,depth*s),arc(b,R,depth*s),arc(b,R+.011,z),arc(a,R+.011,z),
       c,S.Stone,.097,.016,.98,[-.633*cos(theta),-.633*sin(theta),.774*s])
     g.face(arc(a,O,z),arc(b,O,z),arc(b,O,s*d*.491),arc(a,O,s*d*.491),
       slate,S.Stone,.09,.023,.797,[cos(theta),sin(theta),0])
     if(!high)continue
     // A fine V follows the joint over the eased inner corner.
     const q=.0009
     g.face(arc(a-q,R-.00035,depth*s),arc(a+q,R-.00035,depth*s),
       arc(a+q,R+.012,z+s*.0004),arc(a-q,R+.012,z+s*.0004),dark,S.Stone,.013,.012,.781)
   }
 }
}
// The tile screen is open across the full wall. Pairs of opposing arcs
// meet at their shoulders, forming a row of little quatrefoil voids.
function tileScreen(g,width,high){
 const n=18,dx=(2*W-.122)/n,h=.242
 const y=x=>bump(x)-.416
 const step=high?13:7
 for(let j=0;j<n;j++){
    const mid=dx*(j+.5-.5*n)
    const body=tint(pale,.889+.117*cos(j*7.143)**2)
    for(const s of sides){
      const cross=(t,w)=>{
        const a=PI*(t-.5)
        const x=mid+s*(dx*.5-(.109+.017*w)*cos(a))
        return [x,y(x)+(.104+.016*w)*sin(a)]
      }
      for(let k=1;k<=step;k++){
        const a=(k-1)/step,b=k/step
        const p=(u,v,z)=>[...cross(u,v),z*width]
        const A=(a+b-.5/step)*PI*.5
        for(let r of sides){
          const f=(r+1)/2
          g.face(p(a,f,-1),p(b,f,-1),p(b,f,1),p(a,f,1),slate,S.Kiln,.014,.256,
             .711+.151*cos(A))
          g.face(p(a,0,r),p(b,0,r),p(b,1,r),p(a,1,r),body,S.Kiln,.019,.017,.964,[0,0,r])
        }
      }
    }
    for(let i of sides){
      let x=mid+i*dx/2
      if(j&&i<0)continue
      g.box(x,y(x),0,.021,h+.016,width*2+.025,slate,S.Kiln)
    }
 }
 for(let s of sides)g.box(s*(W-.029),-.414,0,.067,.294,width*2+.043,slate,S.Stone)
}
function roofEdge(g,depth,high){
 const t=depth*.5,size=t+.264,L=2*W
 const N=high?96:38
 for(let s of sides)g.at(0,0,0,s>0?0:PI,()=>{
   const swept=(h,b,H,B,c,mat=S.Stone,ao=1)=>{
     g.patch(N,1,(u,v)=>{
       const x=(u-.5)*L
       return [x,bump(x)+mix(h,H,v),mix(b,B,v)]
     },c,mat,L/2.154,Math.hypot(B-b,H-h),ao)
   }
   swept(-.683,t-.011,-.651,t+.077,slate,S.Stone,.896)
   swept(-.651,t+.077,-.618,t+.077,slate,S.Kiln)
   swept(-.618,t+.077,-.618,t+.135,slate,S.Stone,.745)
   swept(-.618,t+.135,-.55,t+.135,pale)
   swept(-.55,t+.135,-.55,0,slate,S.Stone,.817)
   swept(-.296,0,-.296,t+.093,dark,S.Stone,.728)
   swept(-.296,t+.093,-.245,t+.093,slate)
   swept(-.245,t+.093,-.203,t+.148,slate)
   swept(-.203,t+.148,-.132,t+.148,pale)
   swept(-.132,t+.148,-.103,t+.201,slate)
   swept(-.103,t+.201,-.085,t+.213,dark)
   swept(-.085,t+.213,-.051,size-.045,slate)
   swept(-.051,size-.045,-.024,size,slate,S.Kiln,.89)
   swept(-.024,size,.013,size,GREY,S.Kiln,.93)
   swept(.013,size,.242,0,GREY,S.Tile)
   swept(.236,.069,.297,.067,slate,S.Kiln)
   swept(.297,.067,.337,0,slate,S.Kiln)
   if(!high)return
   for(let j=0;j<22;j++){
      const x=L*((j+.5)/22-.5)
      const point=(u,f,v)=>{
        const U=(f+v)/3,a=u*PI,X=x+(.049-.003*v)*cos(a)
        return [X,bump(X)+.018+.232*U+(.059-.009*v)*sin(a),size*(1.02-U)]
      }
      for(let i=0;i<3;i++){
        g.patch(9,1,(u,v)=>point(u,i,v),GREY,S.Kiln,.19,.22,.937,true)
        if(i>0)g.patch(9,1,(u,v)=>{
          let [x,y,z]=point(u,i,0)
          return [x,y-.02*v,z-.01*v]
        },dark,S.Kiln,.139,.031)
      }
      const y=bump(x)+.012
      g.rod([x,y,size*.933],[x,y,size*1.045],.054,.056,GREY,16,S.Kiln)
      g.rod([x,y,size*1.044],[x,y,size*1.046],.056,.00001,slate,16,S.Kiln)
      const first=g.count
      for(let k=0;k<=18;k++){
        let a=TAU*k/18
        g.v(x+.053*cos(a),y+.053*sin(a),size*1.049,0,0,1,0xd5d1c1,S.Drip,
          .5+.5*cos(a),.5-.5*sin(a))
        if(k>1)g.idx.push(first,first+k-1,first+k)
      }
   }
 })
 tileScreen(g,t*.838,high)
}
const models=new Map()
function detail(d){
  if(!models.has(d)){
    const near=g=>roofEdge(g,d,true),mid=g=>roofEdge(g,d,false)
    near.level=distance=>distance<24.2?near:mid
    const brick=g=>arch(g,d,true),far=g=>arch(g,d,false)
    brick.level=distance=>distance<13.7?brick:far
    models.set(d,{near,brick})
  }
  return models.get(d)
}
function base(g,depth){
  const W0=y=>Math.sqrt(Math.max(.0,O*O-(Y-y)*(Y-y)))
  const t=depth/2
  for(let f of sides){
    for(let s of sides){
      const low=-.1,high=.543
      for(let j=0;j<7;j++){
        const y1=mix(high,low,j/7),y2=mix(high,low,(j+1)/7)
        const edge=(y,k,z)=>[s*(k?W:W0(y)+.0007),y,f*z]
        const A=edge(y1,0,t+.05),B=edge(y2,0,t+.05),C=edge(y2,1,t+.05),D=edge(y1,1,t+.05)
        const k=g.count
        g.face(A,B,C,D,0x78746d,S.KilnBrick,2,1,.921,[0,0,f])
        for(let l=0;l<4;l++){
          let p=[A,B,C,D][l]
          g.uv[3*(k+l)]=(W-p[0]*s)/.336
          g.uv[3*(k+l)+1]=j+(l===1||l===2?1:0)
        }
        g.face(A,edge(y1,0,t-.049),edge(y2,0,t-.049),B,slate,S.Stone)
      }
      const X=W0(.567)+.004
      g.box(s*(W+X)/2,.532,t*f,W-X,.061,.135,0x858077,S.Stone,.95)
    }
  }
}
export function moonGate(g,h=3.02,red=false,cap=GREY,depth=.57,wave=false){
  const alto=wave||(!red&&cap===GREY&&h<3.164&&(g.x*.37+g.z*.41)%1>.649)
  const crown=x=>alto?h+bump(x)-.646:h+.032
  const d=depth/2
  const count=g.far?26:g.near?122:57
  const color=red?0xa83c2d:0xe1d9c3
  const edgeA=atan2(crown(W)-Y,W),edgeB=atan2(Y+.287,W)
  const angles=[...Array.from({length:count+1},(_,i)=>TAU*i/count),
   edgeA,PI-edgeA,PI+edgeB,TAU-edgeB]
    .sort((a,b)=>a-b).filter((v,i,p)=>i===0||v-p[i-1]>.00013)
  const outside=a=>{
    const x=cos(a),y=sin(a),t=min((x===0?1e3:W/abs(x)),y>.0001?9:(Y+.287)/max(.0001,-y))
    if(Y+t*y<=crown(t*x))return [t*x,Y+t*y]
    let l=O,r=t
    for(let k=0;k<17;k++){
      const m=(l+r)/2
      if(Y+m*y>crown(m*x))r=m
      else l=m
    }
    return [x*l,crown(x*l)]
  }
  const extremities=angles.map(outside)
  const part=detail(depth)
  for(let s of sides){
    const z=s*d
    for(let i=1;i<angles.length;i++){
      const a=angles[i-1],b=angles[i]
      let first=g.count
      const corners=[arc(a,O-.002,z),[...extremities[i-1],z],[...extremities[i],z],arc(b,O-.002,z)]
      for(let [x,y,z] of corners)g.v(x,y,z,0,0,s,color,S.Limewash,y-.543,crown(x)-y,
        abs(Math.hypot(x,y-Y)-O)<.008?.846:.981)
      if(s>0)g.quad(first,first+1,first+2,first+3)
      else g.quad(first+3,first+2,first+1,first)
    }
    if(alto)g.box((W-.038)*s,h-.393,0,.082,.674,depth+.093,slate,S.Kiln)
  }
  if(g.near)g.stamp(part.brick,0,0,0,0,201,1)
  else if(!g.far)arch(g,depth,false)
  else for(let i=0;i<24;i++){
    let a=TAU*i/24,b=TAU*(i+1)/24
    for(let s of sides)g.face(arc(a,R,s*d),arc(b,R,s*d),arc(b,O,s*d),arc(a,O,s*d),dark,S.Stone)
    g.face(arc(a,R,d),arc(b,R,d),arc(b,R,-d),arc(a,R,-d),dark,S.Stone)
  }
  if(!g.far)base(g,depth)
  if(alto){
    if(g.near)g.stamp(part.near,0,h,0,0,201,1)
    else if(!g.far)g.at(0,h,0,0,()=>roofEdge(g,depth,false))
    else for(let i=0;i<12;i++){
      let l=W*(i/6-1),r=W*((i+1)/6-1)
      g.box((l+r)*.5,h+bump((l+r)/2)-.221,0,r-l+.006,1.041,depth+.084,slate,S.Stone)
    }
  }else{
    g.box(0,h-.017,0,2*W+.072,.102,depth+.103,slate,S.Kiln)
    coping(g,2*W+.309,h+.193,depth+.12,cap,.311,.293)
  }
  g.box(0,.012,0,1.921,.101,depth+.221,0xd2cabe,S.Stone)
}
