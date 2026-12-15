// A two-storey timber hall with a well in the upper floor, a straight
// staircase and a gallery. Dimensions are to the centres of the posts.
import {PI,abs,min,round,rotate} from './math.js'
import {ground as Y} from './world.js'
import {hall,hallFrame,lamp,pillar} from './buildings.js'
import {roof,RED,OXBLOOD,GREY} from './roof.js'
import {shutters} from './joinery.js'
import {support} from './braces.js'
import {table,displayVase,books,cabinets} from './cabinet.js'
import {openBook,painting} from './handscrolls.js'
import {tea,screen as fold} from './studio.js'
import {railingLine} from './waterGallery.js'
import * as S from './surfaces.js'

const sides=[-1,1],umber=0x693420,green=0x236253,ochre=0x995639
function screen(g,width,h,dado=0xb8ae9d){
 const top=h-.91,low=.795,H=top-low
 g.box(0,low*.5,0,width,low,.219,dado,S.Stucco)
 g.box(0,.111,0,width,.187,.247,0x6e6b62,S.Brick)
 g.box(0,low,0,width,.147,.29,OXBLOOD,S.Wood)
 g.box(0,h-.474,0,width,.907,.204,OXBLOOD,S.Wood)
 for(let q of sides)g.at(0,0,q*.039,q<0?PI:0,()=>{
  g.panel(0,low+H*.5,0,width,H,0xebdfca,S.Window,1,1,.861)
  if(!g.far){
   g.box(0,top-.038,.011,width,.147,.198,RED,S.Coating)
   shutters(g,0,low,.002,width,H,false,true,4)
  }
 })
}
export function timberStair(g,x,y,top,bottom,W,rise,steps=23){
 const L=bottom-top,depth=L/steps,step=rise/steps
 if(g.far)return
 const left=x-W/2,right=x+W/2
 for(let i=0;i<steps;i++){
   const h=y+(i+1)*step,z=bottom-(i+.5)*depth
   g.box(x,h-.026,z,W+.027,.056,depth+.046,ochre,S.Plank)
   g.box(x,h-.5*step,z+.5*depth-.025,W-.036,step,.057,umber,S.Wood)
   if(g.near){
    g.box(x,h-.013,z+.5*depth+.019,W+.016,.019,.017,0x9b6839,S.Bronze)
    g.box(x,h-.037,z+.5*depth+.022,W+.012,.028,.008,0x884126,S.Wood)
   }
 }
 for(let u of [left,right]){
  g.rod([u,y-.077,bottom],[u,y+rise-.077,top],.106,.106,umber,8,S.Wood)
  g.rod([u,y+.882,bottom+.057],[u,y+rise+.882,top+.057],.056,.056,RED,12,S.Coating)
  g.rod([u,y+.698,bottom+.05],[u,y+rise+.698,top+.05],.031,.031,umber,8,S.Wood)
  for(let i=0;i<=steps;i++){
   const f=i/steps,h=y+f*rise,z=bottom-f*L,isPost=i===steps||i%4===0
   if(!isPost&&!g.near)continue
   const d=isPost?.106:.047
   g.box(u,h+.414,z,d,.903,d,isPost?umber:green,S.Coating)
   if(isPost&&g.near)g.box(u,h+.711,z,.121,.051,.128,0xb18a41,S.Bronze)
  }
 }
 const A=bottom,B=top
 for(let s of sides){
   const u=x+s*W*.5
   g.face([u,y,bottom],[u,y+rise,top],[u,y+rise-.159,top],[u,y-.159,bottom],
     umber,S.Wood,1,1,.896,[s,0,0])
 }
 g.face([left,y-.151,A],[right,y-.151,A],[right,y+rise-.151,B],[left,y+rise-.151,B],
    umber,S.Wood,1,4,.8)
}

