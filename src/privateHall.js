// Jiuzhou Qingyan, early arrangement. The scale of the old plan is in
// chi. Keep the different width of the bright bay, the seven bays,
// the surrounding veranda and the three-bay north-facing projection.
import {PI} from './math.js'
import {ground as Y} from './world.js'
import {GREY,RED,OXBLOOD,roof} from './roof.js'
import {pillar,lamp} from './buildings.js'
import {coffer} from './interiors.js'
import {arcade,greenBay} from './residenceFrame.js'
import {timberStair,deck} from './upperRoom.js'
import {railingLine} from './waterGallery.js'
import {daybed} from './rearCourts.js'
import {table,displayVase,porcelain,books,cabinets} from './cabinet.js'
import {armchair,screen,calligraphy} from './studio.js'
import {painting,openBook} from './handscrolls.js'
import {carpet} from './wool.js'
import {incense} from './bronzes.js'
import {cloudSteps} from './cloudSteps.js'
import * as S from './surfaces.js'

const X=600,Z=923.7,chi=.32
const width=12*chi,bright=13*chi,porch=6*chi
const H=12*chi,top=5.177,floor=2.502,base=.884,y=Y+base
const edge=bright/2,A=edge+width*3,B=9*chi
const arch=edge+width,W=A+porch,D=B+porch
const rear=12.8*chi,F=rear+B
const columns=[-A,-arch-width,-arch,-edge,edge,arch,arch+width,A]
const returns=[-D,-B,0,B,D]
const pair=[-1,1]
const axis=7.878,wStair=1.729,left=axis-wStair*.5,right=axis+wStair*.5,
      upper=-1.217,lower=1.673
