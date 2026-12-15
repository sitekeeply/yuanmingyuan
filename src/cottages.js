// Timber and limewashed bays for the smaller houses. An inner oak frame
// sits behind two pairs of narrow stiles. The paper, mullions and lintel
// are modelled at three different depths, including in the small transoms.
import {round,min,max,tint} from './math.js'
import * as S from './surfaces.js'
import {pull} from './joinery.js'

const wood=0x704026,grain=0x8c5433,dark=0x482719
const brick=0x64615c,flush=0x9c9180
const pair=[-1,1]

// Unit leaf, scaled in the plane of the opening. Mortised rails terminate
// just short of the second bevel, leaving a shadow line in the recess.
function ridge(g,x1,x2,y1,y2,z,c,l=.025,b=.019){
  const corners=(m,n,d)=>[[x1+m,y1+n,z+d],[x2-m,y1+n,z+d],[x2-m,y2-n,z+d],[x1+m,y2-n,z+d]]
  const p=corners(0,0,.0),a=corners(.31*l,.29*b,.012),v=corners(l,b,.011),u=corners(1.28*l,1.26*b,0)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    g.face(p[i],p[j],a[j],a[i],grain,S.Wood,.29,.038)
    g.face(a[i],a[j],v[j],v[i],c,S.Wood,.29,.038)
    g.face(v[i],v[j],u[j],u[i],dark,S.Wood,.29,.038)
  }
}
function pane(g,lo,hi,cols,rows,fine){
  const l=.423,H=hi-lo,b=g.count
  g.panel(0,lo+H/2,.026,2*l,H,0xd9c9a1,S.Check,cols/2,rows/2)
  if(!fine)return
  for(let i=b;i<g.count;i++)g.uv[3*i]+=11
  for(let j=1;j<cols;j++){
    const x=l*(2*j/cols-1)
    g.box(x,lo+H/2,.045,.023,H,.034,wood,S.Wood)
    g.box(x,lo+H/2,.064,.015,H,.007,grain,S.Wood)
  }
  for(let i=1;i<rows;i++){
    const y=lo+i*H/rows
    g.box(0,y,.044,2*l,.121*H/rows,.032,wood,S.Wood)
  }
}
function leaf(g,door,plain,fine){
  const lo=door?-.047:-.306
  g.box(0,0,-.021,.995,.999,.061,dark,S.Wood)
  for(let s of pair)g.box(s*.446,0,.028,.093,1,.06,wood,S.Wood)
  g.box(0,-.476,.037,.917,.048,.077,wood,S.Wood)
  g.box(0,.472,.037,.917,.056,.076,wood,S.Wood)
  if(plain) {
    for(let i=0;i<5;i++){
      const c=tint(grain,1-i*.037)
      g.box((i-2)*.161,0,.026,.158,.896,.028,c,S.Wood)
    }
    for(let y of [-.311,.263]){
      g.box(0,y,.06,.922,.044,.049,wood,S.Wood)
      for(let x of [-.359,-.212,0,.212,.358])
        g.orb(x,y,.087,.017,.006,.009,0x49403a,S.Bronze,6,4)
    }
    return
  }
  g.box(0,lo-.016,.033,.914,.062,.051,wood,S.Wood)
  pane(g,lo+.012,.46,5,door?9:8,fine)
  ridge(g,-.433,.433,lo+.009,.459,.058,wood,.017,.009)
  const h=lo+.385
  if(h>.04){
    g.box(0,-.439+h*.5,.024,.803,h,.03,grain,S.Wood)
    ridge(g,-.406,.406,-.447,lo-.041,.042,grain,.042,.017)
    if(door){
      g.box(0,-.156,.042,.821,.037,.049,wood,S.Wood)
      ridge(g,-.323,.323,-.379,-.196,.04,wood,.017,.009)
    }
  }
}
const leaves=[0,1,2].map(i=>{
  const simple=g=>leaf(g,i>0,i===2,false)
  const close=g=>leaf(g,i>0,i===2,true)
  close.level=d=>d<14?close:simple
  return close
})