export function deck(g,x1,x2,z1,z2,y){
 const w=x2-x1,d=z2-z1,v=y-.319
 g.box((x1+x2)/2,y-.155,(z1+z2)/2,w,.311,d,umber,S.Wood)
 if(g.far)return
 g.face([x1,v,z1],[x2,v,z1],[x2,v,z2],[x1,v,z2],0xf5dfb3,S.Caisson,round(w/.971),round(d/.941),.812)
 g.face([x1,y+.005,z2],[x2,y+.005,z2],[x2,y+.005,z1],[x1,y+.005,z1],0x976346,S.Plank,w/2,d/2)
}
const papers=g=>books(g,5,732)
function teaTable(g){
 table(g,0,0,2.263,.924,.813,false,[3,-.05,.053])
 if(g.near){
   g.stamp(tea,-.05,.816,.053,0,16,1)
   g.stamp(papers,.811,.816,-.086,-.109,21,1)
 }
 for(let s of sides)g.at(0,0,s*.949,0,()=>table(g,0,0,1.126,.453,.466))
}
const baseWidth=1.759
export function upperRoom(w,x,z,options={},a=0,y=Y){
 const {bays=7,bay=3.732,d=9.008,rise=4.141,h=3.979,base=.517,style='flat',highLink=0,through=false,
   skirt=false,label,wood=RED,col=GREY,brackets=false,open=false,trim=col,balcony=0}=options
 const {decor,ornate=false,silk,tiers=false}=options
 const L=bay*bays,A=L/2,B=d/2,low=y+base,upper=low+rise
 const k=(bays-1)/2,axis=(options.stairBay??Math.max(k-1,1))*bay
 const length=min(d-3.553,4.657),top=-length*.5,bottom=length*.5
 const left=axis-baseWidth/2,right=axis+baseWidth/2
 const bottomParts=w.localParts(x,z,a,low-.121,rise-.211)
 const highParts=w.localParts(x,z,a,upper-.137,h)
 const world=(u,v)=>{
   const [dx,dz]=rotate(u,v,a)
   return [x+dx,z+dz]
 }
 const rail=(a1,b,c,d,step,seat=false)=>railingLine(w,...world(a1,b),...world(c,d),upper,step,seat)
 const room={w:L,d,h,bays,deep:3,open:true,style,base:0,col,trim,wood,lanterns:true,label,
    over:options.over??1.594,brackets,ornate,rise:options.pitch??3.587}
 w.platform(x,z,L+2.029,d+2.029,low,y-.589,a,S.Fieldstone)
 w.steps(...world(0,B+1.0145),options.width??4.863,low,y,0,a)
 if(through)w.steps(...world(0,-B-1.0145),3.883,low,y,0,a+PI)
 w.roofs.push({x,z,a,w:L+2.729,d:d+2.674+balcony,col,y:low,lit:.921,inside:decor?[A,rise-.197,B,bay]:null,loft:decor?[rise,h-.537]:null})
 w.reserve(x,z,L+4,d+4,a)
 const half=A+.248,depth=B+.196
 const pieces=[[-half,left,-depth,depth+balcony],[right,half,-depth,depth+balcony],
   [left,right,-depth,top],[left,right,bottom,depth+balcony]]
 for(const [u,v,f,b] of pieces)w.walk(...world((u+v)*.5,(f+b)*.5),v-u,b-f,upper,a,true)
 w.walk(...world(axis,0),baseWidth,length,t=>low+(1-t)*rise,a)
 for(const u of [left,right]){
   w.localParts(x,z,a,low-.124,rise+1.156)(u,0,.142,length+.051)
   rail(u,top,u,bottom,2.323)
 }
 rail(right,bottom,left,bottom,baseWidth)
 hallFrame(room,highParts)
 for(let side of sides){
   for(let j=0;j<=bays;j++)bottomParts(bay*(j-bays*.5),B*side,.337,.337,0,true)
   for(let j of [-1,1])bottomParts(side*A,j*B/3,.322,.322,0,true)
   bottomParts(side*A,0,.231,d)
   highParts(side*A,0,.231,d)
   for(let j=-k;j<=k;j++){
    if(!(side>0&&j===0||side<0&&through&&j===0||open&&abs(j)<2))bottomParts(j*bay,B*side,bay,.167)
    if(side<0||(!balcony&&abs(j)>=2&&!open))highParts(j*bay,B*side,bay,.167)
   }
   const extent=balcony||open?A:bay*1.5
   const opening=highLink?.5*highLink:0
   rail(side<0?-extent:opening,B+balcony,side<0?-opening:extent,B+balcony,bay*.5)
   if(balcony)rail(A*side,B,A*side,B+balcony)
 }
 const fittings=decor?.({low:bottomParts,high:highParts,A,B,k,bay,axis,rise,h})
 const deskX=-bay*min(k-.512,1.233)
 if(!fittings){
 highParts(deskX,-.176,2.226,.964)
 for(let s of sides)highParts(deskX,-.176+s*.949,1.145,.469)
 bottomParts(-A+1.565,-B+1.661,.66,.66)
 if(k>1)for(let s of sides)bottomParts(s*bay,-B+.813,3.746,.674)
 if(k>=2){
   bottomParts(-bay,.072,2.464,1.162)
   bottomParts(-bay,-1.011,1.174,.532)
   highParts(-A+.655,0,.864,2.441)
   highParts(-A+1.134,-B+1.3,.632,.632)
   highParts(A-1.43,-B+1.353,.72,.72)
   highParts(A-1.161,.03,.683,2.74)
   highParts(-bay*1.189,-B+.814,3.964,.66)
 }
 if(k>=3){
    highParts(-2*bay,-.184,.776,3.701)
    bottomParts(-A+.695,-.43,.944,2.891)
    bottomParts(-A+1.591,B-1.264,.822,.822)
 }
 }
 w.draw(x,low,z,a,g=>{
   for(let rect of pieces)deck(g,...rect,rise)
   timberStair(g,axis,0,top,bottom,baseWidth,rise)
   if(tiers){
     const extra=options.over??1.617
     const W=L+2*extra,D=d+2*extra
     roof(g,W,D,rise-.868,{col,trim,projection:extra,style:'wudian',stop:(2*extra+.459)/D,rise:3.543,ornate:true})
   }else if(skirt)roof(g,L+3.167,d+3.167,rise-.577,{col,trim,projection:1.58,style:'wudian',stop:3.377/(d+3.167),rise:3.264})
   for(let s of sides){
     for(let j=0;j<=bays;j++){
      const u=bay*(j-bays*.5)
      pillar(g,u,s*B,rise-.47,.177,wood)
      if(!g.far){
        if(j) support(g,u,rise-.801,s*B,-1,bay,.177,false)
        if(j<bays)support(g,u,rise-.801,s*B,1,bay,.177,false)
        if(s<0)continue
        // The middle beam lies between the opening and the next bay.
        g.box(u,rise-.409,0,.269,.215,d+.537,OXBLOOD,S.Wood)
        g.box(u,rise-.451,0,.211,.116,d+.727,0xfff2ce,S.GardenBeam)
      }
     }
     for(let side of [-1,1])pillar(g,s*A,side*B/3,rise-.456,.164,wood)
     g.box(0,rise-.564,s*B,L+.313,.451,.332,0xfff3ce,S.GardenBeam)
     g.box(0,rise-.781,s*B,L+.338,.109,.357,0x224645,S.Wood)
     g.box(0,rise-.841,s*B,L+.338,.027,.316,0xba9059,S.Bronze)
     if(!g.far){
       g.box(0,rise-.291,s*depth,L+.501,.213,.211,OXBLOOD,S.Wood)
       g.box(0,rise-.177,s*(depth+.04),L+.493,.067,.182,green,S.Coating)
     }
     if(g.far)g.box(s*A,(rise+h)*.5,0,.181,rise+h,d,0xae9d85,S.Stucco)
     else for(let f of [0,1]){
       const tall=f?h:rise
       const b=rise*f
       g.box(s*(A-.007),tall*.5+b,0,.161,tall,d,0xd1c4ad,S.Stucco)
       g.box(s*(A-.041),b+.132,0,.253,.237,d,0x71695e,S.Brick)
       g.box(s*(A-.032),b+tall-.575,0,.258,.441,d+.093,0xfff5d4,S.GardenBeam)
     }
     for(let j=-k;j<=k;j++){
       const u=bay*j,v=s*B
       const doorway=s>0&&j===0||s<0&&through&&j===0||open&&abs(j)<2
       const window=s<0||(!balcony&&abs(j)>=2&&!open)
       if(!doorway)g.at(u,0,v,0,()=>screen(g,bay,rise,silk))
       else g.box(u,.092,v,bay,.184,.206,umber,S.Wood)
       if(window)g.at(u,rise,v,0,()=>screen(g,bay,h))
     }
     if(!g.far&&(bays>=5||fittings)){
      lamp(g,s*bay,rise-.853,B+.203,.277)
      if(!fittings)g.stamp(cabinets[s>0?2:4],s*bay,.028,-B+.797,0,38,1)
     }
   }
   if(fittings){
     if(!g.far)fittings.below(g)
     g.at(0,rise,0,0,()=>{
       hall(g,room)
       if(!g.far)fittings.above(g)
     })
     return
   }
   if(!g.far)displayVase(g,-A+1.565,.019,-B+1.661,1.041,1.132,1)
   if(k>=2&&!g.far){
     g.at(-bay,.023,.072,0,()=>{
       table(g,0,0,2.46,1.173,.831,true,[5,-.047,0,.014])
       g.stamp(openBook,-.047,.831,0,.014,38,1)
       g.stamp(papers,-.958,.837,-.26,-.172,31,1)
       table(g,0,-1.083,1.137,.49,.461)
     })
     if(k>=3){
       displayVase(g,-A+1.591,.025,B-1.264,.984,1.179,0)
       painting(g,0,-A+.091,.588,-.405,PI*.5)
       g.at(-A+.695,.019,-.43,PI*.5,()=>table(g,0,0,2.89,.916,.809))
     }
     for(let s of sides)painting(g,s>0?0:2,A-.096,.552,s*B*.559,-PI*.5)
   }
   g.at(0,rise,0,0,()=>{
    hall(g,room)
    if(!g.far)g.at(deskX,.011,-.176,0,()=>teaTable(g))
    if(!g.far&&k>=2){
      displayVase(g,-A+1.134,.01,-B+1.3,1.021,.921,0)
      displayVase(g,A-1.43,.01,-B+1.353,1.124,1.244,1)
      g.stamp(cabinets[0],-bay*1.189,.008,-B+.814,0,33,.952,.951,.998)
      g.at(-A+.655,.011,0,PI*.5,()=>table(g,0,0,2.436,.852,.843,true))
      g.at(A-1.161,.011,.03,-PI*.5,()=>{
        table(g,0,0,2.74,.676,.861)
        g.stamp(papers,.764,.861,0,.143,21,1)
        g.stamp(papers,-.643,.861,0,-.186,21,1)
      })
      painting(g,1,A-.091,.729,.03,-PI*.5)
      painting(g,2,-A+.091,.501,-.022,PI*.5)
      if(k>=3)g.at(-bay*2,.012,-.184,PI*.5,()=>fold(g,3.675,2.56,5,S.Crane))
    }
   })
 })
 return {bottom:low,top:upper,front:depth,world,axis}
}
