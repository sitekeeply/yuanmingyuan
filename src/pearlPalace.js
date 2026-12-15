// Small detached courts beside the temple precinct. The palace register
// gives the sequence and names. The painting supplies the orientation.
// The furniture and opening details are interpretive.
import {moored} from './skiff.js'
import {PI,sin,cos,min,abs} from './math.js'
import {ground as Y} from './world.js'
import {GREY,YELLOW,JADE} from './roof.js'
import {lamp,pillar} from './buildings.js'
import {rail} from './masonry.js'
import {pier,railingLine} from './waterGallery.js'
import {upperRoom} from './upperRoom.js'
import {shutters} from './joinery.js'
import {cluster,jardiniere,terraceTree} from './plantings.js'
import {daybed} from './rearCourts.js'
import {table,cabinets,porcelain,displayVase} from './cabinet.js'
import {painting,openBook} from './handscrolls.js'
import {screen} from './studio.js'
import {incense} from './bronzes.js'
import * as S from './surfaces.js'

const pair=[-1,1],rose=0x672b17,gold=0xc69649,green=0x387863

// Draw the folded fabric from the suspension rail to the tieback and
// let it fall out again below it. The selvages follow the same curve.
function portiere(g,s){
   const height=3.304
   const pleat=(u,v)=>{
     const b=v-.458,t=abs(b)/(b<0?.458:.542),f=t*t*(2-t)
     const R=.117+(b<0?.364:.934)*f
     const x=s*(1.043+.098*t-.186*f+.136*u-R*u)
     const ripple=29.06*u+.261*sin(5.92*v)+s*.244
     const z=.093+(.019+.036*t)*(cos(ripple)+.19*cos(ripple*2))+.085*sin(u*PI)*f
     const y=.148+(height-.148)*v+.047*sin(ripple+1.46)*(1-v)**21+.031*f*sin(PI*u)*sin(v*PI)
     return [x,y,z]
   }
   g.patch(g.near?71:13,g.near?42:9,pleat,0xedd7a0,S.SilkSeat,1,3,.912,s<0)
   if(!g.near)return
   const seam=(n,f,r,m=gold)=>g.pipe(Array.from({length:n+1},(_,i)=>f(i/n)),r,m,8,S.GoldLeaf)
   for(let u of [.004,.965,.997])seam(42,v=>pleat(u,v),u===.965?.004:.009)
   for(let v of [.0,.013])seam(71,u=>pleat(u,v),.008)
   const [x,y,z]=pleat(.5,.458)
   for(let i=0;i<8;i++)seam(16,t=>[x+.058*cos(2*PI*t),y+.013*(i-4)+.026*sin(2*PI*t),
     z+.063*sin(2*PI*t)],.0098,0x8c4131)
   const X=x-.061*s
   g.pipe([[x,y,z+.058],[X,y-.095,z+.11],[X,y-.212,z+.11]],.01,gold,8,S.Cloth)
   g.orb(X,y-.204,z+.11,.035,.063,.035,0xcda453,S.Bronze,16,10)
   g.lathe(X,z+.11,[[y-.447,.044],[y-.313,.036],[y-.262,.022],[y-.244,.029]],
     0xaf5931,S.Cloth,18)
}
function alcove(g,W,D,h){
 const A=W/2,B=D/2
 g.at(0,.084,0,0,()=>{
   g.at(-2.074,0,0,PI/2,()=>{
      const width=B-1.134
      g.box(0,3.475,0,D,.254,.237,rose,S.Zitan)
      g.box(0,3.493,.143,D,.188,.092,0xd6a974,S.CrimsonVine)
      g.box(0,3.34,0,D,.089,.218,rose,S.Zitan)
      g.box(0,3.311,.029,D,.017,.205,gold,S.Bronze)
      g.box(0,(h+3.48)*.5,0,D,h-3.625,.134,0xf4dca8,S.Window)
      for(let s of pair){
         const X=s*(B-width/2)
         g.box(X,1.676,0,width,3.326,.092,0xb4a08a,S.Window)
         g.box(s*1.134,1.696,0,.109,3.353,.211,rose,S.Zitan)
         for(let j of pair)g.at(X,.006,j*.059,j<0?PI:0,()=>shutters(g,0,0,0,width,3.359,true,true,4,true))
         portiere(g,s)
      }
   })
   g.at(-A+.971,0,-.011,PI/2,()=>daybed(g))
   painting(g,1,-A+.119,1.311,.015,PI/2)
   for(let s of pair){
      g.at(-A+.913,0,2.208*s,PI/2,()=>{
        table(g,0,0,1.018,.762,.917,true)
        if(s>0)porcelain(g,0,.919,.075,.78,1,.614)
        else g.at(.0,.925,0,0,()=>incense(g,.332,true))
      })
      g.stamp(cabinets[s>0?2:4],A-.542,0,1.977*s,-PI/2,29,.686)
      lamp(g,s*3.69,h-.882,1.493,.227,true)
   }
   g.at(1.136,0,-B+.886,0,()=>screen(g,4.419,3.083,5,S.Handscroll+2))
   displayVase(g,-1.061,0,-B+1.337,1.126,.993,1)
   g.at(1.197,0,-.118,0,()=>{
      const X=1.977,Z=1.844
      g.face([-X,.006,Z],[X,.006,Z],[X,.006,-Z],[-X,.006,-Z],0xf4dcd8,S.Rug)
      table(g,0,0,2.691,1.24,.901,true,[5,0,0])
      g.stamp(openBook,0,.902,0,.03,29,1)
      porcelain(g,1.011,.904,-.16,.37,0)
      table(g,0,-1.177,1.271,.563,.487,true)
   })
   for(let s of pair)painting(g,s<0?2:0,-.147+2.56*(s+1)*.5,1.213,-B+.091)
 })
}

