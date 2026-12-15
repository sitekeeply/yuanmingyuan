// Ruyiguan. A full-size excerpt of the Met pen drawing lies across
// the long table. The tools and arrangement are a conjectural workshop.
import {project,shadowed} from './contact.js'
import {PI,TAU,sin,cos,random,abs,mix} from './math.js'
import {table,cabinets,porcelain,displayVase,books,brass,zitan,dark} from './cabinet.js'
import {painting} from './handscrolls.js'
import {thrown,collar} from './bronzes.js'
import * as S from './surfaces.js'
const shell=0xe2d0ac,ivory=0xe1d1ab,pale=0xe4edef,blue=0x284878
const sides=[-1,1], black=0x322721
function drawing(g,detail){
 const roll=.752,depth=.978
 const fall=(x,z)=>.007
   +(.0012*sin(18.2*z+13.11*x)+.0021*sin(34.61*x+1.44*z)+.0013*cos(43.19*z-13.78*x))*.723
   +.007*Math.exp(-63*(roll-abs(x)))
 g.box(0,.001,0,1.899,.006,1.213,0x38413c,S.Cloth)
 project(g,1,g.count-8,g.count-4)
 const lift=(u,v)=>{
    const x=2*roll*(u-.5),z=depth*(.5-v)
    return [x,fall(x,z)+.002,z]
 }
 g.patch(detail?142:25,detail?88:15,lift,0xfff7ea,S.Horses,1,1,(u,v)=>
   .976-.424*(Math.exp(-82*u)+Math.exp(-82*(1-u)))-.06*(1-v)**14)
 for(const s of sides){
   const R=s>0?.0274:.0236,x=roll*s,j=.007+R
   g.rod([x,j,-depth/2],[x,j,depth/2],R,R,shell,detail?52:16,S.Cloth)
   for(let t of sides) {
     const z=t*depth/2
     g.orb(x,j,z,R,R,.0009,ivory,S.Cloth,detail?42:16,12)
     g.rod([x,j,z],[x,j,z+.037*t],.011,.01,dark,21,S.Zitan)
     g.rod([x,j,z+.031*t],[x,j,z+.037*t],.0107,.0107,brass,20,S.Bronze)
     g.orb(x,j,z+.038*t,.01,.01,.0036,zitan,S.Zitan,21,9)
     if(!detail)continue
     let curve=[]
     for(let i=0;i<231;i++){
       const a=i*.337,r=mix(.011,R,i/230)
       curve.push([x+cos(a)*r,j+sin(a)*r,z+.0011*t])
     }
     g.pipe(curve,.00031,0xad8e67,3,S.Plain,.756)
   }
   // The bronze weights touch the outer silk just inside the rollers.
   const A=s*.682
   g.at(A,.013,s*.139,s*.026,()=>{
     g.box(0,.0013,0,.027,.007,.28,0x95632a,S.Bronze)
     g.box(0,.0059,0,.022,.003,.261,0x7e5027,S.Bronze)
     if(detail){
       for(let d of sides)g.rod([d*.0094,.007,-.13],[d*.0094,.007,.13],.001,.001,brass,7,S.Bronze)
       for(let i=0;i<5;i++){
         const curve=[]
         for(let t=0;t<=21;t++){
          const a=t*TAU/21
          curve.push([.0064*cos(a),.008,.048*i-.096+.0157*sin(a)])
         }
         g.pipe(curve,.00085,0xb28748,4,S.Bronze)
       }
     }
   })
 }
}
const inks=[0x181717,0x852819,0x275788,0x598979,0xa87136,0x543337,0x8a8374]
function dish(g,id,detail){
 const n=detail?88:23
 const tone=inks[id],clear=S.ClearGlaze
 const baseY=.00736
 const curve=r=>baseY+.0141*Math.pow(r/.06,3.15)
 thrown(g,[[0,.025],[.0018,.027],[.0033,.027],[.0036,.033],
   [.0064,.043],[.0113,.052],[.0156,.059],[.0197,.062]],pale,S.Neck,n,4)
 const course=[[.0196,.062],[.021,.0622],[.0217,.0612]]
 for(let i=0;i<=20;i++)course.push([curve(.06-i*.003),.06-i*.003])
 g.lathe(0,0,course,pale,clear,n)
 collar(g,.0215,.0607,.00057,blue,n,clear)
 const spill=a=>.0431+.003*cos(1.5*id)+.0043*sin(a*2+id)+.002*sin(a*5+2)+.002*cos(id*13+a)
     +.00062*sin(a*13)-.00047*sin(a*19+id)+.00029*sin(27*a)
 const qty=.02535+.00192*sin(id*113.7)+.0027*cos(id*5.71)
 // A slight meniscus rises into a dried tide mark. The inner
 // surface has an upward-facing normal all the way to the centre.
 const film=(a,r)=>Math.max(curve(r),curve(qty))+.00047+
  .00048*Math.exp(-Math.abs(r-qty)*397)+r*.0036*cos(a*5+id)
 g.patch(n,detail?25:6,(u,v)=>{
   let a=u*TAU,r=v*spill(a)
   return [r*cos(a),film(a,r),r*sin(a)]
 },tone,S.InkWash,1,1,(u,v)=>.906+.073*sin(18*u+.919*id)*v-.309*v**16)
 if(!detail)return
 const rng=random(id*635+82)
 for(let j=0;j<3;j++){
   const a=TAU*rng()
   for(let k=0;k<1+3*rng();k++){
     const r=.048+.0064*rng(),A=a+.241*rng()
     const w=.00033+.00141*rng()**1.5
     g.orb(r*cos(A),curve(r)+.00024,r*sin(A),w,.000386,w*(.67+.53*rng()),tone,S.InkWash,11,6)
   }
 }
}
function wash(g,detail){
 const n=detail?56:24
 thrown(g,[[0,.041],[.006,.044],[.009,.041],[.012,.055],[.017,.064],[.022,.072],
   [.029,.076],[.04,.078],[.051,.077],[.067,.071],[.073,.064],[.074,.06]],pale,S.Porcelain,n,2)
 g.lathe(0,0,[[.074,.06],[.075,.059],[.073,.056],[.063,.065],[.05,.072],
   [.031,.071],[.014,.042],[.012,0]],0xbdc7c5,S.ClearGlaze,n)
 g.lathe(0,0,[[.056,.072],[.054,.07],[.054,0]],0x827057,S.InkWash,n,.746)
 collar(g,.074,.061,.0012,brass,n)
}

