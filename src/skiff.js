// A waterline view needs joinery down to the width of a plank seam.
// The boat carries its fittings with it, independently of the garden grid.
import * as T from 'three'
import {Draft} from './mesh.js'
import {PI,TAU,abs,cos,sin,unit,cross,random,tint,smooth,mix,min,round,clamp} from './math.js'
import * as S from './surfaces.js'
import {roof,GREY,JADE} from './roof.js'
import {palaceLight} from './lantern.js'
import {tea} from './studio.js'
import {table} from './cabinet.js'

const pair=[-1,1], half=5.804, centre=1.623
const copper=0x9e672a, brass=0xc1954a, dark=0x542116, lacquer=0x7d2518, trim=0x923021
const teal=0x246157, green=0x324c3d, caulk=0x29201a, gold=0xe1b86e
const at=z=>(z-centre)/half
const level=z=>.583+.398*at(z)**4
const point=(s,t,h=0,v=1)=>{
  const end=t**4
  return [s*(1.158+.262*v)*(1-.553*end),-.491+1.074*v+.398*end+h,t*half+centre]
}
const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))

function deck(g) {
  const rng=random(120775)
  g.patch(12,120,(u,v)=>point(2*u-1,1-v*2,-.027),caulk,S.Wood,1.4,4,.579)
  let a=centre-half
  for(let k=0;a<centre+half-.006;k++){
    const b=min(a+.173+.097*rng(),centre+half)
    const u=.972-.019*rng()
    const tinting=tint(k%9===0?0xb69875:0xb68e68,.89+.219*rng())
    const base=-.004+rng()*.007
    const offset=rng(),slide=rng()
    // Chamfered upper edges with a slightly hollow wear strip between
    // the two nail lines. UVs are cut from a different part of each board.
    let last
    for (const [z,h,ao] of [[b-.0024,-.032,.37],[b-.0024,-.004,.67],[b-.006,0,.978],
        [a+.008,0,1],[a+.003,-.005,.59],[a+.003,-.031,.38]]){
      const p=point(u,at(z),h+base)
      if(last){
        const [x,y,Z]=last,[X,Y]=p
        const start=g.count
        g.face([-x,y,Z],last,p,[-X,Y,z],tinting,S.Plank,2*x/1.76,(Z-z+.002)/1.365,ao)
        for(let i=start;i<g.count;i++){
          g.uv[i*3]+=offset
          g.uv[i*3+1]+=slide+(z-a)/1.365
        }
      }
      last=p
    }
    const z=.5*(a+b)
    for (let s of pair){
      const n=k%6===0?2:1
      for(let q=0;q<n;q++){
        const Z=z+(rng()-.5)*.037+(n>1?(q-.5)*.09:0)
        const [x,y]=point(.816*s,at(Z),base+.0008)
        g.orb(x,y,Z,.019,.0021,.019,0x514033,S.Wood,8,3,.64)
        g.orb(x,y+.0014,Z,.013,.0031,.013,0x6e5342,S.Bronze,9,4,.71)
      }
    }
    a=b
  }
}