const jade=0x24534a,oak=0x7b4629
const stack=g=>books(g,5,832)
const eastStack=g=>books(g,4,23)
function chamberFittings(g){
 // A clear line of sight from the stairs below to the suspended gallery.
 g.at(0,.085,-.377,0,()=>{
    carpet(g,0,0,.0,4.087,3.258,S.Kang,true,.025)
    g.at(0,.001,0,0,()=>table(g,0,0,2.471,1.129,.847,false,[4,0,.032,-.015,1]))
    g.stamp(calligraphy,0,.849,.032,-.015,37,1)
    g.at(0,.005,-1.014,0,()=>armchair(g))
 })
 g.at(0,.073,-2.274,0,()=>screen(g,4.433,2.067,6,S.Handscroll+2))
 for(const s of pair){
    displayVase(g,s*2.791,.072,-1.876,1.039,1.071,s===1?1:0)
    g.at(0,.07,0,0,()=>{
       table(g,s*4.723,-.47,1.145,.917,.896,true)
       if(s>0)g.at(s*4.723,.896,-.47,0,()=>incense(g,.28,true))
       else porcelain(g,s*4.723,.896,-.47,.901,1)
    })
    lamp(g,s*3.437,top-.42,.247,.34,true)
 }
 // Low rooms below the loft. Light reaches the bed from the two
 // opposite walls. Its long axis leaves a clear path round the end.
 g.at(-12.491,.069,0,PI/2,()=>daybed(g))
 g.stamp(cabinets[0],-8.661,.073,-2.296,0,42,.721,.67,.794)
 g.at(12.379,.069,0,-PI/2,()=>{
   table(g,0,0,3.077,.921,.786)
   g.stamp(openBook,-.164,.787,0,.018,23,1)
   g.stamp(stack,.994,.791,.04,.128,21,.692)
 })
 g.stamp(cabinets[3],10.648,.073,-2.307,0,41,.649)
 // Above, leave the centre of the gallery and both landings free.
 g.at(0,floor+.009,0,0,()=>{
    for(let s of pair){
       table(g,s*12.733,0,.87,2.677,.719)
       g.stamp(s===1?eastStack:stack,s*12.72,.731,-.574,.398*s,23,.967)
       porcelain(g,s*12.78,.72,.691,.773,1,.346)
       lamp(g,s*11.717,2.277,-.987,.217)
    }
    g.at(-9.873,0,1.786,PI,()=>{
       table(g,0,0,2.366,.783,.759)
       g.stamp(openBook,0,.76,0,.023,23,.853)
    })
    g.stamp(cabinets[2],-9.613,0,-2.297,0,38,.709)
 })
}
function bayRow(g,back){
 for(let i=0;i<7;i++){
   const x=columns[i],l=columns[i+1]-x
   const centre=i>=2&&i<=4
   if(centre&&back)continue
   g.at(x+.5*l,0,0,0,()=>{
      if(!centre){
        greenBay(g,l,floor-.163,{n:3})
        g.box(0,floor-.114,0,l,.423,.243,jade,S.Coating)
        g.at(0,floor-.016,0,0,()=>greenBay(g,l,top-floor+.041,{n:4}))
      }else{
        greenBay(g,l,3.431,{door:true,n:4,open:i===3,rich:true})
        g.box(0,4.283,0,l,1.759,.206,jade,S.Coating)
        for(let s of pair)g.at(0,3.431,s*.128,s===1?0:PI,()=>{
           g.panel(0,.381,0,l-.228,.682,0xe4d1ae,S.Check,6,2)
           g.box(0,.844,0,l,.212,.152,0xffdfac,S.GardenBeam)
        })
      }
   })
 }
 for(let u of columns){
   if(back&&(u===-edge||u===edge))continue
   pillar(g,u,0,top-.063,.187,RED)
 }
}
function partition(g,side){
 const under=floor-.213
 for(let sign of pair){
   const w=B-.962,x=(.962+.5*w)*sign
   g.box(x,under*.5,0,w,under,.135,0x653625,S.Wood)
   for(let s of pair)g.at(x,0,.072*s,s===1?0:PI,()=>{
      g.panel(0,1.282,0,w-.058,1.802,0xf0daaf,S.Check,3,4)
      g.box(0,.372,.014,w,.088,.086,jade,S.Coating)
      g.box(0,.167,.017,w,.262,.03,0xf7ce93,S.Handscroll+(sign>0?1:0))
   })
   g.box(.974*sign,under*.5,0,.132,under,.21,OXBLOOD,S.Coating)
 }
 g.box(0,under-.063,0,2.026,.186,.192,0xf4cd8e,S.LotusBeam)
}
function inside(g){
 if(g.far)return
 g.box(0,.033,0,A*2,.071,B*2,0x98613e,S.Plank)
 g.box(0,top+.092,0,A*2+.366,.19,2*B+.426,0x503121,S.Wood)
 coffer(g,A*2,B*2,top+.499,8,false)
 for(let side of pair){
   g.at(0,0,B*side,side<0?PI:0,()=>bayRow(g,side<0))
   g.at(side*A,0,0,side*PI/2,()=>{
     g.box(0,.5*top,0,B*2,top,.281,0xa33823,S.Wood)
     for(let p of pair){
       g.box(p*B*.5,2.461,.135,B-.151,4.738,.046,0x7a1f18,S.Coating)
       g.box(p*B*.5,2.461,-.141,B-.161,4.772,.036,0xc9b595,S.Limewash)
     }
     g.box(0,top*.5,.151,.147,top,.173,RED,S.Coating)
   })
   g.box(arch*side,floor-.177,0,.233,.413,2*B,0xeecb98,S.GardenBeam)
 }
 g.at(-arch,0,0,PI/2,()=>partition(g))
 g.at(arch,0,0,-PI/2,()=>{
    // Leave a second passage at the foot and head of the stair.
    g.box(.11,1.147,0,1.978,2.253,.126,0xad8757,S.SixPetals)
    g.box(.121,.262,0,2.028,.451,.171,jade,S.Coating)
    for(let t of [-.902,1.111])g.box(t,1.157,0,.143,2.268,.172,RED,S.Coating)
 })
 for(let b of decks)deck(g,...b,floor)
 if(g.near){
    for(let sign of pair){
      // Painted lower faces of the joists supporting the gallery.
      g.box(sign*arch,floor-.271,0,.251,.157,2*B,0xffebd0,S.LotusBeam)
      g.box(0,floor-.263,sign===1?upper:-B,2*arch,.204,.233,0xffeabc,S.GardenBeam)
    }
    g.box(0,floor-.367,upper,2*arch,.035,.255,0xa6723b,S.Bronze)
    g.box(0,floor-.392,upper,2*arch,.034,.146,OXBLOOD,S.Wood)
 }
 timberStair(g,axis,.056,upper,lower,wStair,floor-.058,15)
 chamberFittings(g)
}
const decks=[[-A,-arch,-B,B],[-arch,arch,-B,upper],[arch,left,-B,B],[right,A,-B,B],
  [left,right,-B,upper],[left,right,lower,B]]
