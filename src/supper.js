// Fengsan Wusi. The 1783 service list distinguishes seven tall dishes
// from the four rows of eight on the sovereign's table. Six high tables
// to the sides are each laid for two. We show the empty vessels, before
// service. The arrangement and the profile of each piece are interpretive.
import {sin,cos,round,TAU,PI,random,min,max,tint} from './math.js'
import * as S from './surfaces.js'
import {collar} from './bronzes.js'
import {project,shadowed} from './contact.js'
import {table,porcelain,brass} from './cabinet.js'
const two=[-1,1]
const width=[1.928,2.758],depth=[1.146,1.419],top=[.842,.891]
const jade=0xdeeadb,plum=0x56263b
function dinner(g,x,z,mode,stone,low,n){
 const plate=mode>1,foot=mode===1
 const f=foot?.092:plate?.011:.017
 const h=plate?.026:.078
 const r=[.099,.103,.104,.073][mode]
 const p=r*(plate?.465:.381)
 const y=h+f
 const mat=stone?S.JadeCup:S.Aubergine
 const facing=stone?jade:plum
 const profile=[
   [0,p*.94],[.0011,p],[.0043,p],
   ...(foot?[[.008,p*.89],[.014,.026],[.019,.018],[.027,.014],[.069,.016],[.078,.02],[.081,.029]]:[]),
   [f-.003,p-.0021],[f,p],
   [f+h*.057,r*.492],[f+h*.167,r*.628],[f+h*.337,r*.748],
   [f+h*.592,r*.864],[y-.006,r*.961],
   [y-.002,r*.993],[y-.0008,r],[y+.0001,r*.993],[y,r-.003],
   [y-.007,r*.925],[f+h*.593,r*.829],[f+h*.337,r*.697],
   [f+h*.214,r*.567],[f+h*.156,r*.441],[f+h*.119,r*.356],[f+h*.114,0]]
 const simple=[profile[0],profile[foot?10:4],profile[foot?12:7],[y,r],[y,r-.006],[f+.013,p],[f+.01,0]]
 g.lathe(x,z,low?simple:profile,facing,mat,n)
 if(!stone&&!low){
    g.at(x,0,z,0,()=>collar(g,y-.0024,r-.0009,.00126,brass,n))
    g.lathe(x,z,[[f+.001,p+.002],[f+.0024,p+.004]],0xb5924c,S.Bronze,n)
 }
}
function blossom(g,y,r,n){
 // Folded silk flowers set above the stem cups.
 for(let k=0;k<(n>5?3:1);k++){
   const count=7-k
   for(let j=0;j<count;j++)g.at(0,y,0,j*TAU/count+k*2.322,()=>{
     const c=tint(k==2?0xe2812c:k===1?0xeeb040:0xefc46e,.841+.15*r())
     const end=.067-.009*k+r()*.008
     const high=.049+.021*k+r()*.018
     g.patch(n,n,(u,v)=>{
        const a=(2*u-1)
        const width=(.007+.028*sin(PI*v*.92))*a
        const curl=.016*a*a*v+.004*cos(u*14)*v**5
        return [width,high*v+curl-.021*v**4,end*(sin(1.134*v)-.134*(v**6))]
     },c,S.Cloth,1,1,(u,v)=>.517+.475*v)
   })
 }
 g.orb(0,y+.058,0,.019,.022,.019,0xd59738,S.SilkSeat,n+4,n)
}
function highDish(g,x,z,stone,r,low){
 dinner(g,x,z,1,stone,low,low?10:38)
 g.at(x,.102,z,TAU*r(),()=>{
   if(low){g.orb(0,.171,0,.073,.116,.073,0xb69a49,S.SilkSeat,7,5);return}
   g.lathe(0,0,[[.0,.021],[.05,.012],[.076,.016],[.09,.008],[.167,.006],[.17,.022],
    [.176,.022],[.178,.011]],brass,S.Bronze,16)
   for(let j=0;j<6;j++)g.at(0,0,0,j*TAU/6,()=>{
      const H=.061+.093*r()
      g.patch(6,9,(u,t)=>{
        const p=2*u-1,b=t**1.441
        return [.019*p*sin(t*PI),.047+H*t+.013*p*p*sin(PI*t),.014+.082*sin(1.817*b)]
      },tint(0x445c2e,.933+.344*r()),S.Cloth,1,1,(u,t)=>.692+.298*t)
   })
   blossom(g,.165,r,7)
 })
}
function silver(g,x,z,s,low){
 g.at(x,.006,z,.028*s,()=>{
   g.box(0,0,0,.266,.009,.096,0xc6ac7f,S.Brocade)
   g.box(0,.007,0,.256,.006,.071,0xe6d9bf,S.SilkSeat)
   g.box(.042,.012,0,.014,.014,.074,brass,S.Bronze)
   for(let j of two)g.rod([-.119,.017,.01*j],[.121,.023,.01*j],.0026,.0047,0x4f2018,low?5:12,S.Zitan)
   if(low)return
   // Ivory-coloured spoons with a concave bowl and a short rising handle.
   g.at(.003,.001,.062,0,()=>{
     g.rod([-.069,.006,0],[-.01,.023,0],.0096,.0087,0xe3ddc9,11,S.WhiteGlaze)
     g.orb(-.069,.006,0,.014,.01,.01,0xe3ddc9,S.WhiteGlaze,12,8)
     g.patch(32,11,(u,v)=>{
       const a=TAU*u
       return [.024+.042*cos(a)*v,.001+.032*v*v,.024*sin(a)*v]
     },0xf1ecda,S.WhiteGlaze)
   })
   for(let j of [-1,1]){
     const k=.081+j*.004
     g.box(k,.014,.003,.002,.025,.037,0xcaa568,S.Bronze)
   }
 })
}
function setting(g,royal,low){
 const r=random(royal?1874:2341)
 const n=low?10:36
 const X=royal?1.137:.754
 const Z=royal?.573:.409
 const count=royal?8:5,rows=royal?4:3
 const pitch=royal?.236:.223
 for(let j=0;j<(royal?7:5);j++){
    highDish(g,(royal?.306:.257)*(j-(royal?3:2)),Z,royal,r,low)
 }
 for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
    const x=(i-(count-1)*.5)*pitch+.008*(r()-.5)
    const z=Z-.232-j*(royal?.226:.209)+.008*(r()-.5)
    dinner(g,x,z,0,royal,low,n)
 }
 for(let s of two){
    for(let j=0;j<(royal?3:2);j++){
       dinner(g,s*X,(royal?.255:.152)-j*(royal?.291:.263),2,royal,low,n)
    }
    for(let k of [0,1])dinner(g,s*(X-(royal?.228:.159)*k),royal?-.556:-.416,3,royal,low,n)
    silver(g,s*(royal?.287:.314),royal?-.587:-.458,s,low)
 }
}
// Use a reduced mesh outside the dining room. Each change of detail
// preserves the centres, heights and silhouettes of the rows of vessels.
const sets=[0,1].map(i=>{
   const fine=shadowed(i?'royal':'place',g=>setting(g,i,false),.181,[[10+i]],true)
   const low=g=>setting(g,i,true)
   fine.level=d=>d<7.962?fine:low
   return fine
})
function valance(g,i){
 const W=width[i],D=depth[i]
 const drop=i?.358:.567
 const base=i?0xc59138:0xd2a359
 for(let j=0;j<4;j++)g.at(0,0,0,PI*j/2,()=>{
    const w=j%2?D:W,d=(j%2?W:D)*.5
    const folds=round(w/.116)
    const sample=(u,v,layer=0)=>{
        const ph=TAU*(folds*u+.087*sin(u*29+v*2.848)+.037*v*cos(23*u))
        const t=.032+.024*layer+.024*v
        const f=cos(ph)-.346*sin(2*ph)-.1*sin(3*ph)
        const lap=.022*sin(17*u+j)+.013*cos(28*u+2*ph*.079)
        const y=-(v*(drop+.017*sin(u*39)+lap+.014*f)*(layer?.422:1))+.008*layer
        const hem=.032*v*sin(18*u+.318*j)
        const end=max(0,1-min(u,1-u)*w*9)
        const edge=.005+.006*layer+.059*v*v
        const a=y*(1-end)+end*(.008*layer-v*(drop+.029)*(layer?.422:1))
        const along=(w+2*edge)*(.5-u)
        const face=.007+layer*.007+hem*v+t*v+.018*f*(.241+.759*v)
        return [along,a,d+face+(edge-face)*end]
    }
    for(let k=0;k<2;k++){
       const at=(u,v)=>sample(u,v,k)
       g.patch(g.near?folds*13:10,g.near?10:2,at,k?0x8d2819:base,k?S.Felt:S.SilkSeat,folds/4,1,
         (u,v)=>.663+.248*v)
       if(g.near)for(let edge of [.089,.936,1]){
         const line=[]
         for(let j=0;j<=folds*13;j++)line.push(at(j/(folds*13),edge))
         g.pipe(line,edge===1?.0031:.0021,k?0xcf9956:0x96482a,5,S.Cloth)
       }
    }
 })
}
export function highTable(g,royal=false){
 const i=royal?1:0,W=width[i],D=depth[i],H=top[i]
 table(g,0,0,W,D,H,royal)
 g.at(0,H+.009,0,0,()=>{
   valance(g,i)
   g.box(0,-.004,0,W+.007,.013,D+.007,0xb78c4a,S.SilkSeat)
   g.box(0,.004,0,W-.033,.008,D-.039,0x8b2520,S.Cloth)
   const w=W-.034,d=D-.04
   g.at(0,.009,0,0,()=>{
     g.face([-w/2,0,d/2],[w/2,0,d/2],[w/2,0,-d/2],[-w/2,0,-d/2],royal?0x922720:0x802316,S.Cloth)
     if(g.near)project(g,10+i)
     g.stamp(sets[i],0,0,0,0,41,1)
     if(royal)for(let s of two)porcelain(g,1.158*s,0,.539,.391,1,.17*s)
   })
 })
}