function finial(g,x,y,z,end){
  g.at(x,y,z,0,()=>{
    g.lathe(0,0,[[.024,.068],[.109,.069],[.123,.06],[.135,.055],[.527,.055],[.55,.047]],
        lacquer,S.Coating,18)
    g.lathe(0,0,[[.088,.068],[.092,.073],[.103,.073],[.11,.066],
       [.122,.066],[.128,.061],[.142,.061],[.146,.053]],copper,S.Bronze,18)
    g.lathe(0,0,[[.491,.054],[.496,.063],[.508,.064],[.514,.058],[.524,.066],
       [.538,.066],[.545,.071],[.552,.069],[.556,.057],[.57,.04],[.576,.041]],
       brass,S.Bronze,20)
    g.post(0,.514,0,.0614,.009,teal,S.Kiln,18)
    // A ribbed lotus bud. The lower row of petals is carved separately.
    const r=end?.057:.052
    g.patch(48,13,(u,v)=>{
      let a=u*TAU,t=v*PI
      const w=r*(.957+.067*cos(a*8))*sin(t)**.889*(1.291-.707*v)
      return [w*sin(a),.558+v*(end?.166:.146),w*cos(a)]
    },0xb68439,S.Bronze,1,1,(u,v)=>.757+.24*v)
    for(let i=0;i<8;i++){
      g.at(0,0,0,(i+.5)*PI/4,()=>{
        g.patch(5,6,(u,v)=>{
          let a=(u-.5)*.909*(1-v**2.1)
          let w=r*(.71+.439*sin(v*2.03)-.087*abs(2*u-1))
          return [w*sin(a),.569+.078*v,w*cos(a)]
        },brass,S.Bronze,1,1,.923)
      })
    }
  })
}

function railing(g,s) {
  const n=6
  for(let j=0;j<=n;j++){
    const a=-1+1.172*j/n,b=a+1.172/n
    finial(g,...point(s,a),j===0)
    if(j===n)continue
    const p=(q,h,S=s)=>point(S,mix(a,b,q),h)
    for(const [h,r,c,m]of [[.206,.026,dark,S.Coating],[.231,.014,trim,S.Coating],
           [.442,.023,copper,S.Bronze],[.481,.046,trim,S.Coating]]){
      g.pipe(path(16,u=>p(u,h)),r,c,14,m)
    }
    // Paired geometric fretwork, recessed brass pin heads and a thin
    // highlighted edge immediately under the handrail.
    for(const pos of [.054,.308,.692,.946]){
      g.rod(p(pos,.229),p(pos,.436),.016,.016,lacquer,7,S.Coating)
    }
    for(let sign of pair){
      let line=[[.441,.289],[.308,.289],[.308,.377],[.397,.377],[.397,.337],[.373,.337]]
      for(let shift of [0,.254]){
        const pins=line.map(([q,h])=>p(.5+(q-.5-shift)*sign,h))
        g.pipe(pins,.0146,trim,7,S.Coating)
        for(const end of [pins[0],pins.at(-1)])
          g.orb(...end,.0148,.0148,.0148,trim,S.Coating,8,4)
      }
    }
    const ring=path(24,u=>p(.5+.0774*sin(u*TAU),.336+.093*cos(u*TAU)))
    g.pipe(ring,.0175,teal,9,S.Coating)
    g.pipe(path(24,u=>p(.5+.06*sin(u*TAU),.336+.076*cos(u*TAU))),.0058,brass,7,S.Bronze)
    for(const pos of [.054,.308,.692,.946]){
      const [x,y,z]=p(pos,.233)
      g.orb(x-.018*s,y,z,.0103,.0117,.0117,0xc18843,S.Bronze,9,5)
    }
  }
}

