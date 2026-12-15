// Bamboo columns built up from several smaller culms, with raised
// nodes and metal bindings. Patterns are openwork on free-standing
// panels. Small opaque panels are set inside frames on the centre pavilion.
import {TAU,PI,sin,cos,max,round,abs,mix,tint} from './math.js'
import * as S from './surfaces.js'
import {curve} from './mouldings.js'

export const honey=0xeec47d,amber=0xb57532,dusk=0x774020,gold=0xd8a042,reed=0xf9f3d9
const pair=[-1,1],full=0xfcf5d8,bar=0xd6a155
const bamboo=S.Cane
function cane(g,level){
  const count=level===2?15:8
  g.post(0,0,0,.121,1,reed,bamboo,count,.116,1,true)
  if(level<1)return
  const n=level>1?8:4
  for(let j=0;j<n;j++){
    const a=TAU*j/n,k=cos(a),s=sin(a)
    const x=.117*k,z=.117*s,c=tint(full,.844+.102*sin(a*17))
    g.post(x,.062,z,.047,.881,c,bamboo,level===2?10:5,.044)
    if(level>1)for(let i=1;i<11;i++){
      const y=.067+.081*i+.016*sin(j*21+i*4)
      g.lathe(x,z,[[y-.002,.045],[y,.051],[y+.0015,.047],[y+.0041,.047],[y+.005,.044]],c,bamboo,8)
    }
  }
  for(let i=0;i<2;i++){
    const flip=i===1
    const p=level===2?[[0,.21],[.012,.209],[.013,.183],[.018,.182],[.019,.191],
      [.038,.192],[.043,.204],[.047,.204],[.055,.185],[.061,.182],[.064,.177],[.071,.175],
      [.074,.188],[.079,.187],[.084,.163]]:[[0,.201],[.043,.196],[.073,.163]]
    g.lathe(0,0,flip?p.map(([y,r])=>[1-y,r]).reverse():p,honey,S.Kiln,level===2?21:11)
    if(level>1){
      const y=flip?.951:.049
      for(let k of [-.019,.013])g.lathe(0,0,[[y+k-.003,.189],[y+k-.002,.199],[y+k,.199],[y+k+.001,.188]],gold,S.Bronze,19)
    }
  }
  if(level===2)for(let i=0;i<4;i++){
    const y=.161+.218*i
    g.lathe(0,0,[[y-.011,.149],[y-.009,.168],[y-.003,.17],[y,.164],
      [y+.002,.168],[y+.009,.169],[y+.011,.152]],bar,S.Bronze,26)
  }
}
const column=g=>cane(g,2),medium=g=>cane(g,1),far=g=>cane(g,0)
column.level=d=>d<7.5?column:d<27?medium:far

export function cluster(g,x,z,h,r=1,y=0) {
  if(g.near)g.stamp(column,x,y,z,0,201,r,h,r)
  else g.post(x,y,z,.137*r,h,honey,S.Wood,7,.129*r)
}

// The centre of the motif is a gilt pearl. Fine cane splines and
// petals are cut in relief, leaving the negative spaces transparent.
const emblem=level=>g=>{
  const N=level===2?8:4
  if(level===2)for(let s of pair){
    const p=curve([[.004,-.017],[.164,.001],[.301,-.115],[.319,-.309],[.13,-.37],[.049,-.243],
      [.106,-.161],[.187,-.164],[.211,-.218],[.156,-.261]],4)
    for(let k of pair){
      g.pipe(p.map(([x,y])=>[s*x,k*y,.003]),.021,honey,N,S.Bronze)
    }
  }
  for(let j=0;j<8;j++){
    const a=j*PI/4,r=j%2?.306:.473
    const p=(x,y,z)=>[x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),z]
    g.pipe([p(0,.06,0),p(.057,r*.68,.014),p(0,r,.001),p(-.057,r*.68,.011),p(0,.06,0)],.017,bar,N,S.Bronze)
    if(level===2)g.orb(...p(.0,r*.678,.004),.034,.031,.022,j%2?0xf6e4ad:0x54b89d,S.Kiln,8,5)
  }
  g.orb(0,0,.018,.113,.118,.057,bar,S.Bronze,N*2,N)
  if(level===2)for(let s of pair)g.orb(0,0,.054*s+.018,.071,.072,.041,0x95ccc6,S.Kiln,13,7)
}
const fret=emblem(2),leaf=emblem(1)
fret.level=d=>d<7.41?fret:leaf

