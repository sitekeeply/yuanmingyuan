// The first two halls on the palace island, for access and for the
// imperial family. Build the enclosing eaves separately from the doors:
// five and seven bays, each with a broad centre and narrower side bays.
import {PI,abs} from './math.js'
import {ground as Y} from './world.js'
import * as S from './surfaces.js'
import {RED,GREY,OXBLOOD,roof} from './roof.js'
import {greenBay,arcade} from './residenceFrame.js'
import {pillar,plaque,lamp} from './buildings.js'
import {cloudSteps} from './cloudSteps.js'
import {coffer} from './interiors.js'
import {painting} from './handscrolls.js'
import {screen,armchair,tea} from './studio.js'
import {displayVase,table,porcelain,cabinets} from './cabinet.js'
import {chair} from './throne.js'
import {incense} from './bronzes.js'
import {carpet} from './wool.js'
import {highTable} from './supper.js'
const X=600,pair=[-1,1]
const rows=[-2.618,0,2.618]
const side=4.759
function feast(g,A,B,H){
   carpet(g,0,-1.405,.091,5.017,4.011,S.Ningxia)
   g.at(0,.096,-.881,0,()=>highTable(g,true))
   g.at(0,.096,-2.165,0,()=>chair(g))
   g.at(0,.096,-2.943,0,()=>screen(g,4.982,2.579,7,S.LacquerScreen))
   if(g.near){
      g.box(0,H-.488,-2.978,5.099,.313,.269,0xf9e6c3,S.GardenBeam)
      for(let t of pair){
         g.box(t*.954,H-.753,-2.936,.073,.732,.108,OXBLOOD,S.Coating)
         g.box(t*.954,H-.791,-2.906,.084,.124,.101,0xaf8c55,S.Bronze)
      }
      plaque(g,'清虛靜泰',0,H-.882,-2.837,2.773,true)
   }
   for(let s of pair){
      for(let z of rows){
         g.at(s*side,.077,z,-s*PI/2,()=>{
           highTable(g)
           for(let t of pair)g.stamp(armchair,.478*t,0,-1.073,0,42,1)
         })
      }
      for(let k of [-1,1]){
         pillar(g,7.294*s,B*.728*k,H-.356,.186,RED,true)
         lamp(g,7.294*s,H-.442,1.737*k,.316,true)
         g.at(10.872*s,.071,2.858*k,k>0?PI:0,()=>{
            table(g,0,0,3.528,.926,.876,true)
            g.stamp(tea,.11,.883,.017,-.088,28,1)
            porcelain(g,s*1.29,.875,0,.781,k>0?0:1)
         })
      }
      g.stamp(cabinets[s===1?5:2],(A-.604)*s,.07,0,-s*PI/2,47,1.25,1.1,1.122)
      for(let z of [-2.691,2.691])displayVase(g,(A-.887)*s,.077,z,1.269,1.08,s===1?0:1)
   }
}
function front(g,A,B,H){
   for(let s of pair){
     lamp(g,s*3.869,H-.388,1.271,.226)
     g.at(s*(A-.135),0,0,-s*PI/2,()=>{
        g.box(0,1.866,0,6.692,3.641,.097,0xcdb998,S.Limewash)
        for(let j of pair){
           g.box(j*2.036,H*.477,.063,.118,H*.946,.113,0x723824,S.Zitan)
           painting(g,j===1?(s===1?1:2):0,j*.969,.709,.061)
        }
        g.at(0,.079,.637,0,()=>{
          table(g,0,0,3.441,.874,.856,true)
          porcelain(g,1.18,.857,.015,.674,0,-.157)
          porcelain(g,-1.18,.857,.036,.674,0,.33)
          g.at(0,.859,.004,0,()=>incense(g,.344,true))
        })
     })
     g.at(s*5.029,.081,0,-s*PI/2,()=>{
        carpet(g,0,0,.008,4.313,2.827,s>0?S.Kang:S.Ningxia)
        table(g,0,0,1.192,.792,.771)
        g.stamp(tea,0,.774,.011,.042,32,.926)
        for(let t of pair)g.stamp(armchair,1.112*t,.014,-.039,-t*.266,47,1.061)
     })
     for(let z of [-2.571,2.571])displayVase(g,s*6.886,.073,z,1.101,1.082,s>0?0:1)
   }
}
function room(w,isFeast){
 const chi=.32
 const z=isFeast?952:991
 const piers=isFeast?[-13.84,-9.92,-6,-2.08,2.08,6,9.92,13.84]:[-9.76,-5.92,-2.08,2.08,5.92,9.76]
 const bays=piers.length-1
 const A=piers.at(-1),B=isFeast?4.244:11*chi
 const W=A+6*chi,D=B+6*chi,H=isFeast?4.593:12*chi
 const level=Y+(isFeast?.904:2.2*chi),step=.841
 const edge=D+step
 const u=[-W,...piers,W],v=[-D,-B,0,B,D]
 const name=isFeast?'奉三無私':'圓明園'
 w.platform(X,z,2*(W+step),2*edge,level,Y-.956,0,S.Fieldstone)
 w.reserve(X,z,2*W+3.96,2*D+4.1)
 const solid=w.localParts(X,z,0,level-.16,H)
 const pieces=w.localParts(X,z,0,level-.06,1.971)
 for(let s of pair){
    cloudSteps(w,X,z+s*edge,isFeast?6.154:5.317,level,Y,isFeast?2.397:1.89,s<0?PI:0,(isFeast?371:833)+s)
    for(let x of u)solid(x,s*D,.37,.37,0,true)
    for(let q of v.slice(1,-1))solid(W*s,q,.37,.37,0,true)
    solid(A*s,0,.282,2*B+.019)
    solid(s*(A+1.7)/2,B,A-1.7,.267)
    solid(s*(A+1.7)/2,-B,A-1.7,.267)
    for(let k of pair)solid(s*1.813,k*(B-.44),.356,1.041)
    if(isFeast){
      for(let q of rows){
        pieces(s*side,q,1.223,1.981)
        for(let k of pair)pieces(s*(side+1.073),q+k*.478,.663,.694)
      }
      for(let k of pair){
        solid(s*7.294,k*B*.728,.371,.371,0,true)
        pieces(10.872*s,2.858*k,3.528,.926)
        pieces((A-.887)*s,k*2.691,.726,.731)
      }
      pieces((A-.604)*s,0,1.159,4.476)
    }else{
      pieces(s*(A-.772),0,1.037,3.452)
      pieces(s*5.029,0,.818,1.196)
      for(let k of pair){
         pieces(s*5.089,1.112*k,.741,.694)
         pieces(s*6.886,k*2.571,.655,.655)
      }
    }
 }
 if(isFeast){
    pieces(0,-.881,2.796,1.53)
    pieces(0,-2.165,1.873,1.018)
    pieces(0,-2.849,4.966,.47)
 }
 w.roofs.push({x:X,z,w:2*W+2.412,d:2*D+2.412,y:level,a:0,lit:.903,col:GREY,inside:[A,H-.29,B,4.16]})
 w.draw(X,level,z,0,g=>{
    const style=isFeast?'juan':'xieshan'
    roof(g,2*W+2.647,2*D+2.647,H,{style,projection:1.323,rise:isFeast?4.054:3.937,col:GREY})
    g.box(0,H-.082,0,2*W+.441,.298,2*D+.371,0x5b3224,S.Wood)
    for(let s of pair){
       g.at(s*W,0,0,s*PI/2,()=>arcade(g,v,H,null,false))
       g.at(0,0,s*D,s<0?PI:0,()=>arcade(g,u,H,s===1?name:null,true,true))
    }
    if(g.far){g.box(0,H/2,0,A*2,H,B*2,0x907363,S.Window);return}
    for(let s of pair){
       g.at(0,0,B*s,s===1?0:PI,()=>{
          for(let p of piers)pillar(g,p,0,H-.203,.179,RED)
          for(let i=0;i<bays;i++){
             const k=abs(i-(bays-1)/2)
             g.at((piers[i]+piers[i+1])/2,0,0,0,()=>{
               greenBay(g,piers[i+1]-piers[i],H-.248,{n:4,door:k<=1,open:k===0,rich:k===0||isFeast&&k===1})
             })
          }
       })
       g.at(s*A,0,0,s*PI/2,()=>{
          g.box(0,.48*H,0,2*B,H*.972,.253,OXBLOOD,S.Coating)
          for(let t of pair){
             g.box(B*.5*t,.496*H,.136,B-.106,H*.923,.045,0xcdb598,S.Limewash)
             g.box(B*.5*t,.548,.16,B-.109,1.057,.068,0x7b7063,S.KilnBrick)
          }
          g.box(0,H*.481,.144,.159,H*.946,.12,RED,S.Coating)
       })
    }
    g.box(0,.035,0,A*2,.074,B*2,0x905f41,S.Plank)
    coffer(g,2*A,2*B,H+.183,bays,false)
    if(isFeast)feast(g,A,B,H)
    else front(g,A,B,H)
 })
}
export function grandRooms(w){
 room(w,false);room(w,true)
}