function hemp(g,points,width,lay=.098) {
  // Three twisting strands follow the same parallel-transported frame,
  // including on the nearly vertical section through the bronze eye.
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const length=curve.getLength()
  const N=round(length/.0114),p=curve.getSpacedPoints(N)
  const {tangents,normals,binormals}=curve.computeFrenetFrames(N,false)
  function pos(j,q,r) {
    const x=cos(q)*r,y=sin(q)*r
    return p[j].clone().addScaledVector(normals[j],x).addScaledVector(binormals[j],y).toArray()
  }
  const strands=[0xcfb887,0xdcc490,0xbea578]
  for(let k of [0,N-4]){
    const pts=path(48,t=>pos(k===0?5: N-5,t*TAU*3,width).map(
         (a,i)=>a+(t-.5)*.016*tangents[k===0?5:N-5].getComponent(i)))
    g.pipe(pts,.0031,0x806134,6,S.Woven)
  }
  for(let i=0;i<3;i++){
    const ps=p.map((_,j)=>pos(j,TAU*(j*length/N/lay+i/3),width*.446))
    g.pipe(ps,width*.55,strands[i],6,S.Woven,.867)
    // Turn back the three cut ends and finish each with small fibres.
    for(let j of [0,N]){
      const glow=tint(strands[i],.877)
      const r=width*.53
      g.orb(...ps[j],r,r,r,glow,S.Woven,10,5)
      const tip=tangents[j].clone().multiplyScalar(j===0?-1:1)
      for(let t=0;t<11;t++){
        const v=(t*2.4+i*.091),a=new T.Vector3(...ps[j])
        a.addScaledVector(normals[j],r*cos(v)*.921).addScaledVector(binormals[j],r*sin(v)*.931)
        const b=a.clone().addScaledVector(tip,.006+.01*abs(sin(v*4)))
        b.addScaledVector(normals[j],.006*cos(v)).addScaledVector(binormals[j],.006*sin(v))
        g.rod(a.toArray(),b.toArray(),.0019,.0002,tint(glow,.823+.397*abs(cos(2*v))),4,S.Woven)
      }
    }
  }
}

function groundTackle(g) {
  const x=.51,z=-2.713,points=[]
  const loops=6.75
  for(let i=0;i<=loops*32;i++){
    const t=i/32,a=t*TAU+.081
    const r=.308-.0347*t
    const u=x+r*(1+.031*sin(5*a)+.052*cos(a*2.31))*sin(a)
    const v=z+r*.847*cos(a)
    points.push([u,level(v)+.021+.002*cos(t*17),v])
  }
  const base=points.at(-1)
  for(let i=1;i<=5;i++){
    const u=base[0]+.018*i**1.4,v=base[2]+.028*i
    points.push([u,level(v)+.016+.036*smooth(0,2,i),v])
  }
  const X=.521,Z=-3.607,Y=level(Z)
  // A short, stopped line leads from the coiled end to a timber bitt.
  const lead=[[.431,-2.416,.022],[.308,-2.406,.026],[.175,-2.465,.021],
     [.156,-2.741,.023],[.274,-3.084,.022],[.406,-3.302,.024],[.414,-3.515,.081]]
  const line=lead.map(([u,v,h])=>[u,level(v)+h,v])
  for(let i=0;i<=50;i++){
    let a=TAU*i/22
    line.push([X-.096*cos(a),Y+.119+i*.00156,Z-.096*sin(a)])
  }
  line.push([X+.134,Y+.262,Z-.12],[X+.184,Y+.326,Z-.071],
       [X+.124,Y+.347,Z+.023],[X-.048,Y+.319,Z+.072],[X-.18,Y+.29,Z+.046],
       [X-.171,Y+.228,Z-.004],[X-.081,Y+.189,Z+.074],[X-.013,Y+.142,Z+.133])
  hemp(g,[...points.reverse(),...line],.0177)
  g.at(X,Y,Z,-.152,()=>{
    g.lathe(0,0,[[.002,.105],[.041,.106],[.059,.096],[.064,.075],[.338,.074],
        [.345,.082],[.373,.083],[.391,.069],[.402,0]],0x61412b,S.Wood,24)
    for(let s of pair){
      g.rod([0,.279,0],[.185*s,.306,0],.039,.031,0x6a4026,14,S.Wood)
      g.orb(.186*s,.306,0,.028,.036,.034,copper,S.Bronze,14,9)
    }
    g.lathe(0,0,[[.338,.074],[.347,.085],[.355,.084],[.364,.082],[.376,.085],[.386,.073],
       [.393,.069],[.398,.054],[.402,0]],0x9a793f,S.Bronze,22,.913)
    g.box(0,.026,0,.227,.055,.218,dark,S.Wood)
  })
  for(let s of pair){
    const xx=.431*s,zz=centre-half+.055,yy=level(zz)+.049
    g.box(xx,yy,zz,.174,.144,.087,dark,S.Wood)
    g.box(xx,yy+.027,zz+.043,.142,.077,.015,copper,S.Bronze)
    g.orb(xx,yy+.016,zz+.075,.023,.034,.044,copper,S.Bronze,14,9)
    g.pipe(path(28,u=>[xx+.071*sin(u*TAU),yy-.014+.061*cos(u*TAU),zz+.171-.066*cos(u*TAU)]),
       .014,0xa48353,10,S.Bronze)
    for(let j of pair)g.orb(xx+j*.049,yy+.034,zz+.052,.008,.008,.008,gold,S.Bronze,8,5)
  }
}