function northRoom(g){
 // The rear chamber is joined directly to the main hall. Low screens
 // to either side leave an unobstructed view through the centre bay.
 const d=F-B
 for(let u of [-arch,-edge,edge]) {
    const l=u===-edge?bright:width
    g.at(u+l/2,0,-F,PI,()=>greenBay(g,l,3.372,{n:3}))
 }
 for(let s of pair){
   g.at(s*arch,0,-(F+B)*.5,s*PI/2,()=>{
     greenBay(g,d,3.372,{n:4})
     g.box(0,3.417,0,d,.238,.351,0xf1e5c9,S.LotusBeam)
   })
   for(let x of [edge,arch])pillar(g,x*s,-F,3.587,.163,RED)
   g.at(edge*s,0,-B,0,()=>pillar(g,0,0,top-.18,.181,RED))
 }
 const half=arch+porch,v=F+porch
 g.at(0,0,-v,PI,()=>arcade(g,[-half,-arch,-edge,edge,arch,half],3.61))
 for(let s of pair)g.at(half*s,0,-(v+D)*.5,s*PI/2,()=>arcade(g,[-d/2,0,d/2],3.61,null,false))
 g.box(0,3.459,-(v+B)*.5,half*2,.353,v-B,0x643723,S.Wood)
 g.box(0,.031,-(F+B)*.5,2*arch,.073,d,0x996545,S.Plank)
 g.box(0,4.295,-B,arch*2,1.865,.244,jade,S.Coating)
 g.box(0,3.777,-B+.146,arch*2,.624,.139,0xfde4c4,S.GardenBeam)
 if(!g.far){
    g.at(0,0,-(B+F)/2,0,()=>{
      coffer(g,2*arch,d,3.713,3,false)
      for(let s of pair){
         table(g,s*3.981,-.994,2.584,.957,.804)
         porcelain(g,s*4.837,.803,-1.071,.773,0)
         g.stamp(s>0?stack:eastStack,s*3.728,.807,-.872,-.151*s,22,1)
      }
      carpet(g,0,-.437,.087,4.066,2.728,S.Ningxia,false,.026)
      g.at(0,.089,-.787,0,()=>daybed(g))
    })
 }
 g.at(0,0,-B-3.555,0,()=>roof(g,2*half+2.172,7.11,3.609,{style:'juan',rise:2.406,projection:1.086}))
}
function build(g){
 for(let s of pair){
    g.at(s*W,0,0,s*PI/2,()=>arcade(g,returns,H,null,false))
    g.at(0,0,s*D,s<0?PI:0,()=>{
       if(s>0)arcade(g,[-W,...columns,W],H,'九洲清晏',true,true)
       else for(let t of pair)g.at(t*(arch+porch),0,0,0,()=>{
          const middle=width-porch
          const L=W-arch-porch
          arcade(g,t===1?[0,middle,L-porch,L]:[-L,porch-L,-middle,0],H)
       })
    })
    g.box((A+porch*.5)*s,H-.133,0,porch+.202,.202,2*D,0x663c2a,S.Wood)
    g.box(0,H-.148,(B+porch/2)*s,2*A,.212,porch+.148,0x6c3827,S.Wood)
 }
 roof(g,2*W+2.962,2*D+2.962,H,{style:'xieshan',rise:4.049,projection:1.481,col:GREY})
 inside(g)
}