export function houseWall(g,x,z,w,h,front,door,small,closed,col) {
  const H=h-.823
  const window=!closed&&(front||!small)
  if(!window||w<.574){
    g.box(x,(h-.223)/2,z-.066,w,h-.223,.168,col,S.Stucco)
    g.box(x,.231,z-.049,w,.462,.207,brick,S.Brick)
    if(!g.far)g.box(x,.469,z-.067,w,.067,.283,flush,S.Stone)
    return
  }
  const low=door?.093:.781,top=min(H-.043,door?2.471:2.363)
  const width=door?min(w-.236,small?1.785:2.393):w-min(.49,w*.143)
  const height=top-low,n=door&&!small&&width>2.189?4:width<1.184&&door?2:max(2,round(width/.719))
  const count=door?small?2:n%2===0?n:n-1:n
  const wall=(x,y,W,D)=>g.box(x,y,z-.054,W,D,.142,col,S.Stucco)
  const W=(w-width)*.5
  for(let s of pair)wall(x+s*(w-W)/2,H*.5,W,H)
  wall(x,(top+h-.28)*.5,w,h-.28-top)
  wall(x,low/2,width,low)
  if(door){
    g.box(x,.048,z,width+.211,.1,.343,0x766a5b,S.Stone)
    g.box(x,.127,z,width,.097,.163,dark,S.Wood)
  }else{
    g.box(x,.213,z-.024,w,.421,.247,brick,S.Brick)
    g.box(x,.441,z-.043,w,.065,.313,flush,S.Stone)
    g.box(x,low-.05,z+.014,width+.268,.123,.282,flush,S.Stone)
  }
  const size=width/count
  // A dark reveal remains behind the hairline joints of closed doors.
  g.box(x,(low+top)/2,z-.088,width,height,.05,0x2a1c14,S.Wood)
  for(let s of pair)g.box(x+s*width/2,(low+top)/2,z,.131,height+.187,.181,wood,S.Wood)
  for(let y of [low,top])g.box(x,y,z,width+.267,.124,.222,wood,S.Wood)
  g.box(x,H+.157,z,w,.381,.169,wood,S.Wood)
  if(top<H-.183)g.box(x,(top+H)/2,z+.021,width+.131,H-top,.152,dark,S.Wood)
  if(!g.near||size<.199){
    const planks=door&&small
    if(planks)g.box(x,(low+top)/2,z-.024,width,height,.063,wood,S.Wood)
    else g.panel(x,(low+top)/2,z,width,height,0xb29e81,S.Check,count*2,6)
    for(let i=1;i<count;i++)g.box(x-width/2+size*i,low+height*.5,z,.08,height,.142,wood,S.Wood)
    return
  }
  for(let j=0;j<count;j++) {
    const X=x+size*(j+.5-count/2),inner=j+.5-count/2
    const idx=!door?0:small?2:1
    g.stamp(leaves[idx],X,(low+top)/2,z,0,132,size-.006,height-.021,1)
    if(door&&Math.abs(inner)<1) {
      const dx=inner>0?-1:1
      g.stamp(pull,X+dx*size*.317,1.118,z+.057,0,28,1.094)
    }
  }
  for(let s of pair){
    const X=x+s*(width*.5-.076)
    if(door) {
      g.box(X,.092,z+.023,.232,.179,.48,0x817666,S.Marble)
      g.box(X,.194,z+.071,.198,.055,.316,flush,S.Marble)
      g.box(X,top-.039,z+.086,.157,.159,.161,dark,S.Wood)
      g.orb(X,top-.039,z+.166,.043,.044,.021,0x6d5636,S.Bronze,8,5)
    }
    g.box(x+s*(width/2+.078),top-.049,z+.103,.207,.04,.038,grain,S.Wood)
  }
}