function curtains(g,s) {
  // Two tiebacks hold the cloth clear of the bow. Widen towards both
  // free hems and keep the troughs between folds in shade.
  const cloth=(u,v,h=0)=>{
    const a=v-.279
    const wave=cos(u*8.697*PI+1.517*a+.69*sin(3*a+u))
    const l=mix(.131,.532,clamp(1-Math.exp(-6.981*abs(a))))
    const w=.097+.62*l
    const W=.047+(a>0?.609:.932)*abs(a)
    return [s*(.982-.047*sin(a*3.5)-W*u+(1-u)*.026*wave+.07*a),
        .824+v*2.021+.067*u*(1-v)+.018*wave*(1-v)**2,
        1.293-.159*sin(v*PI)-w*.145*wave-h]
  }
  const occ=(u,v)=>.815+.139*cos(u*8.697*PI+1.517*(v-.279)+.69*sin(3*(v-.279)+u))
  g.patch(68,24,cloth,0x7398a1,S.Woven,1.36,4.936,occ,s<0)
  for(let r of [.951,.072]){
    g.patch(6,24,(u,v)=>cloth(r+u*.047,v,.003),0xedc778,S.Sandalwood,.11,12,occ,s<0)
  }
  for(let v of [.288,.269]){
    const pts=path(26,u=>cloth(u,v+.003*sin(TAU*u),.017))
    g.pipe(pts,.0142,0xd9aa4d,8,S.Woven)
  }
  const [x,y,z]=cloth(.83,.278,.05)
  g.orb(x,y,z,.026,.039,.03,brass,S.Bronze,14,8)
  for(let i=0;i<2;i++){
    const X=x+s*(.012-i*.024),Y=y-.113-i*.061
    g.post(X,Y,z,.0052,y-Y,gold,S.Cloth,8)
    g.orb(X,Y,z,.0189,.026,.0196,0x42736a,S.Kiln,12,8)
    g.post(X,Y-.017,z,.018,.009,brass,S.GoldLeaf,10)
    g.post(X,Y-.148,z,.022,.131,0xe09325,S.Fringe,18,.012)
  }
}
function cushion(g,x,y,z,b) {
  const A=.204,B=.453
  const corner=u=>Math.sign(u)*abs(u)**.251
  function side(u,v) {
    const a=TAU*u
    return [x+corner(cos(a))*A*v,
         y+.115-.037*v**8-.026*(1-v)**3+.003*v*cos(a*12),z+corner(sin(a))*B*v]
  }
  g.patch(48,7,side,b,S.SilkSeat,3,1,.95)
  g.patch(48,4,(u,v)=>{
    const [X,Y,Z]=side(u,1)
    return [X,(Y-y)*v+y,Z]
  },b,S.SilkSeat,4,.228,(u,v)=>.721+.18*v,true)
  g.pipe(path(52,u=>side(u,1)),.0063,gold,6,S.Woven)
}

