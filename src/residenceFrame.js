// A sash pivots about a vertical pin just inside the jamb. Both faces
// carry the lattice independently, leaving the sheet of silk between.
import {PI,abs,sin,cos,round} from './math.js'
import {muntins} from './muntins.js'
import {pull} from './joinery.js'
import {support} from './braces.js'
import {pillar,plaque,lamp} from './buildings.js'
import {RED,OXBLOOD} from './roof.js'
import * as S from './surfaces.js'

const sides=[-1,1]
const green=0x216356,bamboo=0x30755d,dark=0x194d47,metal=0xb18950
function jadeLeaf(g,door,elaborate,fine){
 const y=door?-.103:-.388
 const h=y+.5
 for(let side of sides){
    const U=side*.449
    g.box(U,0,0,.096,.996,.104,green,S.Coating)
    g.box(0,side*.477,0,.804,.046,.099,dark,S.Coating)
 }
 g.box(0,y-.003,0,.82,.032,.106,bamboo,S.Coating)
 g.box(0,h/2-.5,0,.807,h-.009,.057,dark,S.Coating)
 for(let s of sides)g.at(0,0,0,s>0?0:PI,()=>{
   muntins(g,y+.012,.456,elaborate?2:1,fine,dark)
   for(let t of sides){
     g.box(t*.398,.003,.046,.028,.936,.026,bamboo,S.Coating)
     if(fine){
       g.box(t*.484,0,.056,.009,.978,.009,metal,S.Bronze)
       g.box(t*.411,0,.057,.007,.977,.007,dark,S.Coating)
     }
   }
   if(door){
     for(let Y of [-.198,-.387]){
        g.box(0,Y,.04,.791,.034,.046,green,S.Coating)
        if(fine)g.box(0,Y,.064,.772,.004,.006,metal,S.Bronze)
     }
     for(let [Y,H,T] of [[-.156,.061,S.GreenVine],[-.29,.156,S.Flower],[-.431,.058,S.GreenVine]]){
        g.panel(0,Y,.033,.751,H,T===S.Flower?0xd4bc91:0xe6d3af,T)
        if(fine)for(let k of sides)g.box(0,Y+k*H*.5,.035,.765,.006,.021,metal,S.Bronze)
     }
   }else g.panel(0,-.436,.037,.767,.058,0xded0ab,S.GreenVine)
 })
}
const screens=Array.from({length:4},(_,i)=>{
 const fine=g=>jadeLeaf(g,i%2,i>=2,true),simple=g=>jadeLeaf(g,i%2,i>=2,false)
 fine.level=d=>d<(i>=2?7.18:9.71)?fine:simple
 return fine
})
function leaf(g,x,y,z,angle,w,h,door,rich,handle=0){
 const code=(rich?2:0)+(door?1:0)
 g.at(x,y+h*.5,z,angle,()=>{
   if(!g.near){
     g.box(0,0,0,w*.981,h,.115,green,S.Coating)
     const a=door?.184:.033
     for(let s of sides)g.at(0,a*h,.061*s,s<0?PI:0,()=>{
        const k=g.count
        g.panel(0,0,0,w*.789,h*(door?.551:.834),0xdbc6a1,S.Rhombus,2,5)
        for(let j=k;j<g.count;j++)g.uv[j*3]+=32
     })
     return
   }
   // The backing transmits light to the irradiance volume during
   // construction. Its outline is hidden by the framed paper in use.
   g.panel(0,(door?.18:.038)*h,0,.806*w,h*(door?.575:.849),0xe6dcc2,S.Silk)
   g.box(0,h*(door?-.306:-.443),0,w*.966,h*(door?.382:.105),.043,dark,S.Coating)
   g.stamp(screens[code],0,0,0,0,166,w,h,1)
   if(handle)for(let s of sides)g.stamp(pull,handle*w*.321,-h*.141,s*.057,s<0?PI:0,23,.96)
 })
}

export function greenBay(g,width,height,{door=false,open=false,n=4,rich=false}={}){
 const sill=door?.136:.759,H=height-sill-.239
 const l=width-.264,w=l/n
 g.box(0,sill*.5,0,width-.127,sill,.166,door?OXBLOOD:dark,S.Coating)
 g.box(0,sill-.016,0,width-.114,.108,.233,green,S.Coating)
 g.box(0,height-.118,0,width,.252,.216,dark,S.Coating)
 for(let s of sides){
    g.box(s*(width*.5-.109),height*.5,0,.067,height,.182,green,S.Coating)
    if(!g.far)g.box(0,height-.129,s*.115,width-.155,.144,.041,0xecdfb4,S.GreenVine,1,true)
 }
 if(!door&&g.near)for(let s of sides)g.at(0,.348,.084*s,s<0?PI:0,()=>{
    g.panel(0,0,0,width-.217,.486,0x467263,S.Relief,2,1)
    g.box(0,-.247,0,width-.138,.106,.161,0x867d6f,S.Stone)
    g.box(0,.264,0,width-.138,.081,.097,green,S.Coating)
    for(let i=1;i<n;i++)g.box(l*(i/n-.5),0,.034,.071,.553,.087,bamboo,S.Coating)
 })
 if(!open){
    for(let j=0;j<n;j++){
       const t=j+.5-n*.5
       leaf(g,w*t,sill,0,0,w,H,door,rich,door&&abs(t)<.75?-2*t:0)
    }
 }else for(let s of sides){
   const a=-s*1.507
   for(let i=0;i<2;i++){
     const u=(l*.5-.052-.136*i-.5*w*cos(a))*s,v=.05+s*.5*w*sin(a)
     leaf(g,u,sill,v,a,w,H,true,rich,i?-s:0)
   }
   if(g.near)for(let y of [.401,1.503,H-.158]){
     g.box((l*.5-.056)*s,y,.035,.174,.058,.095,0xb58b51,S.Bronze)
   }
 }
}
// An eave with a non-uniform bay schedule. At the short ends two posts
// in the return are shared with the transverse eaves.
export function arcade(g,axes,h,label=null,ends=true,lanterns=false){
 const L=axes.at(-1)-axes[0],center=(axes[0]+axes.at(-1))/2
 g.box(center,h-.357,0,L+.316,.671,.362,OXBLOOD,S.Coating)
 if(g.far)return
 g.box(center,h-.067,0,L+.537,.199,.445,0xeedbc7,S.LotusBeam)
 g.box(center,h-.616,0,L+.487,.139,.384,RED,S.Coating)
 g.box(center,h-.701,0,L+.428,.038,.339,0xb68a4e,S.Bronze)
 for(let i=0;i<axes.length;i++){
   const x=axes[i],end=!i||i===axes.length-1
   if(ends||!end)pillar(g,x,0,h-.25,.184,RED)
   if(i>0){
     const u=axes[i-1],m=(x+u)/2,w=x-u
     for(let side of sides)g.at(m,h-.346,.188*side,side<0?PI:0,()=>{
       g.panel(0,0,0,w-.192,.366,0xf6ebd9,w>3?S.GardenBeam:S.Beam)
       g.box(0,-.193,0,w-.138,.023,.061,bamboo,S.Coating)
     })
     if(g.near&&w>2.04){
        support(g,u,h-.674,0,1,w,.184,true)
        support(g,x,h-.674,0,-1,w,.184,true)
     }
   }
   if(lanterns&&abs(abs(x)-5.92)<.062)lamp(g,x*.906,h-.668,.173,.259,true)
 }
 if(label)plaque(g,label,center,h-.681,.303,3.474,true)
}