function warmHall(w,x,z){
 const h=4.871,base=.724
 w.hall(x,z,{w:13.413,d:9.598,h,bays:3,deep:3,porch:1.413,over:1.877,col:GREY,trim:JADE,
      ornate:true,lanterns:true,inside:'chamber',customRoom:true,arrange:alcove,label:'蕊珠宮',base})
 const room=w.localParts(x,z,0,Y+base-.083,h)
 for(let s of pair){
   room(-2.074,2.306*s,.175,2.538)
   room(-4.391,2.207*s,.772,1.018)
   room(4.778,1.977*s,.781,2.668)
 }
 room(-4.326,0,1.366,2.973)
 room(1.136,-2.672,4.418,.55)
 room(-1.061,-2.068,.646,.646)
 room(1.197,-.118,2.691,1.246)
 room(1.197,-1.294,1.271,.564)
}

function boatHouse(w,x){
 // Open to the south. A sheltered berth with stone banks, a deck
 // inside each opening, and a transverse gangway between the stairs.
 const z=150.288,D=19.83,depth=4.873,y=1.662
 const W=11.741
 w.walk(x,z-depth*1.943,W+1.692,3.221,y)
 w.draw(x,y,z-depth*1.943,0,g=>{
   g.box(0,-1.366,0,W+1.683,2.734,3.221,0x989080,S.Blocks)
   g.box(0,-.087,0,W+1.688,.191,3.233,0xcdc2af,S.Floor)
 })
 w.hall(x,z,{w:W,d:D,bays:3,deep:5,h:4.251,base:0,open:true,col:GREY,trim:JADE,
    style:'juan',over:1.527,lanterns:true},0,y)
 for(let s of pair){
   const X=x+s*4.118
   pier(w,X,z+.262,4.956,D+1.971,y)
   railingLine(w,x+s*6.451,z-s*(D/2+.619),x+s*6.451,z+s*(D/2+.619),y,2.363)
   for(let t of pair)w.draw(X+t*2.196,y,z+10.596,0,g=>{
     g.post(0,-.047,0,.139,.614,0x73523b,S.Wood,12,.128,1,true)
     g.post(0,.462,0,.159,.06,0x7e714d,S.Bronze,12,.156,1,true)
   })
 }
 w.draw(x,0,z+4.674,PI,g=>{
   moored(g)
   if(!g.far)for(let s of pair){
     const offset=s*1.922
     const length=Array.from({length:19},(_,i)=>{
       const v=i/18
       return [s*(1.018+.904*v),1.313+ .735*v-.287*sin(PI*v),-2.768-3.154*v]
     })
     g.pipe(length,.018,0xbc9c67,9,S.Cloth)
     for(let k=0;k<3;k++)g.lathe(offset,-5.922,[[2.032+.033*k,.147],[2.047+.033*k,.167],[2.061+.033*k,.147]],0xaa9067,S.Cloth,15)
   }
 })
 w.steps(x,z-7.859,3.227,y,-.143,3.855,0,false,11)
 w.path(4.519,[x,107.931],[x,129.916],[x,139.399])
 w.lotus(x-12.362,154.669,4.694,9.483,57)
}