function screens(g){
  g.at(0,0,5.739,PI,()=>{
    g.box(0,1.742,0,2.205,2.288,.119,dark,S.Wood)
    for(let j of [-1,0,1]){
      const x=j*.664
      g.box(x,2.029,.062,.595,1.486,.061,0xf1dcad,S.Window,1,true)
      g.panel(x,1.966,.093,.417,.827,0xfdf3ca,j?S.WhiteCrane:S.Landscape)
      g.panel(x,1.073,.063,.616,.339,0xfbcc88,S.Nacre)
      for(let s of pair){
        for(let h of [1.277,2.767,1.53,2.406])g.box(x,h,.089,.627,.026,.087,lacquer,S.Coating)
        g.box(x+s*.314,1.763,.104,.06,2.023,.076,lacquer,S.Wood)
        g.box(x+s*.222,1.967,.107,.024,.845,.03,copper,S.Bronze)
        g.box(x+s*.191,1.959,.095,.004,.82,.006,gold,S.Bronze)
        g.box(x,1.962+s*.427,.117,.466,.015,.013,brass,S.Bronze)
      }
    }
  })
  // Low backed seats and openwork sides leave a view of the passing bank.
  for(let s of pair){
    g.at(s*1.084,0,3.608,-s*PI/2,()=>{
      g.box(0,.94,0,4.335,.728,.128,dark,S.Wood)
      g.box(0,1.335,0,4.399,.085,.16,lacquer,S.Wood)
      for(let i=-3;i<=3;i++){
        const x=i*.581
        g.panel(x,1.143,.065,.515,.297,0xd7c29c,S.Nacre)
        g.box(x,1.397,.008,.529,.02,.047,brass,S.Bronze)
        g.box(x,1.457,.008,.035,.154,.059,teal,S.Coating)
        for(let j of pair){
          const d=x+.191*j
          g.box(d,1.453,0,.032,.168,.072,trim,S.Coating)
          const ring=path(18,u=>[x+(j+sin(u*TAU))*.096,1.456+.072*cos(u*TAU),.024])
          g.pipe(ring,.012,lacquer,8,S.Wood)
        }
      }
      g.box(0,1.563,0,4.414,.073,.128,trim,S.Coating)
      g.box(0,1.526,0,4.388,.012,.132,copper,S.GoldLeaf)
      // Rattan shades rolled up to the lintel, tied by two bands.
      for(let x of [-1.076,1.076]){
        g.rod([x-.974,2.661,0],[x+.974,2.661,0],.093,.093,0xc2924b,16,S.Woven)
        for(let i=0;i<21;i++){
          const a=TAU*i/21
          const p=[2.661+.093*cos(a),.093*sin(a)]
          g.rod([x-.97,...p],[x+.97,...p],.0061,.0061,0xbe8843,5,S.Wood)
        }
        for(let d of pair){
          g.rod([x+.53*d,2.66,0],[x+.592*d,2.66,0],.101,.102,teal,16,S.Cloth)
          for(let i=0;i<3;i++)
            g.box(x+(.538+i*.023)*d,2.739,.086,.007,.231,.018,gold,S.Bronze)
          g.orb(x+.969*d,2.659,0,.031,.096,.096,dark,S.Wood,11,8)
        }
      }
    })
    const x=.807*s
    g.box(x,1.079,3.622,.482,.127,3.937,0x50241a,S.Zitan)
    g.box(x,1.112,3.622,.493,.013,3.944,copper,S.Bronze)
    for(let j=0;j<=4;j++){
      const z=1.714+.961*j
      for(let d of pair)g.post(x+.176*d,.588,z,.045,.461,dark,S.Wood,9)
      g.box(x,.787,z,.367,.073,.061,dark,S.Wood)
      if(j<4)cushion(g,x,1.144,z+.477,j%2?0xd4b37b:0xfad99e)
    }
  }
}
function cabin(g){
  screens(g)
  g.at(.009,.586,3.691,PI,()=>{
    g.box(0,.003,0,1.113,.017,2.473,0xddd8c8,S.Rug,1,true)
    table(g,0,0,1.019,.67,.644)
    g.at(0,.646,0,.039,()=>tea(g))
  })
  for(let s of pair){
    for(let z of [1.389,3.609,5.794]){
      const x=s*1.081
      g.post(x,.539,z,.085,2.535,lacquer,S.Coating,22)
      for(let y of [.817,1.591,2.71]){
        g.lathe(x,z,[[y-.051,.085],[y-.048,.093],[y-.039,.092],[y-.037,.089],
             [y+.031,.089],[y+.036,.095],[y+.043,.096],[y+.044,.084]],copper,S.Bronze,14)
        g.post(x,y-.031,z,.091,.055,0xe6ce98,S.Sandalwood,18)
      }
    }
    g.box(s*1.081,2.948,3.591,.176,.309,4.781,0xfff9cf,S.GardenBeam)
    curtains(g,s)
    // Lanterns hang forward of the silk, clear of the folded hems.
    const lx=.839*s
    g.post(lx,2.771,.941,.009,.291,copper,S.Bronze,9)
    g.stamp(palaceLight.level(9),lx,2.761,.941,.239*s,23,.192)
    g.flare(lx,2.518,.941,.194)
    g.box(0,2.958,3.61+s*2.223,2.353,.259,.161,0xffefd6,S.LotusBeam)
    g.box(0,2.808,3.61+s*2.223,2.298,.057,.164,trim,S.Coating)
    g.box(0,2.789,3.61+s*2.223,2.289,.011,.187,copper,S.Bronze)
  }
  g.post(0,2.836,3.534,.017,.204,copper,S.Bronze,9)
  g.stamp(palaceLight.level(10),0,2.829,3.534,.137,24,.227)
  g.flare(0,2.519,3.534,.231)
  for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++){
    const x=.708*j,z=3.578+i*.845
    g.face([x-.354,3.024,z-.423],[x+.354,3.024,z-.423],[x+.354,3.024,z+.423],[x-.354,3.024,z+.423],
        0xf6e4b3,S.Caisson,1,1,.788)
    for(let s of pair){
      if(s<0||j===1){
      g.box(x+.352*s,3.007,z,.039,.088,.851,teal,S.Wood)
      g.box(x+.353*s,2.963,z,.023,.009,.851,brass,S.Bronze)
      }
      if(s>0&&i<2) continue
      g.box(x,3.008,z+.419*s,.732,.092,.043,teal,S.Wood)
      g.box(x,2.958,z+.419*s,.732,.011,.027,copper,S.Bronze)
    }
  }
  g.box(0,3.09,3.578,2.208,.118,4.554,dark,S.Wood)
  g.box(0,3.099,1.193,2.759,.056,.493,0x6d3421,S.Wood)
  g.lod=1
  g.at(0,0,3.619,PI/2,()=>
    roof(g,5.536,3.121,3.182,{style:'juan',lift:.236,col:GREY,trim:JADE,rise:.791,projection:.62}))
  g.lod=0
}

