// Separate rings of columns support the apron roof and the upper eaves.
// The stairwell pierces the beams, walking surface and decorative ceiling.
import {PI} from './math.js'
import {hall,hallFrame,lamp} from './buildings.js'
import {coffer,roomCollision} from './interiors.js'
import {deck,timberStair} from './upperRoom.js'
import {railingLine} from './waterGallery.js'
import {chair} from './throne.js'
import {tea,screen} from './studio.js'
import {table,displayVase,cabinets,porcelain} from './cabinet.js'
import {incense} from './bronzes.js'
import {assembly,altarObjects} from './offerings.js'
import {YELLOW,JADE,RED,OXBLOOD,TEAL} from './roof.js'
import * as S from './surfaces.js'

const sides=[-1,1],gold=0xc28b47
const common={bays:5,deep:3,ornate:true,lanterns:true,col:YELLOW,trim:JADE,inside:'devotional',customRoom:true}
const base={...common,w:28.4,d:11.8,h:4.314,porch:1.351,label:'方壺勝境',over:2.173,rise:3.641,lowerDeck:true}
const upper={...common,w:26.4,d:10.618,h:6.85,porch:1.376,label:'宜春殿',over:2.421,rise:4.396}

export function groundRoom(g,rise=5.833){
 g.box(0,.019,0,25.75,.041,9.09,0x84827d,S.Floor)
 g.box(0,.158,-1.681,7.637,.244,4.19,0x692617,S.Zitan)
 g.box(0,.274,-1.681,7.711,.056,4.232,0x702716,S.Coating)
 g.box(0,.319,-1.681,7.623,.036,4.185,0xc4966a,S.Rug)
 g.box(0,.122,.589,3.37,.179,.377,0x67341e,S.Zitan)
 g.box(0,.209,.589,3.41,.014,.406,gold,S.Bronze)
 g.at(0,.338,-3.159,0,()=>screen(g,5.831,3.166,7,S.Handscroll+2))
 g.at(0,.342,-1.889,0,()=>chair(g))
 g.at(0,.343,-.563,0,()=>{
   table(g,0,0,2.384,.869,.679,true,[7,.069,.033])
   g.stamp(tea,.069,.684,.033,0,22,1)
 })
 for(let s of sides){
   displayVase(g,s*3.192,.343,-2.364,1.299,1.192,1)
   g.at(2.657*s,.343,-.639,0,()=>incense(g,.553,true))
   g.stamp(cabinets[s>0?1:3],s*5.999,.047,-3.839,0,33,1.128)
   lamp(g,s*5.68,rise-.746,.752,.373,true)
   for(let j of [0,1,2]){
     const x=(j*5.68+2.84)*s
     if(g.near){
      g.box(x,rise-.496,0,.183,.335,11.91,TEAL,S.Coating)
      g.box(x,rise-.679,0,.124,.032,11.99,gold,S.Bronze)
      g.box(x,rise-.447,s*4.511,.426,.292,.489,OXBLOOD,S.Wood)
     }
   }
   for(let z of [-4.521,4.521,-5.88,5.88]){
     g.box(s*7.113,rise-.819,z,14.253,.99,.208,OXBLOOD,S.Wood)
     if(g.near){
       g.box(s*7.113,rise-.815,z,14.353,.521,.255,0xfff5dd,S.Beam)
       g.box(s*7.113,rise-.504,z,14.303,.083,.276,TEAL,S.Coating)
     }
   }
 }
 g.at(-10.531,.048,-.059,PI/2,()=>{
   table(g,0,0,2.966,1.203,.874,true,[3,.083,.133])
   g.stamp(tea,.083,.874,.133,0,16,1)
   for(let s of sides)table(g,0,s*1.287,1.513,.531,.491)
 })
 displayVase(g,-11.43,.044,-3.531,1.113,1.028,0)
}
export function upperRoom(g){
 coffer(g,upper.w,upper.d,upper.h,5,false)
 assembly(g)
 for(let s of sides){
   for(let x of [3.163,6.936]){
     const a=s*x
     g.rod([a,4.541,1.413],[a,6.271,1.413],.015,.011,0x452817,7,S.Bronze)
     lamp(g,a,4.622,1.413,.355,true)
   }
   g.at(s*5.937,.008,1.369,0,()=>{
     table(g,0,0,4.621,1.073,.928,true)
     g.box(0,.937,0,4.484,.023,1.021,0xba5d3b,S.Felt)
     altarObjects(g,s)
   })
 }
}

export function yichun(w,x,z,y){
 const low=y+.27,rise=5.833,high=low+rise,axis=9.846
 const width=1.753,left=axis-width/2,right=axis+width/2
 const top=-2.345,bottom=2.652
 const A=14.095,B=5.771
 const panels=[[-A,left,-B,B],[right,A,-B,B],[left,right,-B,top],[left,right,bottom,B]]
 w.platform(x,z,30.55,13.95,low,y-.321)
 w.steps(x,z+6.975,7.25,low,y,0)
 w.reserve(x,z,33.61,16.54)
 w.roofs.push({x,z,y:low,a:0,w:31.853,d:15.217,lit:1,col:YELLOW})
 for(const [u,v,f,b] of panels)w.walk(x+(u+v)*.5,z+(f+b)*.5,v-u,b-f,high,0,true)
 w.walk(x+axis,z+(top+bottom)*.5,width,bottom-top,t=>low+(1-t)*rise)
 const part=w.localParts(x,z,0,low-.064,4.555),upperPart=w.localParts(x,z,0,high-.064,upper.h)
 hallFrame(base,part)
 hallFrame(upper,upperPart)
 roomCollision(w,x,z,base,0,low)
 roomCollision(w,x,z,upper,0,high)
 const rail=(a,b,c,d,t=2.412)=>railingLine(w,x+a,z+b,x+c,z+d,high,t)
 for(let u of [left,right]){
   w.localParts(x,z,0,low-.087,rise+1.076)(u,(top+bottom)*.5,.128,bottom-top+.055)
   rail(u,top,u,bottom)
 }
 rail(right,bottom,left,bottom)
 for(let s of sides){
    rail(-13.738,s*5.644,13.738,s*5.644,2.733)
    rail(s*13.738,-5.644,s*13.738,5.644,2.807)
    part(s*5.999,-3.839,4.383,.789)
    upperPart(s*5.937,1.369,4.623,1.067)
    upperPart(s*11.426,.146,.599,5.19)
    upperPart(s*9.852,-3.545,3.623,.437)
 }
 part(0,-1.681,7.648,4.211)
 part(0,.582,3.367,.393)
 part(-10.531,-.059,1.203,2.964)
 for(let s of sides)part(-10.531+s*1.287,-.059,.538,1.531)
 part(-11.43,-3.531,.621,.621)
 upperPart(0,-2.127,16.213,3.323)
 w.draw(x,low,z,0,g=>{
   hall(g,base)
   for(let rect of panels)deck(g,...rect,rise)
   timberStair(g,axis,0,top,bottom,width,rise,29)
   if(!g.far)groundRoom(g,rise)
   g.at(0,rise,0,0,()=>{
     hall(g,upper)
     if(!g.far)upperRoom(g)
   })
 })
}
