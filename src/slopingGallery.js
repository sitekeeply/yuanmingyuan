import {cos,sin,mix,round,unit,PI} from './math.js'
import {gallery} from './buildings.js'
import {GREY} from './roof.js'
import {rail} from './masonry.js'
import * as S from './surfaces.js'

// Change the elevation of the gallery along its local longitudinal
// axis. The posts remain plumb, and tile ends have the new tangent.
export function rake(g,k,fun,axis=g.rot){
 const base=g.p.length, count=g.attachments.length
 const slopeX=k*cos(axis),slopeZ=-k*sin(axis), lamps=g.lights.length
 const lift=(x,z)=>slopeX*(x-g.x)+slopeZ*(z-g.z)
 fun()
 for(let j=base;j<g.p.length;j+=3){
  g.p[j+1]+=lift(g.p[j],g.p[j+2])
  const ny=g.n[j+1]
  if(ny!==0){
   const n=unit(g.n[j]-slopeX*ny,ny,g.n[j+2]-slopeZ*ny)
   for(let m=0;m<3;m++)g.n[j+m]=round(n[m]*127)
  }
 }
 for(let j=count;j<g.attachments.length;j++){
   const a=g.attachments[j]
   a.y+=lift(a.x,a.z)
   if(a.repeat){
     // A hanging lantern keeps its vertical axis and level hoop.
     if(a.build.plumb)continue
     a.slope=(a.slope||0)+slopeX*cos(a.a)-slopeZ*sin(a.a)
     a.transverse=slopeX*sin(a.a)+slopeZ*cos(a.a)
   }else{
     const build=a.build
     a.build=m=>rake(m,k,()=>build(m),axis)
   }
 }
 for(let j=lamps;j<g.lights.length;j+=4)g.lights[j+1]+=lift(g.lights[j],g.lights[j+2])
}

// The exposed sides under the incline have dark brick infill above
// a stone foot. Keep the same rise for decks, handrails and tilework.
export function descending(w,x,z,dir,L,d,top,base,h=3.168){
 const X=x+dir*L*.5,mid=(top+base)*.5,rate=dir*(base-top)/L
 const n=round(L/3.32),a=dir*PI/2
 w.walk(X,z,d+.4,L,t=>mix(top,base,t),a)
 const part=w.localParts(X,z,0,base-.111,h+(top-base))
 for(let s of [-1,1]){
  part(0,s*d*.5,L,.156)
  for(let j=0;j<=n;j++)part(L*(j/n-.5),s*d*.5,.227,.227,0,true)
 }
 w.roofs.push({x:X,z,a:0,w:L,d:d+1.24,y:base,col:GREY})
 w.draw(X,mid,z,0,g=>{
   rake(g,rate,()=>gallery(g,L,{w:d,h,railings:false}))
   const u=L/2,B=d*.5
   for(let s of [-1,1]){
     const A=base-mid-.253,D=s*(B+.138)
     g.face([-u,A,D],[u,A,D],[u,rate*u-.102,D],[-u,-rate*u-.102,D],0x887f72,S.Blocks,L*.4,.56,.852,[0,0,s])
     rail(g,-u,s*B,u,s*B,-u*rate,u*rate,false,L/n)
   }
 })
}

// Qing brick ramps (jiangcha), with alternating recessed joints
// and slightly projecting treads, cut between two stone curbs.
export function brickRamp(w,x,z,width,length,top,base,a=0){
 const b=width*.5,left=-b+.224,right=b-.224
 w.walk(x+sin(a)*length/2,z+cos(a)*length/2,width,length,t=>mix(top,base,t),a)
 w.draw(x,base,z,a,g=>{
   const H=top-base
   const cap=(u,v,c,dy=0)=>{
    g.face([u,dy-.04,length],[v,dy-.04,length],[v,H+dy,0],[u,H+dy,0],c,S.Stone,1,1)
    for(const X of [u,v])g.face([X,-.152,0],[X,-.152,length],[X,dy-.04,length],[X,H+dy,0],c,S.Stone,1.6,.48,.873,[X===u?-1:1,0,0])
   }
   cap(-b,left,0xbcb6a8,.062)
   cap(right,b,0xbcb6a8,.062)
   cap(left,right,0x655e54,-.019)
   if(g.far)return
   const count=g.near?round(length/.152):round(length/.359)
   const size=length/count
   const line=(j,dt)=>[size*(j+dt),H*(1-(j+dt)/count)]
   for(let j=0;j<count;j++){
    const [f,y]=line(j,0),[e,Y]=line(j,.754),[q,t]=line(j,1)
    const c=j%5===1?0x969188:0x8d8983
    const piece=(u,v)=>{
     g.face([u,Y+.022,e],[v,Y+.022,e],[v,y+.005,f],[u,y+.005,f],c,S.SlateTile,(v-u)*.891,.26)
     g.face([u,t+.005,q],[v,t+.005,q],[v,Y+.022,e],[u,Y+.022,e],0x827c73,S.Stone,(v-u)*.891,.044)
    }
    if(!g.near){piece(left,right);continue}
    for(let u=left;u<right-.014;){
     const v=Math.min(right,u+(u===left&&j%2?.463:.927))
     piece(u+.002,v-.002)
     u=v
    }
   }
 })
}