// Merge the small attachments into the boat's local space before launching.
// A mirrored or non-uniformly scaled carving needs the inverse-transpose
// transform for normals. Its AO remains independent of the timber tint.
function fittings(g){
  const cache=new Map()
  for(const {x,y,z,a,w,h,d,color,build} of g.attachments) {
    let p=cache.get(build)
    if(!p) {
      p=new Draft()
      ;(build.level?.(6.051)??build)(p)
      cache.set(build,p)
    }
    const o=g.count
    g.at(x,y,z,a,()=>{
      const shade=[(color>>16)&255,(color>>8)&255,color&255]
      for(let i=0;i<p.count;i++){
        const j=i*3,k=i*4
        const col=(round(p.c[k]*shade[0]/255)<<16)+(round(p.c[k+1]*shade[1]/255)<<8)+round(p.c[k+2]*shade[2]/255)
        g.v(p.p[j]*w,p.p[j+1]*h,p.p[j+2]*d,
          ...unit(p.n[j]/w,p.n[j+1]/h,p.n[j+2]/d),col,p.uv[j+2],p.uv[j],p.uv[j+1],p.c[k+3]/255)
      }
      for(let k of p.idx)g.idx.push(k+o)
    })
  }
  g.attachments.length=0
}

export function skiff(){
  const g=new Draft()
  deck(g)
  for(let s of pair){
    g.patch(72,4,(u,v)=>point(s,2*u-1,0,v),green,S.Wood,7,1,1,s>0)
    for(let [h,r,c,m]of [[-.091,.073,dark,S.Wood],[.011,.029,copper,S.Bronze],
       [.054,.054,teal,S.Coating],[.122,.036,lacquer,S.Wood]]){
      g.pipe(path(80,u=>point(s,2*u-1,h)),r,c,11,m)
    }
    g.face(point(-1,s,0,0),point(1,s,0,0),point(1,s),point(-1,s),green,S.Wood)
    g.box(0,1.008,centre+half*s,1.346,.123,.105,dark,S.Wood)
    g.box(0,1.074,centre+half*s,1.346,.022,.112,copper,S.Bronze)
    railing(g,s)
  }
  groundTackle(g)
  cabin(g)
  fittings(g)
  // Mild, localised ambient occlusion under the seats and bulwarks.
  for(let i=0;i<g.count;i++){
    const x=abs(g.p[i*3]),y=g.p[i*3+1],z=g.p[i*3+2]
    const d=1.42*(1-.553*at(z)**4)-x
    const cover=smooth(.861,2.312,z)*(1-smooth(5.232,6.12,z))
    const hull=(1-smooth(.016,.311,d))*(1-smooth(0,.379,y-level(z)))
    const cabin=cover*(.089+.273*smooth(.217,.879,x)*(1-smooth(.656,1.744,y)))
    g.c[i*4+3]=round(g.c[i*4+3]*(1-.311*hull)*(1-cabin))
  }
  return g
}