export function pearlPalace(w){
 const X=1547.616,edge=18.683,z=106.938
 w.flat(X,77.172,39.59,122.091,Y,0,false)
 w.flat(X,81.861,29.578,48.034)
 w.flat(1538.232,132.894,31.151,13.525,Y,0,false)
 w.steps(1526,133.653,4.52,2.81,Y,3.751,PI/2,true,8)
 w.path(3.959,[1529,133.653],[1538.249,133.141],[X,124.413],[X,107.221])
 w.doorway(X-edge,42.159,X+edge,42.159,30.176,true,3.061,Y,JADE)
 for(let s of pair){
   w.wall(X+edge*s,13.434,X+edge*s,z,true,3.106,Y,JADE)
   w.wall(X+edge*s,z,X+4.609*s,z,true,3.106,Y,JADE)
   w.hall(X+s*12.821,82.781,{w:11.38,d:6.241,bays:3,h:4.133,col:GREY,
    trim:JADE,ornate:true,style:'juan',inside:s<0?'tea':'study',base:.519,label:s>0?'依仁殿':'履義殿'},-s*PI/2)
   terraceTree(w,X+s*6.256,94.181,s<0?'blossom':'pine',s<0?7.656:10.871)
   jardiniere(w,X+s*3.946,72.579,s>0?'flowers':'shrub',Y,.788)
   jardiniere(w,X+s*6.066,86.377,'pine',Y,.784)
   w.tree(X+s*14.639,51.631,'cypress',10.777)
   w.tree(X+s*14.137,118.457,'pine',12.763)
   cluster(w,X+s*9.366,112.869,2.577,'shrub',s*.37)
 }
 warmHall(w,X,63.174)
 w.hall(X,z,{w:9.223,d:4.111,h:3.569,base:.336,bays:3,label:'蕊珠門',style:'flat',col:GREY,
    trim:JADE,lanterns:true,gate:true})
 w.wall(X-edge,13.434,X+edge,13.434,true,3.184,Y,GREY)
 w.path(2.252,[X,35],[X+11.494,38.779],[X+11.494,59.652],[X+11.494,69.683],[X+6.364,74.65])
 w.hall(X,26.593,{w:11.67,d:6.079,h:4.19,bays:3,label:'龍王廟',base:.578,col:GREY,trim:JADE,ornate:true})
 for(let s of pair)w.tree(X+s*11,24.461,'pine',11.827)
 boatHouse(w,X)
 w.hill(1561.873,149.461,8.683,31.668,6.354)
}

