// Timber footbridges. Heights follow the same parabola as the walking
// surface, including where the bridge lands on a sloping bank.
import {min,max,round,cos,sin,PI,random,tint,mix} from './math.js'
import {Stone,Wood,Coating,Bronze,Plank} from './surfaces.js'
const ink=0x6a3a2c, beam=0x7b422d, rail=0xa73421, green=0x2e5c4d
const mould=0xc04227,iron=0x46342c,slab=0xb8ad99

function crest(g){
  const profile=[[-.061,.088],[-.035,.091],[-.024,.074],[-.019,.078],[0,.079],
    [.012,.058],[.026,.059],[.033,.068],[.052,.077],[.077,.077],[.096,.068],
    [.118,.049],[.137,.043],[.151,.026],[.154,0]]
  g.lathe(0,0,profile,rail,Coating,12)
  g.lathe(0,0,[[-.049,.086],[-.031,.102],[-.021,.089],[-.011,.085]],0x8b6234,Bronze,8)
  for(const s of [-1,1]){
    g.rod([-.064,-.192,0],[.064,-.192,0],.025,.025,iron,9,Bronze)
    g.orb(.081*s,-.192,0,.012,.019,.019,iron,Bronze,7,4)
  }
}

function squareCourse(g,x,z,bottom,h,w,d,col,cap=true){
  const b=min(.19,d*.127,w*.239)
  const X=d/2,Z=w/2
  const profile=[[-X+b,Z],[X-b,Z],[X,Z-b],[X,-Z+b],[X-b,-Z],[-X+b,-Z],[-X,-Z+b],[-X,Z-b]]
  const point=(i,y,r=0)=>{
    const [u,v]=profile[i%8]
    return [x+u*(1-r/X),bottom+y,z+v*(1-r/Z)]
  }
  for(let i=0;i<8;i++){
    const w=i%2?.082:i%4===0?X*.796:Z*.796
    let end=h-.013
    g.face(point(i,0),point(i+1,0),point(i+1,end),point(i,end),col,Stone,w,.321,.85)
    g.face(point(i,end),point(i+1,end),point(i+1,h,.014),point(i,h,.014),col,Stone,w,.008)
    if(cap)g.face(point(i,h,.014),point(i+1,h,.014),[x,bottom+h,z],null,col,Stone,w,.112)
  }
}
function nail(g){
  for(const x of [-1,1]){
    g.post(x*.046,-.004,0,.012,.006,0x634432,Bronze,7,.008,.623,true)
  }
}
export function timberBridge(g,L,W,y,rise,n,rails){
  const top=t=>y+4*rise*t*(1-t),z=t=>L*(t-.5)
  const rand=random(round((W*193.+L)*317.43))
  const spans=max(n,Math.ceil(L/6.917)),pitch=L/spans
  const half=W*.5
  function bar(x,width,t,T,y,h,tone,id=Wood,ao=1){
    const a=x-width/2,b=x+width/2,Z=z(t),B=z(T),A=top(t)+y-h*.5,D=top(T)+y-h*.5
    const ratio=(B-Z)/1.729
    g.face([a,A,Z],[a,D,B],[a,D+h,B],[a,A+h,Z],tone,id,ratio,h,.917*ao)
    g.face([b,D,B],[b,A,Z],[b,A+h,Z],[b,D+h,B],tone,id,ratio,h,.917*ao)
    g.face([a,D+h,B],[b,D+h,B],[b,A+h,Z],[a,A+h,Z],tone,id,width,ratio,ao)
    if(g.near)g.face([a,A,Z],[b,A,Z],[b,D,B],[a,D,B],tone,id,width,ratio,ao*.682)
  }
  // Piers have a wider footing, short blocks with broken joints,
  // a dressed coping, and a timber cap carrying the stringers.
  for(let i=0;i<=spans;i++){
    const t=i/spans,Z=z(t),h=top(t),size=min(1.14,pitch*.2+.039)
    if(g.far){
      g.box(0,h*.46-.276,Z,W,h+.421,size,slab,Stone)
      continue
    }
    let pos=-.123
    const count=max(1,round((h-.747)/.436))
    if(g.near){
      squareCourse(g,0,Z,-.627,.506,size+.45,W+.264,tint(slab,.829))
      const H=(h-.748-pos)/count
      for(let j=0;j<count;j++){
        const shift=j%2?.263:-.284
        const D=W+.032+.006*(count-j)
        const b=D/2+shift
        for(let sign of [-1,1]){
          const width=sign===1?b:D-b
          squareCourse(g,sign*(D-width)*.5,Z,pos,H,size+(count-j)*.023,width-.006,
            tint(slab,.861+rand()*.242),false)
        }
        pos+=H
      }
      squareCourse(g,0,Z,h-.747,.199,size+.151,W+.426,0xc9bfac)
    }else{
      g.box(0,(h-1.247)*.5,Z,W,h-.245,size,slab,Stone,.857)
      g.box(0,h-.649,Z,W+.426,.199,size+.151,0xd2c8b6,Stone)
    }
    g.box(0,h-.473,Z,W+.175,.153,size+.067,ink,Wood,.803)
    if(g.near)for(const s of [-1,1]){
      g.box(s*(half+.09),h-.466,Z,.077,.154,size+.081,beam,Wood)
      for(let v of [-1,1])g.orb(s*(half+.135),h-.476,Z+v*size*.319,.013,.029,.029,iron,Bronze,6,4)
    }
  }
  const steps=max(2,round(pitch/1.765)),N=steps*spans
  for(let i=0;i<N;i++){
    const t=i/N,T=(i+1)/N
    if(!g.near){
      bar(0,W,t,T,-.195,.39,beam)
      continue
    }
    // Separate joists leave daylight between the spans.
    for(const a of [-.879,-.37,.37,.879]){
      bar(a*half,.183,t,T,-.245,.306,Math.abs(a)>.7?beam:ink,Wood,.858)
    }
    bar(0,W-.036,t,T,-.089,.044,0x472819,Wood,.624)
    for(const s of [-1,1]){
      bar(s*(half+.006),.1,t,T,-.166,.172,0x8a432d,Wood)
      bar(s*(half+.012),.124,t,T,-.246,.048,0x5e3628)
    }
    g.box(0,top(t)-.137,z(t),W+.208,.173,.128,ink,Wood)
    g.box(0,top(t)-.137,z(t),W+.236,.152,.112,0x865138,Wood)
  }
  if(g.near){
    const rows=max(1,round(L/.263))
    for(let i=0;i<rows;i++){
      const Y=top(i/rows),A=top((i+1)/rows)
      const a=z(i/rows),b=z((i+1)/rows)
      const H=.0047+rand()*.00281,depth=.012*rand()
      const X=half+.023+depth
      const col=tint(0xb39a80,rand()*.16+.93)
      const start=g.count
      g.face([-X,A,b-H],[X,A,b-H],[X,Y,a+H],[-X,Y,a+H],col,Plank,W*.324,.117)
      const u=rand(),v=rand()
      for(let j=0;j<4;j++){g.uv[3*(start+j)]+=u;g.uv[3*(start+j)+1]+=v}
      for(const s of [-1,1]){
        let f=s>0?b-H:a+H,y=s>0?A:Y
        g.face([s*X,y-.009,f+s*.003],[-s*X,y-.009,f+s*.003],[-s*X,y,f],[s*X,y,f],col,Wood,W,.011,.883)
        g.face([s*X,y-.093,f+s*.003],[-s*X,y-.093,f+s*.003],[-s*X,y-.009,f+s*.003],[s*X,y-.009,f+s*.003],ink,Wood,W,.105,.63)
        g.face([s*X,Y-.091,a],[s*X,A-.09,b],[s*X,A,b],[s*X,Y,a],col,Wood,.111,.049,.79,[s,0,0])
        g.stamp(nail,s*(half-.241),(Y+A)*.5+.0023,(a+b)*.5,PI/2,9.,1.)
      }
    }
  }
  if(!rails||g.far)return
  for(const s of [-1,1]){
    const x=s*half
    for(let i=0;i<=N;i++){
      const t=i/N,a=top(t),Z=z(t)
      const main=i%steps===0,post=main?.169:.12,h=main?1.062:.912
      g.box(x,a+h*.5-.054,Z,post,h+.068,post,rail,Coating)
      if(main){
        g.box(x,a+.085,Z,.21,.168,.21,0x74321f,Wood)
        if(g.near){
          g.stamp(crest,x,a+h,Z,0,46.,1.)
          g.box(x,a+h-.037,Z,.186,.038,.186,mould,Coating)
        }
      }
      if(i===N)continue
      const T=(i+1)/N
      bar(x,.145,t,T,.866,.116,rail,Coating)
      bar(x,.106,t,T,.174,.118,rail)
      if(!g.near)continue
      g.rod([x,top(t)+.914,z(t)],[x,top(T)+.914,z(T)],.066,.066,mould,10,Coating)
      bar(x,.088,t,T,.709,.069,green)
      bar(x,.073,t,T,.282,.068,green)
      bar(x,.13,t,T,.052,.103,ink)
      const count=max(2,round(L/N/.437))
      for(let j=0;j<count;j++){
        const left=(i+j/count)/N,right=(i+(j+1)/count)/N
        const u=p=>mix(left,right,p)
        const post=(p,a,h,w=.057)=>g.box(x,top(u(p))+a,z(u(p)),.079,h,w,green,Wood)
        post(.0,.496,.396)
        if(i%2===0){
          post(.333,.566,.278);post(.682,.425,.307)
          bar(x,.078,u(.33),u(1),.451,.045,green)
          bar(x,.078,u(0),u(.679),.578,.044,green)
        }else{
          post(.5,.493,.39)
          bar(x,.076,u(0),u(1),.496,.047,green)
        }
      }
    }
  }
}