function tender(g){
 const hull=(s,u,v)=>point(s,2*u-1,0,v)
 for(let s of pair){
   g.patch(20,2,(u,v)=>hull(s,u,v),green,S.Wood,6,1,.96,s>0)
   g.face(point(-1,s,0,0),point(1,s,0,0),point(1,s),point(-1,s),green,S.Wood)
   g.pipe(path(18,u=>hull(s,u,1)),.086,teal,6,S.Coating)
   g.pipe(path(17,u=>point(.989*s,u*2-1,.531)),.051,lacquer,6,S.Wood)
   for(let i=0;i<14;i++){
     const [x,y,z]=point(.99*s,i/6.5-1)
     g.post(x,y,z,.041,.541,lacquer,S.Wood,5)
   }
   for(let j=0;j<3;++j)g.post(s*1.014,.518,1.47+j*2.066,.093,2.625,lacquer,S.Coating,6)
   g.box(s*1.031,2.913,3.55,.184,.367,4.612,teal,S.Beam)
   g.box(s*1.023,1.86,4.667,.063,2.214,1.476,0xd4a174,S.SilkSeat)
 }
 g.patch(6,22,(u,v)=>point(2*u-1,1-v*2),0xa17956,S.Plank)
 g.box(0,3.087,3.578,2.401,.118,4.607,dark,S.Wood)
 g.box(0,.987,-3.683,1.056,.516,.494,lacquer,S.Wood)
 g.box(0,1.36,3.73,1.266,1.288,.783,dark,S.Wood)
 g.at(0,0,3.619,PI/2,()=>roof(g,5.536,3.121,3.182,{style:'juan',lift:.236,col:GREY,trim:JADE,rise:.791,projection:.62}))
}
function tied(g){Object.assign(g,skiff())}
tied.level=d=>d<38?tied:tender
export function moored(g){
  if(g.near)g.stamp(tied,0,0,0,0,244,1)
  else tender(g)
  if(g.far)return
  for(let s of pair)g.flare(.839*s,2.518,.941,.194)
  g.flare(0,2.519,3.534,.231)
}