// Normalized width, height 1. Two offset planes cross in the diamonds.
const lattice=detail=>g=>{
  const h=.497,y=.477
  const beam=(x,v,X,V,r=.015,z=0,c=reed,mat=bamboo)=>g.rod([x,v,z],[X,V,z],r,r,c,detail>1?7:4,mat)
  for(let s of pair){
    g.box(s*.483,0,0,.034,1,.059,honey,S.Coating)
    g.box(0,s*.489,0,1,.024,.058,honey,S.Coating)
    if(!detail)continue
    g.box(s*.397,0,0,.024,.952,.042,reed,bamboo)
    g.box(0,s*.382,0,.788,.015,.041,reed,bamboo)
    if(detail===2){
      for(let i=-5;i<=5;i++){
        g.box(.442*s,i*.083,.002,.088,.011,.033,gold,S.Bronze)
        g.box(i*.073,.43*s,.01,.017,.098,.017,reed,bamboo)
      }
      for(let k of pair){
        beam(s*.389,k*.361,s*.389,-k*.364,.006,.029,gold,S.Bronze)
        g.orb(.447*s,.45*k,.041,.029,.017,.016,gold,S.Bronze,6,4)
      }
    }
  }
  for(let s of pair){
    beam(.363*s,0,0,.364,.019,s*.008)
    beam(.363*s,0,0,-.364,.019,-s*.008)
    if(!detail)continue
    for(let i=-2;i<3;i++){
      if(i===0)continue
      const t=i*.119,l=.36-abs(t)
      for(let k of pair){
        beam(s*t,k*.36,s*.36,k*t,.009,s*k*.013,bar,S.Bronze)
        if(i===1&&detail===2)beam(s*.314,k*.36,s*.36,k*.324,.015,.0,honey,S.Kiln)
      }
    }
  }
}
const trellis=lattice(2),net=lattice(1),sparse=lattice(0)
trellis.level=d=>d<11?trellis:d<33?net:sparse
function panel(g,x,y,z,w,h,icon,art){
  g.at(x,y,z,0,()=>{
    if(art){
      g.box(0,0,0,w,h,.089,0x624935,S.Coating)
      g.panel(0,0,.052,w-.047,h-.044,full,art)
      g.panel(0,0,-.052,-w+.047,h-.044,full,art)
      for(let s of pair){
        g.box(w*s*.497,0,0,.052,h+.049,.124,gold,S.Bronze)
        g.box(0,h*s*.499,0,w+.034,.05,.124,gold,S.Bronze)
      }
      return
    }
    if(g.near){
      g.stamp(trellis,0,0,.0,0,158,w,h,1)
      if(icon)g.stamp(fret,0,0,.018,0,57,w*.597,h*.576,.73)
    }else{
      g.box(-w*.5,0,0,.044,h,.06,honey,S.Coating)
      g.box(0,h*.5,0,w,.061,.06,bar,S.Coating)
    }
  })
}
export function screen(g,l,h,cells=2,art=false){
  const m=l/cells
  if(g.far){
    if(art)g.box(0,h*.5,0,l,h,.101,0x477a79,S.Coating)
    return
  }
  const base=.078,H=h-.143,R=art?.748:.587,T=H-.557
  g.box(0,.059,0,l,.138,.161,reed,bamboo)
  for(let t of [R,T])g.box(0,t,0,l,.118,.132,reed,bamboo)
  for(let j=0;j<cells;j++){
    const x=(j+.5)*m-l*.5
    g.box(x-.5*m,h/2,0,.068,h,.108,reed,bamboo)
    panel(g,x,(R+base)/2,0,m-.073,R-base-.047,false,art?S.Nacre:0)
    panel(g,x,(H+T)/2,0,m-.073,H-T-.041,true,art&&j%2?S.WireEnamel:0)
    const n=round((T-R)/1.198)
    for(let i=0;i<n;i++){
      const ht=(T-R-.097)/n
      panel(g,x,R+.058+(i+.5)*ht,0,m-.073,ht-.012,i%2===0,art&&i===0?S.WireEnamel:0)
    }
  }
}
export function vault(g,width,h,blue) {
  const b=width*.5,k=blue?1.078:.992,rise=h-.499-k
  const edge=blue?S.WireEnamel:S.Nacre
  for(let t of pair){
    const x=(b+k)*.5*t
    const w=b-k-.197
    g.box(t*k,rise*.5,0,.113,rise,.146,reed,bamboo)
    g.box(t*(k+.086),rise*.5,0,.024,rise,.179,gold,S.Bronze)
    g.box(t*k,rise-.156,0,.204,.061,.249,gold,S.Bronze)
    if(!g.far)g.at(x,0,0,0,()=>{
      if(blue){
        const size=(h-.512)/2
        // Preserve the nearly square ratio of the inlays. A narrow
        // bamboo band separates the lower and upper fitted panels.
        for(let j of [0,1]){
          const Y=.147+size*.5+j*(size+.213)
          panel(g,0,Y,0,w,size-.015,false,j?S.Nacre:edge)
        }
        for(let Y of [.056,size+.25,h-.058]){
          g.box(0,Y,0,w,.161,.111,reed,S.Woven)
          for(let k of pair)g.box(0,Y+.071*k,0,w+.016,.022,.131,gold,S.Bronze)
        }
      }else screen(g,w,h,1)
    })
  }
  if(g.far)return
  const N=g.near?44:16
  const upper=(t,d,z)=>[(k+d)*sin(PI*t),rise+(k+d)*cos(PI*t),z]
  for(let i=0;i<3;i++){
    const path=Array.from({length:N+1},(_,j)=>upper(j/N-.5,i*.049,0))
    g.pipe(path,i===1?.043:.033,i===1?gold:reed,9,i===1?S.Bronze:bamboo)
  }
  for(let j=0;j<17;j++){
    const t=(j+1)/18-.5
    const [x,y]=upper(t,.1,0)
    g.rod([x,y,0],[x,h,0],.018,.016,reed,5,bamboo)
    if(g.near)for(let t of pair)g.orb(x,y,.034*t,.042,.041,.033,gold,S.Bronze,7,5)
  }
  if(g.near)g.stamp(fret,0,h-.22,.086,0,57,.424,.405,.511)
}