// Northwest of Three Pools, another bridge reaches Tianyu Kongming.
// Its low eaves flank a square pavilion at the lip of a separate basin.
export function clearSky(w){
 const x=1304.674,z=52.647,T=27.692
 w.bridge(1322.111,105.841,1322.111,79.654,3.685,1.306,3,false,Y)
 w.flat(x,42.62,78.47,54.987,Y,0,false)
 w.flat(x,39.78,60.183,31.41)
 w.flat(x+22.37,68.291,35.981,24.386,Y,0,false)
 w.flat(x-22.37,68.291,32.965,23.836,Y,0,false)
 w.flat(x,63.421,14.836,14.06,Y,0,false)
 w.hall(x,z,{w:21.61,d:8.277,h:4.682,bays:5,open:true,base:.624,both:true,
      style:'juan',label:'天宇空明',lanterns:true,col:GREY,over:1.731,ornate:true})
 w.hall(x,T,{w:16.429,d:8.031,h:4.239,bays:5,base:.488,inside:'study',
      style:'flat',label:'澄景堂',lanterns:true,col:GREY,over:1.379})
 w.path(3.454,[x,T+5],[x,z-3.754])
 w.path(3.239,[x,z+4.899],[x,69.341])
 for(let s of pair){
    const X=x+21.652*s
    upperRoom(w,X,T,{bays:3,bay:3.928,d:8.276,rise:4.031,h:3.961,base:.466,over:1.292,
      pitch:2.694,style:'flat',skirt:true,balcony:1.211,col:GREY,label:s>0?'清曠樓':'華照樓'})
    w.gallery(x+9.221*s,T,X-6.828*s,T,{w:2.197,railings:false},Y+.287)
    w.hall(X,z,{w:12.187,d:6.086,h:4.165,bays:3,base:.486,col:GREY,
      style:'flat',open:true,lanterns:true})
    w.hall(X,73.2,{w:11.831,d:6.483,bays:3,h:3.728,base:.359,col:GREY,
       style:'juan',open:true,lanterns:true,both:true})
    w.gallery(X,z+4.088,X,68.979,{w:2.471,col:GREY},Y+.314)
    w.gallery(X,z-3.91,X,T+5.106,{w:2.463,col:GREY},Y+.427)
    w.gallery(X-6.86*s,z,x+11.636*s,z,{w:2.508,col:GREY},Y+.402)
    w.path(3.065,[X,79.284],[x+14.19*s,79.745],[x+11.825*s,64.695],[x+1.824*s,63.688],[x,65.319])
    w.path(2.623,[x+11.827*s,64.686],[x+11.777*s,51.048],[x+12.64*s,34.558])
    terraceTree(w,x+16.246*s,39.078,'blossom',8.451)
    terraceTree(w,x+5.817*s,38.238,'pine',11.681)
    cluster(w,x+8.671*s,41.971,2.84,s>0?'shrub':null,s*.317)
    w.tree(x+16.806*s,60.746,'maple',8.125)
    w.tree(x+7.664*s,69.534,'willow',10.617)
    w.tree(x+33.55*s,71.981,'willow',14.379)
    w.tree(x+32.587*s,41.731,'pine',14.251)
    w.tree(x+34.117*s,34.663,'pine',13.566)
    jardiniere(w,x+3.291*s,33.723,'shrub',Y,.784)
    jardiniere(w,x+4.933*s,z+6.438,'pine',Y,.941)
 }
 const front=76.043,k=1.667
 pier(w,x,front,8.219,11.91,k)
 w.hall(x,front,{w:6.031,d:6.031,open:true,base:0,bays:3,deep:3,h:3.533,label:'圓翠',style:'zan',
   col:GREY,trim:JADE,lanterns:true},0,k)
 w.steps(x,70.091,3.16,k,Y,.52,PI,false,1)
 for(let s of pair){
   railingLine(w,x+3.944*s,front-5.714*s,x+3.944*s,front+5.714*s,k,2.741,true,false)
   railingLine(w,x+3.944*s,front-5.714,x+1.557*s,front-5.714,k,2.5,false,true,false)
 }
 railingLine(w,x-3.944,front+5.714,x+3.944,front+5.714,k,2.581,true)
 w.lotus(x-9.403,85.375,6.704,3.352,64)
 w.hill(1262.84,56.617,14.268,25.677,6.68)
}
