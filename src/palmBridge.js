import {palmCrown} from './palmRoof.js'
import {rake} from './slopingGallery.js'
import {PI,hypot,mix,random,tint,round} from './math.js'
import {ashlar} from './quay.js'
import {ground as Y} from './world.js'
import * as S from './surfaces.js'

const X=872.464,Z=696.482,H=4.253,R=3.238,L=9.226
const pair=[-1,1],green=0x386c54,deep=0x274c41,black=0x362c20,ochre=0xb69048
const width=2.684
function post(g,x) {
  g.box(x,.473,0,.137,.996,.137,green,S.Coating)
  if(g.far)return
  g.box(x,.931,0,.159,.033,.162,deep,S.Coating)
  g.box(x,.03,0,.176,.081,.176,deep,S.Coating)
  g.lathe(x,0,[[.95,.083],[.974,.093],[1.016,.061],[1.049,.073],[1.076,.07],
   [1.125,.054],[1.16,.015],[1.161,0]],green,S.Wood,g.near?13:7)
  g.box(x,.963,0,.16,.024,.165,ochre,S.Bronze)
  if(!g.near)return
  for(const s of pair)for(const y of [.183,.753])g.orb(x,y,s*.066,.018,.018,.009,black,S.Bronze,9,6)
}
function rail(g,length,step=1.8,bench=false,start=true,last=true) {
  const m=Math.max(1,round(length/step)),w=length/m
  const y=bench?.398:.149
  g.box(length/2,.811,0,length,.074,.121,green,S.Coating)
  for(let i=0;i<=m;i++)if(!((!i&&!start)||(i===m&&!last)))post(g,i*w)
  if(g.far)return
  g.box(length/2,.732,0,length,.083,.084,deep,S.Coating)
  g.box(length/2,.696,0,length,.024,.093,ochre,S.Bronze)
  g.box(length/2,y,0,length,.081,.091,deep,S.Wood)
  g.box(length/2,.868,0,length,.046,.101,green,S.Coating)
  if(bench){
    g.box(length/2,.432,-.228,length,.086,.464,0x72604a,S.Plank)
    g.box(length/2,.367,-.36,length,.058,.109,deep,S.Coating)
  }
  for(let j=0;j<m;j++){
    const x=w*(j+.5),h=.687-y
    for(let s of pair) {
     g.box(x+s*.24*w,.5*h+y,0,.038,h,.048,green,S.Coating)
     if(bench)g.box(x+s*.34*w,.212,-.213,.143,.421,.301,deep,S.Coating)
    }
    if(!g.near)continue
    for(let s of pair){
      for(let k of pair){
        const at=x+s*w*.397
        g.box(at,.51*h+y+k*.27*h,0,.184*w,.032,.031,green,S.Wood)
        g.box(at-.091*w*s,.51*h+y+k*.154*h,0,.034,.234*h,.031,green,S.Wood)
        const end=[x+s*w*.229,y+.5*h,0]
        g.rod([x,y+(.5+.407*k)*h,0],end,.021,.021,green,6,S.Wood)
      }
      const at=y+.5*h
      g.rod([x,at+.024*s,0],[x,at+s*.453*h,0],.018,.023,green,8,S.Coating)
      for(let q of pair){
        const vine=[]
        for(let i=0;i<16;i++){
          const u=i/15
          vine.push([x+w*s*(.026+.121*u),at+q*h*(.063+.12*Math.sin(u*PI)),.002])
        }
        g.pipe(vine,.012,green,6,S.Coating)
      }
      if(s>0)g.orb(x,at,0,.054,.327*h,.034,ochre,S.Bronze,13,8)
    }
  }
}
function floor(g,w,d,ramp=false) {
 const n=g.near?round(d/.247):1
 const rng=random(ramp?121:371)
 for(let j=0;j<n;j++){
   const z=d*((j+.5)/n-.5)
   const tone=tint(ramp?0xab855a:0x9b7751,.912+.153*rng())
   g.box(0,-.066,z,w,.132,d/n-.004,tone,S.Plank)
   if(!g.near)continue
   if(ramp&&j%2===1)g.box(0,.019,z,w-.281,.045,.067,0x64452f,S.Wood)
   for(let s of pair)for(let q of pair)g.post(s*(w/2-.298),-.003,z+q*.078,.011,.007,black,S.Bronze,7,.008,.853,true)
 }
 g.box(0,-.174,0,w-.051,.086,d,0x59402f,S.Plank)
}
function stage(g){
 floor(g,2*R,2*R)
 palmCrown(g)
 for(let s of pair)g.at(0,0,0,s>0?0:PI,()=>{
   g.box(0,-.348,R-.047,2*R+.11,.328,.294,deep,S.Wood)
   g.box(R-.132,-.327,0,.337,.343,2*R+.08,deep,S.Wood)
   g.box(0,-.251,R+.096,2*R+.357,.032,.022,ochre,S.Bronze)
   g.at(-R+.087,0,R-.084,0,()=>rail(g,R-width/2-.166))
   g.at(width/2+.079,0,R-.084,0,()=>rail(g,R-width/2-.166))
   g.at(R-.087,0,R-.084,PI/2,()=>rail(g,2*R-.168,1.92,true,false,false))
   if(!g.far){
     g.box(R,-.179,0,.283,.076,2*R+.339,0xb4aa8d,S.Stone)
     for(let r of pair)g.box(2*r,-.184,R,.246,.205,.273,0x3d5445,S.Coating)
   }
 })
}
function structure(g){
   const buff=0xb5b2a5
   // A pair of broad stone piers and smaller supports under the flights.
   for(const s of pair){
      g.at(0,0,s*2.592,0,()=>{
        ashlar(g,(H-1.123)/2,6.184,H+.141,1.276,buff,.884)
        ashlar(g,H-.576,6.356,.291,1.527,0xc4c0af,1,true)
        ashlar(g,.213,6.392,.232,1.62,0x959285,.918,true)
        ashlar(g,-.253,6.448,.767,1.686,0x837d6d,.847,true)
      })
      g.at(0,H,s*R,s>0?0:PI,()=>{
        const k=(Y-H)/L
        rake(g,k,()=>{
          g.at(0,0,L*.5,0,()=>floor(g,width+.287,L,true))
          for(let side of pair){
            g.box(side*width*.5,-.267,L*.5,.234,.295,L,0x64402e,S.Wood)
            g.at(side*width*.5,0,.005,-PI*.5,()=>rail(g,L))
          }
          g.box(0,-.289,L*.5,.313,.244,L,0x56402e,S.Wood)
        },g.rot-PI/2)
        if(!g.far)for(let i=1;i<3;i++){
          const z=L*i/3,h=H+k*z-.42
          for(let q of pair){
            const x=width*.448*q
            g.box(x,-H+(h-.776)*.5,z,.367,h+.776,.432,0xa9a193,S.Stone)
            g.box(x,-H+.113,z,.593,.394,.598,0x8a8674,S.Stone)
            g.rod([x,-H+h-.75,z],[x,k*z-.89,z+1.516],.099,.102,0x594331,7,S.Wood)
          }
          g.box(0,k*z-.53,z,width+.45,.297,.448,0xb4a999,S.Stone)
        }
      })
   }
}
export function palmBridge(w){
 w.inlet(879,696.46,47.6,6.526)
 w.flat(X,Z-L-R-1.573,8.58,5.953,Y,0,false)
 w.flat(X,Z+L+R+1.728,9.73,8.18,Y,0,false)
 w.walk(X,Z,2*R,2*R,H)
 w.reserve(X,Z,8.643,2*(L+R)+1.8)
 w.roofs.push({x:X,z:Z,w:8.367,d:8.367,y:H,col:0x887154})
 const part=w.localParts(X,Z,0,Y-.242,H-Y+1.326)
 for(let q of pair){
   const z=Z+q*(R+L*.5)
   w.walk(X,z,width+.228,L,t=>q>0?mix(H,Y,t):mix(Y,H,t))
   w.edges.push({x1:X,z1:Z+q*R,x2:X,z2:Z+q*(R+L),w:width,wood:true,y:Y})
   part(q*(R-.195),0,.614,2*R)
   for(let s of pair){
      part(q*width*.5,z-Z,.139,L+.134)
      part(s*(width/2+R)*.5,q*(R-.084),R-width*.5,.156)
      part(q*2.354,s*2.354,.419,.419,0,true)
   }
 }
 w.draw(X,H,Z,0,stage)
 w.draw(X,0,Z,0,structure)
}
