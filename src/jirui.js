// The projecting bays of the east and west water terraces at Fanghu.
// The body follows one continuous, mitred ashlar profile all the way
// round the corners. Distinct drains turn out along the diagonals.
import { PI, atan2, cos, sin, rotate, round, tint } from './math.js'
import { rail } from './masonry.js'
import { dragonDrain } from './stonework.js'
import * as S from './surfaces.js'

const B=6.462
const fingers=[[5.313,7.28],[3.799,8.248],[2.107,9.281]]
const half=[ [B,B], ...fingers.flatMap(([u,v],i)=>[[u,i?fingers[i-1][1]:B],[u,v]]) ]
const run=[...half.map(([u,v])=>[-u,v]),...half.slice(1).reverse()]
const vector=(v,w)=>Math.sign(v-w)
const rim=[]
for(let i=0;i<4;i++){
 const a=i*PI*.5
 for(let [x,z] of run)rim.push(rotate(x,z,a))
}
const list=rim.map(([x,z],i)=>{
 const [a,b]=rim[(i+rim.length-1)%rim.length]
 const [j,k]=rim[(i+1)%rim.length]
 const dx=vector(b,k),dz=vector(j,a)
 const outer=(x-a)*(k-z)-(z-b)*(j-x)<0
 return {x,z,dx,dz,outer,angle:atan2(dx,dz),
    offset:L=>[x+dx*L,z+dz*L]}
})
const chalk=0xcfc8ba
function skirting(g,y){
 const courses=g.far?[[-y-1,.0,.79],[0,.0,.955]]:
  [[-y-1,.092,.778],[-y+.062,.092,.827,1],[-y+.137,.043,.829],
   [-y+.147,0,.806],[-1.052,0,.999,3],[-1.009,.077,.98],
   [-.95,.077,.926],[-.922,.059,.79],[-.891,.064,1],
   [-.85,.038,.916],[-.386,.038,.983,1],[-.362,.071,.781],
   [-.335,.087,.948],[-.286,.087,.982],[-.27,.134,.817],
   [-.245,.146,1],[.001,.146,1,1],[.019,.126,.989]]
 for(let i=0;i<list.length;i++){
   const A=list[i],B=list[(i+1)%list.length]
   const [x,z]=A.offset(-.188),[u,v]=B.offset(-.188)
   const len=Math.hypot(x-u,z-v)
   const open=A.z<-9.2&&B.z<-9.2
   if(!open)rail(g,x,z,u,v,.019,.019,true,2.29,1.041)
   if(A.outer)dragonDrain(g,A.x,-.558,A.z,A.angle,true)
   if(len>2.9&&!open)dragonDrain(g,(A.x+B.x)/2,-.561,(A.z+B.z)/2,
      atan2(A.z-B.z,B.x-A.x))
   for(let l=1;l<courses.length;l++){
     const [h0,t0]=courses[l-1],[h1,t1,f,rows]=courses[l]
     const point=(a,h,t)=>[a.x+a.dx*t,h,a.z+a.dz*t]
     const base=g.count
     g.face(point(A,h0,t0),point(B,h0,t0),point(B,h1,t1),point(A,h1,t1),
       tint(chalk,f),rows?S.Blocks:S.Stone,.483*len,(h1-h0)*.483,.958)
     if(rows){
       const n=Math.max(1,round(len/1.638))
       for(let k=0;k<4;k++){
         g.uv[3*(base+k)]=(k===1||k===2?n:0)+i*17
         g.uv[3*(base+k)+1]=(rows===1?-64:-2)-(k<2?rows:0)
       }
     }
   }
   const p=g.count
   for(let [X,Z] of [A.offset(.126),B.offset(.126),[0,0]]){
     g.v(X,.019,Z,0,1,0,0xc6c2b7,S.Floor,X/4.51,Z/4.51)
   }
   g.idx.push(p,p+1,p+2)
 }
}
export function waterTerrace(w,X,Z,h){
 w.walk(X,Z,2*B,2*B,h)
 for(let [u,v] of fingers){
   w.walk(X,Z,2*u,2*v,h)
   w.walk(X,Z,2*v,2*u,h)
 }
 w.draw(X,h,Z,0,g=>skirting(g,h))
 const part=w.localParts(X,Z,0,h-.048,1.084)
 for(let i=0;i<list.length;i++){
   const A=list[i],Q=list[(i+1)%list.length]
   if(A.z<-9.2&&Q.z<-9.2)continue
   const [x,z]=A.offset(-.188),[u,v]=Q.offset(-.188)
   part((x+u)/2,(z+v)/2,Math.abs(x-u)+.213,Math.abs(z-v)+.213)
 }
}