function implementsOnRack(g,detail) {
 const N=detail?22:9
 const H=.424, A=.192
 // Bent shoulders and a pierced fret rail, with pegs and cord loops.
 for(const s of sides){
   const x=A*s
   g.box(x,.012,0,.039,.024,.153,zitan,S.Zitan)
   g.box(x,.026,0,.024,.013,.126,dark,S.Zitan)
   for(const j of sides)g.orb(x,.023,.054*j,.014,.02,.022,zitan,S.Zitan,13,7)
   const path=[[x,.02,0],[x,.341,0]]
   for(let i=0;i<=14;i++){
     const a=PI*i/28
     path.push([s*(A-.059+.059*cos(a)),H-.059+.059*sin(a),0])
   }
   path.push([0,H,0])
   g.pipe(path,.011,dark,13,S.Zitan)
   if(detail)g.pipe(path.map(([x,y])=>[x,y,.0098]),.0015,0x9f6e3c,5,S.Bronze)
   for(const y of [.078,.331])g.lathe(x,0,[[y-.006,.011],[y-.002,.014],[y+.002,.014],[y+.006,.011]],brass,S.Bronze,16)
 }
 for(const y of [.039,.069])g.box(0,y,0,2*A,.008,.012,dark,S.Zitan)
 for(let i=-4;i<=4;i++)g.pipe([[-.021,.053],[-.021,.041],[.008,.041],[.008,.058],
    [-.009,.058],[-.009,.05],[0,.05]].map(([x,y])=>[.042*i+x,y+.007,0]),.0027,zitan,6,S.Zitan)
 for(let [i,l,r] of [[-2,.275,.0067],[-1,.24,.0058],[0,.317,.0094],[1,.25,.0061],[2,.276,.0073]]){
   const x=i*.052,wood=i===1||i===-2?0x612814:i===2?0xb9854d:0x986137
   g.rod([x,H,0],[x,H,.029],.0026,.0025,brass,13,S.Bronze)
   g.orb(x,H,.031,.004,.004,.004,brass,S.Bronze,14,6)
   g.pipe([[x,.391,.022],[x-.004,H-.003,.022],[x-.002,H+.003,.022],[x+.002,H+.003,.022],
       [x+.004,H-.003,.022],[x,.391,.022]],.0011,i?0x8f6a35:0x852f18,5,S.Cloth)
   const y=.391-l
   const band=(p,q,c,t=S.Wood)=>g.lathe(x,.022,p.map(([f,k])=>[y+l*f,k*r*q]),c,t,N)
   band([[.138,.961],[.14,1.14],[.23,1.083],[.24,1.051],[.921,.951],[1,.9]],1,wood)
   band([[.137,.971],[.145,1.222],[.183,1.12],[.231,1.144],[.237,1.03]],1,black,S.Zitan)
   band([[.923,.971],[.947,1.091],[.989,1.128],[1,.771],[1.006,0]],1,black,S.Zitan)
   for(let a of [.16,.219,.951,.981])band([[a,1.18],[a+.009,1.166]],1,brass,S.Bronze)
   const tip=t=>1.219*sin(2.031*t)**.826
   g.patch(N,detail?23:7,(u,t)=>{
     let a=u*TAU,f=tip(t)*r*(.991+.028*sin(31*a))
     return [x+f*cos(a),y+t*l*.142,.022+f*sin(a)]
   },i===2?0x987e64:i===-2?0x44362e:0xf4dfb9,S.Cloth,1,1,(u,v)=>.183+.807*v**.57,true)
   if(detail){
    const rng=random(729+i)
    for(let k=0;k<61;k++){
      let a=TAU*k/61,end=.186*rng()
      const p=[]
      for(let m=0;m<10;m++){
        let t=mix(end,1,m/9),b=(1-t)*.17+a,f=tip(t)*r*(.981+.065*rng())
        p.push([x+cos(b)*f,y+t*l*.142,.022+sin(b)*f])
      }
      g.pipe(p,.000119,i===-2?0x3d2720:i===2?0x766047:0x99724b,3,S.Plain,.819)
    }
   }
 }
}
function workshop(g,detail){
  g.at(-.015,0,-.012,.017,()=>drawing(g,detail))
  g.at(-1.151,0,-.331,.126,()=>implementsOnRack(g,detail))
  g.at(-1.246,0,.124,-.297,()=>wash(g,detail))
  g.at(-1.077,0,.197,.171,()=>{
    g.lathe(0,0,[[0,.048],[.007,.051],[.012,.047],[.166,.049],[.169,.051],[.172,.049],
      [.169,.043],[.021,.042],[.018,0]],0x865233,S.Wood,42)
    for(let y of [.021,.155])collar(g,y,.049,.0035,dark,39,S.Zitan)
    let rng=random(613)
    for(let i=0;i<11;i++){
      const a=i*2.372,l=.235+.146*rng(),R=l*(.118+.103*rng())
      let k=[0,.019,0]
      for(let [t,r,c,tag] of [[.72,.005,0xc18f59,S.Wood],[.81,.0061,black,S.Zitan],[.833,.006,brass,S.Bronze],
       [.879,.0064,dark,S.Zitan],[.914,.0073,0xbd9569,S.Cloth],[.963,.0043,0x4a3628,S.Cloth],[1,.0001,0x1b1917,S.Cloth]]){
        let q=[R*cos(a)*t,l*t+.019,R*sin(a)*t]
        g.rod(k,q,t===1?.0043:.0059,r,c,detail?14:7,tag)
        k=q
      }
    }
  })
  g.at(1.139,.003,.206,-.214,()=>{
    const R=.159
    g.lathe(0,0,[[0,.211],[.011,.231],[.019,.235],[.021,.234],[.02,.223],[.012,.22],[.012,0]],dark,S.Zitan,96)
    project(g,2,g.count-194)
    collar(g,.019,.232,.0028,brass,56)
    g.at(0,.012,0,0,()=>dish(g,0,detail))
    for(let i=1;i<=6;i++){
      let a=TAU*i/6
      g.at(R*sin(a),.012,R*cos(a),a,()=>dish(g,i,detail))
    }
  })
  g.at(1.167,0,-.277,.115,()=>{
    g.box(0,.015,0,.198,.032,.287,dark,S.Zitan)
    g.box(0,.038,0,.193,.013,.28,0x4c4342,S.Stone)
    g.orb(.003,.044,.057,.058,.003,.059,0x151311,S.InkWash,39,16)
    g.box(.011,.053,-.075,.031,.019,.111,0x211819,S.Zitan)
    for(let i of [-1,1])g.box(.011,.063,-.075+i*.042,.027,.0011,.003,brass,S.Bronze)
    for(let j of sides){
     g.box(j*.093,.047,0,.007,.013,.286,0x473f3b,S.Stone)
     g.box(0,.047,j*.14,.184,.013,.007,0x473f3b,S.Stone)
    }
  })
}
const tools=shadowed('atelier',g=>workshop(g,true),.187,[[0],[1,-.015,-.012,.017],[2,1.139,.206,-.214,.003]],true)
const simplified=shadowed('palettes',g=>workshop(g,false),.187,[],true)
tools.level=d=>d<4.7?tools:simplified
const library=g=>books(g,6,314)
export function atelier(g,w,d,h){
 const A=w*.5
 g.at(0,.071,0,0,()=>{
    table(g,0,0,2.871,1.468,.835,true,[0])
    table(g,0,-1.274,.628,.528,.468)
    if(g.near)g.stamp(tools,0,.836,0,0,31,1)
    for(let s of sides){
      const X=s*A,r=s<0?PI/2:-PI/2
      g.at(X-s*.599,-.001,-.062,r,()=>{
        table(g,0,0,2.869,.792,.84)
        porcelain(g,-.945,.84,0,.642,0)
        g.stamp(library,.76,.841,-.058,-.09,19,1)
      })
      g.stamp(cabinets[s>0?0:3],s*4.766,.003,-d/2+.452,0,39,.925,.941,.972)
      displayVase(g,s*6.186,.001,1.781,1.061,1.123,s>0?1:0)
    }
    for(let i=0;i<3;i++)painting(g,[2,0,1][i],1.226*(i-1),.789,-d/2+.162)
 })
}
