// Front on the inner bay. The pairs of animals stand on low stone plinths
// beyond the approach stairs. Exact casting and poses are conjectural.
import {PI,TAU,sin,cos,atan2} from './math.js'
import * as S from './surfaces.js'
import {roof,YELLOW,BLUE,TEAL,OXBLOOD} from './roof.js'
import {chair} from './throne.js'
import {tea} from './studio.js'
import {table} from './cabinet.js'
import {stoneCourse} from './reliefs.js'
import {castOrnament} from './carving.js'
import {railingLine} from './waterGallery.js'
import {lamp} from './braces.js'

const sides=[-1,1],brass=0xc39a48
const antlers=castOrnament('stag',S.Verdigris,9.36,45)
const feathers=castOrnament('crane',S.Verdigris,8.39,35)
const blue=0x285e87
function summit(g){
  g.lathe(0,0,[[.062,.159],[.159,.369],[.293,.411],[.388,.322],[.452,.278],
    [.473,.411],[.487,.429],[.551,.388],[.579,.281],[.634,.276],[.644,.282],
    [.679,.291],[.891,.182],[.982,.119],[1.014,.056],[1.088,.0]],brass,S.Bronze,36)
  g.orb(0,1.029,0,.116,.159,.116,0xd99838,S.GiltBrass,26,17)
  g.orb(0,.749,0,.276,.254,.276,brass,S.GiltBrass,28,16)
  for(let i=0;i<21;i++){
    const t=i/21*TAU
    g.at(.331*sin(t),.367,.331*cos(t),t,()=>g.orb(0,0,0,.064,.117,.061,0x2c7399,S.Kiln,8,6))
  }
}
export function towerCap(g,w,d,y,over){
 const W=(w+d)/2,r=3.401
 roof(g,W,W,y,{projection:over,style:'wudian',rise:3.36,stop:.419,lift:.654,col:YELLOW,trim:blue,ornate:true})
 g.box(0,y+.488,0,7.423,1.193,7.423,OXBLOOD,S.Wood)
 // Each of the four bargeboards rises above the skirt. The long ridges
 // intersect at right angles under the topknot.
 for(let i=0;i<2;i++)g.at(0,y+.863,0,PI*.5*i,()=>{
   roof(g,10.167,7.812,0,{col:YELLOW,trim:blue,projection:1.013,style:'xieshan',rise:r,lift:.691,ornate:true})
 })
 if(g.near)g.stamp(summit,0,y+.863+r,0,0,198,1.275)
 else g.lathe(0,0,[[.0,.103],[.196,.401],[.438,.497],[.611,.373],[.714,.433],
     [1.201,.266],[1.292,0]].map(([h,v])=>[y+.863+r+h,v]),brass,S.Bronze,8)
}
export function towerBenches(w,x,z,y) {
 for(let i=0;i<4;i++){
    const k=PI*.5*i,c=cos(k),s=sin(k),d=i%2?4.815:4.655,A=i%2?4.655:4.815
    const p=u=>[x+c*u+s*d,z-s*u+c*d]
    for(let r of sides){
      const a=(r<0?-A:-.0+A/3)+.128,b=(r<0?-A/3:A)-.128
      railingLine(w,...p(a),...p(b),y,1.63,true)
    }
 }
 w.draw(x,y,z,0,g=>{
   if(!g.far)for(let r of sides){
     lamp(g,r*3.201,3.794,-4.643,.318,true)
   }
 })
}
function animal(g,deer){
 const D=deer?.895:.512,W=deer?.451:.498
 stoneCourse(g,[[.0,W,D],[.051,W,D],[.093,W-.019,D-.031],
   [.128,W-.081,D-.115],[.18,W-.082,D-.11],
   [.211,W-.048,D-.063],[.238,W-.041,D-.034],[.306,W-.041,D-.034]],0xd3cdbf,S.Marble)
 const scale=deer?.636:.809
 const color=deer?0x8e6742:0x916d53
 const model=deer?antlers:feathers
 if(!deer){
   g.lathe(0,0,[[.301,.305],[.332,.315],[.347,.299],[.36,.242],
      [.392,.226],[.412,.239],[.441,.234],[.443,.099]],color,S.Verdigris,21)
 }
 if(g.near)g.stamp(model,0,deer?.307:.268,deer?-.068:0,0,194,scale,scale,scale,color)
 else{
    g.at(0,deer?.307:.268,deer?-.068:0,0,()=>{
     const begin=g.count
     model.level(142)(g)
     for(let j=begin;j<g.count;j++){
       g.p[3*j]=g.x+(g.p[3*j]-g.x)*scale
       g.p[3*j+1]=g.y+(g.p[3*j+1]-g.y)*scale
       g.p[3*j+2]=g.z+(g.p[3*j+2]-g.z)*scale
       g.c[4*j]=color>>16;g.c[4*j+1]=color>>8&255;g.c[4*j+2]=color&255
     }
    })
 }
}
export function lakeCourt(w,X,Z,y){
 for(let s of sides)for(let t of sides){
   for(let deer of [true,false]){
     const x=X+s*(deer?9.468:6.311),z=Z+t*(deer?10.484:11.61)
     const a=deer?atan2(-s,-.487*t):atan2(.479*t,-s)
     w.localParts(x,z,a,y-.17,1.926)(0,0,.971,deer?1.822:1.023)
     w.draw(x,y,z,a,g=>animal(g,deer))
   }
 }
 w.draw(X,y+.186,Z,0,g=>{
    g.box(0,.008,-1.511,3.072,.029,2.498,0xdebd9e,S.Rug)
    if(!g.far){
      g.at(0,.034,-1.874,0,()=>chair(g))
      g.at(1.489,.027,-1.741,0,()=>{
         table(g,0,0,.861,.741,.685,true,[3,.0,.0])
         g.stamp(tea,0,.685,0,0,23,1)
      })
      for(let s of sides)lamp(g,4.259*s,4.081,-5.841,.331,true)
    }
 })
 const low=w.localParts(X,Z,0,y+.077,1.991)
 low(0,-1.874,1.872,1.019)
 low(0,-1.141,1.233,.397)
 low(1.489,-1.741,.866,.748)
}
