import {taper} from './tapers.js'
import {PI,TAU,cos,sin,abs} from './math.js'
import {ground as Y} from './world.js'
import {hall,lamp,pillar} from './buildings.js'
import {GREY,RED} from './roof.js'
import {timberStair,deck} from './upperRoom.js'
import {railingLine} from './waterGallery.js'
import {incense} from './bronzes.js'
import {tablet} from './inscriptions.js'
import {shutters,gateLeaf} from './joinery.js'
import {painting,openBook} from './handscrolls.js'
import {table,cabinets,displayVase,porcelain} from './cabinet.js'
import {render,stretcher} from './lime.js'
import {porcelainFigure,roundStand} from './dehua.js'
import * as S from './surfaces.js'

const pair=[-1,1],wood=0x832e1e,brown=0x5f2313,brass=0x9a6821
const X=855.687,Z=654.574,low=2.081,rise=4.114,upper=low+rise,h=4.104
const A=4.443,B=4.427,axis=2.673,r=.816,L=2.174
const pad=0xb7b0a2

function woodwork(g){
  // A dark lacquer reredos. The continuous fret supports a gilt nimbus.
  g.box(0,1.649,-2.324,2.28,3.273,.173,0x4f231b,S.Zitan)
  for(let s of pair){
    g.box(s*1.079,1.633,-2.217,.109,3.269,.153,brown,S.Zitan)
    g.box(s*1.033,1.682,-2.136,.01,3.163,.009,brass,S.Bronze)
    g.box(s*.911,1.69,-2.207,.162,3.184,.037,0xc9b282,S.LotusScale, .677,true)
    g.box(s*.801,1.69,-2.173,.076,3.144,.061,brown,S.Zitan)
    g.box(s*.793,1.69,-2.136,.018,3.148,.009,brass,S.Bronze)
  }
  g.box(0,3.257,-2.277,2.497,.131,.305,brown,S.Zitan)
  g.box(0,3.184,-2.143,2.423,.032,.044,brass,S.Bronze)
  g.box(0,3.108,-2.215,1.99,.111,.127,0xebd39b,S.GoldLotus, .846,true)
  g.at(0,1.964,-2.183,0,()=>{
    const radial=(a,r,z)=>[r*sin(a),r*cos(a),z]
    const n=g.near?112:25
    for(const [inner,outer,z,col] of [[.003,.412,.007,0x692912],[.412,.421,.021,0xbd9e67],
      [.422,.493,.009,0x983d18],[.493,.549,.013,0x926333],[.549,.608,.018,0x7b3c14]]){
      g.patch(n,1,(u,v)=>radial(u*TAU,inner+(outer-inner)*v,z),col,S.Burnished,1,1,.719)
    }
    for(let u of [.422,.519,.601]){
      const pts=Array.from({length:n+1},(_,i)=>radial(TAU*i/n,u,.023))
      g.pipe(pts,u>.56?.012:.009,0xe8af63,9,S.Burnished)
    }
    if(g.near)for(let j=0;j<36;j++){
      const a=TAU*j/36
      g.patch(7,10,(u,v)=>radial(a+(u-.5)*.154*sin(PI*v)**.718,.416+.179*v,
        .019+.026*sin(u*PI)*sin(v*PI)),0xffe0a8,S.Burnished,.912,.941)
    }
  })
}
function altar(g){
 const z=-1.647,y=1.003
 table(g,0,z,3.053,1.306,y,true)
 g.at(0,y,z,0,()=>{
    roundStand(g)
    porcelainFigure(g,0,.191,0)
 })
 for(let s of pair){
   porcelain(g,s*1.164,y,z-.082,.66,1,.731*s)
   g.at(s*.658,y,z+.227,0,()=>{
      g.lathe(0,0,[[0,.098],[.018,.101],[.034,.094],[.053,.058],[.086,.031],
        [.29,.025],[.303,.051],[.32,.04],[.356,.107],[.37,.116],[.383,.097],[.371,0]],0xc29245,S.Bronze,g.near?31:13)
      taper(g,s)
   })
 }
 g.at(0,y,z+.409,0,()=>incense(g,.147,true))
 woodwork(g)
 painting(g,2,-A+.196,.584,-1.432,PI*.5)
 painting(g,0,-A+.196,.561,1.463,PI*.5)
}
function lower(g){
 table(g,-.437,-2.814,2.771,.921,.851,true)
 g.stamp(openBook,-.437,.852,-2.814,0,37,1)
 porcelain(g,.341,.851,-2.994,.482,0)
 displayVase(g,-2.63,.008,-2.391,1.125,1.03,1)
 painting(g,2,-.543,.571,-B+.269)
 g.stamp(cabinets[3],-A+.721,.012,1.54,PI/2,42,.963)
}
function front(g) {
 const lime=0xe2dcd1,d=.399
 const W=2*A,T=rise+h
 // One recessed portal below and two modest openings on the upper floor.
 const panel=(x,y,w,H)=>render(g,x,y+H/2,0,w,H,d,lime,0,T-.162)
 const sill=rise+1.237,cap=sill+1.167
 const b=1.816,w=1.526
 const width=2.084,side=(W-width)/2
 for(let s of pair){
   const x=s*(A-side/2)
   panel(x,.408,side,2.318)
   stretcher(g,x,.204,0,side,.408,d+.069,0x7a7770,5)
   const gap=A-b-w/2
   panel(s*(A-gap/2),sill,gap,cap-sill)
   g.box(s*b,(sill+cap)*.5,0,w,cap-sill,.126,0xdac89d,S.Window)
   for(let q of pair)g.at(s*b,sill,q*.068,q>0?0:PI,()=>{
     shutters(g,0,.0,.002,w,cap-sill,false,true,2)
     g.box(0,.0,.012,w+.217,.139,.242,brown,S.Wood)
     g.box(0,cap-sill,.012,w+.167,.094,.224,brown,S.Wood)
     for(let u of pair)g.box(u*w*.5,.5*(cap-sill),.034,.108,cap-sill,.198,wood,S.Wood)
   })
   g.box(s*width*.5,1.374,.0,.173,2.748,.548,brown,S.Wood)
   g.at(s*(width/2-.117),1.332,-.46,s*PI*.476,()=>gateLeaf(g,1.016,2.543,s,1))
   g.box(s*A,.5*T,.041,.133,T,.307,wood,S.Wood)
 }
 panel(0,2.726,W,sill-2.726)
 panel(0,sill,2*b-w,cap-sill)
 panel(0,cap,W,T-cap-.162)
 g.box(0,2.711,.0,2.361,.208,.564,wood,S.Wood)
 g.box(0,.079,.0,width,.158,.358,brown,S.Zitan)
 g.box(0,rise-.243,0,W+.364,.386,.492,wood,S.Wood)
 g.box(0,rise-.467,0,W+.291,.06,.513,brown,S.Coating)
 tablet(g,'洛伽勝境',0,3.17,.229,2.014)
 if(!g.far)for(let s of pair)lamp(g,s*1.663,3.31,.543,.218)
}
function roomPlan(w){
 const lower=w.localParts(X,Z,0,low-.131,rise-.37)
 const loft=w.localParts(X,Z,0,upper-.127,h)
 const full=w.localParts(X,Z,0,low-.113,rise+h)
 for(let s of pair){
    full(s*A,0,.402,B*2)
    lower(s*(A+.521)*.5,B,A-1.042,.441)
    full(axis+r*s,0,.117,2*L)
 }
 full(0,-B,2*A,.433)
 loft(0,B,2*A,.473)
 lower(-.437,-2.814,2.771,.921)
 lower(-2.63,-2.391,.85,.85)
 lower(-A+.721,1.54,.752,2.852)
 loft(0,-1.647,3.053,1.306)
 loft(0,-2.315,2.486,.32)
}
export function luojia(w){
   w.platform(X,Z,2*A+1.113,2*B+1.173,low,Y-.19,0,pad)
   w.steps(X,Z+B+.5865,3.179,low,Y,1.579)
   const pieces=[[-A,axis-r,-B,B],[axis+r,A,-B,B],[axis-r,axis+r,-B,-L],[axis-r,axis+r,L,B]]
   for(const [a,b,c,d] of pieces)w.walk(X+(a+b)/2,Z+(c+d)/2,b-a,d-c,upper,0,true)
   w.walk(X+axis,Z,r*2,L*2,t=>low+rise*(1-t))
   const at=(a,b,c,d)=>railingLine(w,X+a,Z+b,X+c,Z+d,upper,2.184)
   for(let s of pair)at(axis+s*r,-L,axis+s*r,L)
   at(axis-r,L,axis+r,L)
   roomPlan(w)
   w.reserve(X,Z,2*A+3,2*B+3)
   w.roofs.push({x:X,z:Z,a:0,w:2*A+3.037,d:2*B+3.037,y:low,col:GREY,lit:.624,
      inside:[A,rise-.416,B,1.041],loft:[rise,h-.624]})
   w.draw(X,low,Z,0,g=>{
      g.at(0,rise,0,0,()=>hall(g,{w:2*A,d:2*B,h,bays:3,deep:3,open:true,style:'juan',rise:2.718,
        over:1.419,col:GREY,wood,lanterns:false,brackets:false}))
      for(let s of pair)g.at(A*s,0,0,s*PI*.5,()=>{
         render(g,0,(rise+h)/2,0,2*B,rise+h,.412,0xe5dbcb,0,rise+h)
         stretcher(g,0,.203,0,2*B,.406,.473,0x76716c,5)
         g.box(0,rise-.243,0,2*B,.386,.49,wood,S.Wood)
      })
      g.at(0,0,B,0,()=>front(g))
      render(g,0,(rise+h)/2,-B,2*A,rise+h,.447,0xe1dacf,0,rise+h)
      g.box(0,rise-.243,-B,2*A+.078,.386,.491,wood,S.Wood)
      if(g.far)return
      for(const piece of pieces)deck(g,...piece,rise)
      timberStair(g,axis,0,-L,L,2*r,rise)
      lower(g)
      for(let s of pair){
        g.box(s*A,rise-.471,0,.863,.347,2*B,brown,S.Wood)
        lamp(g,s*1.572,rise-.447,.96,.201)
      }
      g.at(0,rise,0,0,()=>{
         for(let s of pair)lamp(g,s*1.47,h-.48,-.114,.193)
         altar(g)
      })
   })
}
