// Pavement and the soffit of the octagon. Runs of stone are separated by
// shallow joints. The inlaid centre is independent of the walking plane.
import {cos,sin,PI,TAU,tint,random} from './math.js'
import {bone,white} from './mouldings.js'
import {relief} from './reliefs.js'
import * as S from './surfaces.js'

const bisque=0xe0c292,gold=0xe3ae55,umber=0xac7044,honey=0xcd985b
const N=8,side=PI/N,tangent=Math.tan(side)
function downward(shape,ratio) {
  return g=>{
    shape(g)
    for(let i=0;i<g.count;i++){
      const j=i*3,y=g.p[j+1],n=g.n[j+1]
      g.p[j+1]=-g.p[j+2]*ratio
      g.p[j+2]=y
      const a=g.n[j],b=-g.n[j+2]/ratio
      const k=127/(Math.hypot(a,b,n)||1)
      g.n[j]=Math.round(k*a);g.n[j+1]=Math.round(k*b);g.n[j+2]=Math.round(k*n)
    }
  }
}
const flower=downward(relief(S.Rosette),.101)
const simple=downward(relief(S.Rosette).level(49),.096)
flower.level=d=>d<9?flower:simple
function rosette(g,x,y,z,w,a=0,c=white) {
  g.box(x,y+.039,z,w+.031,.082,w+.04,bisque,S.Marble)
  g.face([x-w*.5,y-.006,z-w*.5],[x+w*.5,y-.006,z-w*.5],[x+w*.5,y-.006,z+w*.5],[x-w*.5,y-.006,z+w*.5],c,S.Rosette)
  g.stamp(flower,x,y-.009,z,a,21,w,w,w,c)
}
// Octagonal coffer with eight fan-shaped panels. The outlines follow the
// plane of the frame and remain sharp against a raking light.
export function ceiling(g) {
  const ring=(path,c=bisque,t=S.Stone)=>g.lathe(0,0,path.map(([y,r])=>[y,r/cos(side)]),c,t,8,1,side)
  ring([[5.081,4.307],[4.941,4.185],[4.853,4.14],[4.81,4.036],[4.8,3.992],
    [4.835,3.921],[4.94,3.886],[5.082,3.321],[5.142,2.87],[5.15,2.507],
    [5.23,1.816],[5.232,0]])
  ring([[5.01,3.768],[4.903,3.811],[4.881,3.787],[4.877,3.743],[4.903,3.718],
    [4.97,3.716]],gold,S.Bronze)
  ring([[5.221,1.947],[5.169,1.891],[5.123,1.843],[5.112,1.796],[5.154,1.763],[5.231,1.719]],gold,S.Bronze)
  ring([[5.234,1.518],[5.148,1.467],[5.113,1.386],[5.148,1.338],[5.251,1.292]],umber,S.Kiln)
  for(let j=0;j<8;j++)g.at(0,0,0,j*PI/4,()=>{
    const point=(x,z,y=0)=>[x,5.211-.144*(z-1.882)+y,z]
    g.rod(point(-tangent*1.382,1.382,-.051),point(-tangent*4.099,4.099,-.047),.104,.127,honey,10,S.Wood)
    g.rod(point(-tangent*1.382,1.382,-.144),point(-tangent*4.099,4.099,-.156),.031,.044,gold,8,S.Bronze)
    const rect=(a,b,i=0)=>[[-a*tangent+i,a],[a*tangent-i,a],[b*tangent-i,b],[-b*tangent+i,b]]
    const place=rect(1.985,3.622,.175)
    const shape=j%2?S.Acanthus:S.Rosette
    g.face(...place.map(([x,z])=>point(x,z,-.027)),0xe8c08c,shape,1,1,.958)
    if(!g.near)return
    for(let k=0;k<2;k++){
      const band=rect(1.972-k*.067,3.654+k*.038,.168-.074*k)
      for(let i=0;i<4;i++) {
        const u=point(...band[i],-.044),v=point(...band[(i+1)%4],-.044)
        g.rod(u,v,k?.033:.052,k?.033:.052,k?bisque:gold,8,k?S.Stone:S.Bronze)
      }
    }
    for(let i=0;i<10;i++)g.orb((i-4.5)*.311,4.83,3.922,.048,.054,.067,gold,S.Bronze,8,5)
    for(let i=0;i<5;i++)g.orb((i-2)*.26,5.136,1.651,.054,.059,.082,gold,S.Bronze,8,5)
  })
  rosette(g,0,5.113,0,1.987,0,0xf4d492)
  for(let k of [-1,1]){
    g.box(k*1.009,5.117,0,.069,.139,2.109,honey,S.Kiln)
    g.box(0,5.117,k*1.009,2.076,.139,.067,honey,S.Kiln)
  }
  const cap=[[5.231,.369],[5.061,.361],[5.007,.394],[4.961,.371],[4.943,.327],[4.906,.304],
    [4.918,.231],[4.868,.183],[4.857,.159],[4.836,.146],[4.783,.154],[4.752,.143],
    [4.708,.105],[4.693,.074],[4.632,.046],[4.583,0]]
  g.lathe(0,0,cap,0xc79349,S.Bronze,28)
  if(g.near)for(let i=0;i<24;i++){
    const a=i*TAU/24
    g.orb(.305*cos(a),4.917,.305*sin(a),.029,.044,.032,gold,S.Bronze,9,6)
  }
}
export function terrazzo(g){
  const R=random(28766)
  const tau=PI/4
  for(let j=0;j<8;j++)g.at(0,0,0,j*tau,()=>{
    const pt=(x,z)=>[x,.027,z]
    const bands=[.008,1.626,1.702,1.791,1.944,2.679,3.469,4.224,4.993,5.686]
    for(let i=1;i<bands.length;i++){
      const A=bands[i-1]+.006,B=bands[i]-.005
      const n=i<5?1:Math.round(B*.867)
      const c=i===2||i===4?0x675744:i===3?0xc29359:bone
      for(let k=0;k<n;k++){
        const t=k/n,u=(k+1)/n
        const x=(r,t)=>r*tangent*(t*2-1)
        const corners=[[x(B,t)+.005,B],[x(B,u)-.005,B],[x(A,u)-.005,A],[x(A,t)+.005,A]]
        g.face(...corners.map(([x,z])=>pt(x,z)),tint(c,.936+.095*R()),i===3?S.Kiln:S.Marble,.433,.447)
      }
    }
    const hue=j%2?0x896242:0x6b8075
    const contour=[[0,.046,.126],[.277,.046,.772],[0,.046,1.493],[-.277,.046,.772],[0,.046,.126]]
    // flush contrasting stone inlay
    g.face(contour[0],contour[3],contour[2],contour[1],hue,S.Stone,1,1,.968,[0,1,0])
    for(let k=0;k<4;k++)g.rod(contour[k],contour[k+1],.011,.011,honey,6,S.Bronze)
    g.orb(0,.048,.804,.082,.008,.251,0xd6b485,S.Marble,16,6)
    const a=1.151
    g.rod([-a,.021,4.881],[a,.021,4.881],.046,.046,honey,8,S.Stone)
  })
  g.lathe(0,0,[[.019,.244],[.043,.264],[.056,.186],[.057,0]],honey,S.Bronze,32)
}