export function privateHall(w){
  const u=y+floor
  const bw=W+.811,bz=D+.935
  w.platform(X,Z,bw*2,bz*2,y,Y-.572,0,S.Fieldstone)
  w.platform(X,Z-(bz+F+porch+.814)*.5,2*(arch+porch+.892),F+porch+.759-bz,y+.004,Y-.531,0,S.Fieldstone)
  cloudSteps(w,X,Z+bz,5.159,y,Y,2.206)
  cloudSteps(w,X,Z-(F+porch+.814),4.834,y,Y,2.234,PI,691)
  w.reserve(X,Z,2*bw+3,2*bz+3)
  w.roofs.push({x:X,y,z:Z,w:2*W+2.66,d:2*D+2.66,a:0,lit:.934,col:GREY,
     inside:[A,floor,B,bright],loft:[floor,top-floor]})
  w.roofs.push({x:X,y,z:Z-(F+B)*.5,w:2*arch+4.48,d:7.577,a:0,lit:.69,col:GREY,inside:[arch,3.279,(F-B)/2,bright]})
  const posts=w.localParts(X,Z,0,y-.138,5.422)
  const low=w.localParts(X,Z,0,y-.142,2.392)
  const high=w.localParts(X,Z,0,u-.154,2.77)
  for(let s of pair){
     for(let x of [-W,...columns,W])if(s>0||Math.abs(x)>arch)posts(x,D*s,.367,.367,0,true)
     for(let z of [-B,0,B])posts(W*s,z,.357,.357,0,true)
     for(let z of [-F-porch,-D-rear*.5,-D])posts(s*(arch+porch),z,.37,.37,0,true)
     for(let x of [arch,edge])posts(x*s,-F-porch,.373,.373,0,true)
     posts(s*A,0,.32,2*B)
     posts(s*(A+1.737)/2,B,A-1.737,.209)
     posts(s*1.855,B-.462,.354,1.052)
     posts(s*(A+arch)/2,-B,A-arch,.266)
     posts(arch*s,-(F+B)*.5,.246,F-B)
     posts(edge*s,-B,.37,.37,0,true)
     low(s*2.79,-1.876,.633,.633)
     low(s*4.723,-.47,1.145,.917)
     low(s*3.981,-(F+B)*.5-.994,2.584,.958)
     low(-arch,1.921*s,.196,1.964)
     high(s*12.733,0,.87,2.677)
  }
  low(-8.661,-2.296,3.162,.691)
  low(10.648,-2.307,2.772,.684)
  low(-12.491,0,1.36,2.954)
  low(arch,.11,.17,2.139)
  low(12.379,0,.922,3.077)
  low(0,-2.274,4.422,.4)
  low(0,-.377,2.478,1.129)
  low(0,-1.391,.618,.541)
  low(0,-(F+B)*.5-.787,2.954,1.348)
  posts(0,-F,2*arch,.282)
  high(-9.873,1.786,2.366,.783)
  high(-9.613,-2.297,3.083,.659)
  high(0,-B,2*arch,.261)
  for(let [a,b,c,d] of decks)w.walk(X+(a+b)*.5,Z+(c+d)*.5,b-a,d-c,u,0,true)
  w.walk(X+axis,Z+(upper+lower)/2,wStair,lower-upper,t=>y+.058+(floor-.058)*(1-t))
  const rail=(x1,z1,x2,z2)=>railingLine(w,X+x1,Z+z1,X+x2,Z+z2,u,1.739)
  for(let x of [left,right]){
    w.localParts(X,Z,0,y-.14,floor+1.224)(x,(upper+lower)/2,.15,lower-upper+.014)
    rail(x,upper,x,lower)
  }
  rail(left,lower,right,lower)
  for(let s of pair)rail(arch*s,upper,arch*s,B)
  rail(-arch,upper,arch,upper)
  w.draw(X,y,Z,0,build)
  w.draw(X,y,Z-(F+B)*.5,0,g=>g.at(0,0,(F+B)*.5,0,()=>northRoom(g)))
}
