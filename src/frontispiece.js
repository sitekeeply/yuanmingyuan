// Stone gables and clock dials. Cornice profiles follow the same curved
// boundary as the body of the stone. The cartouche projects from it.
import {castOrnament} from './carving.js'
import {white,shadow,bone,curve,slab,profile,fillet,volute,border} from './mouldings.js'
import {relief} from './reliefs.js'
import * as S from './surfaces.js'
import {PI,TAU,sin,cos,max,min,round,abs} from './math.js'
import {vessel} from './orders.js'

const pair=[-1,1]
const swag=castOrnament('swag',S.Marble,12,52)
const brass=0xc59a56
export function gable(g,x,y,z,W,H){
  g.at(x,y,z,0,()=>{
    const bank=[[.496,.244],[.436,.227],[.391,.34],[.355,.565],[.298,.717],[.183,.816],
      [.116,.924],[.038,.962],[0,1]]
    const path=curve([...bank.slice(0,-1).map(([u,v])=>[-u*W,v*H]),
                   ...bank.slice().reverse().map(([u,v])=>[u*W,v*H])],g.near?7:3)
    const back=[[-.51*W,-.031],[-.512*W,.148*H],...path,[.512*W,.148*H],[.51*W,-.031]]
    slab(g,back,.009,1.126,0xd0c6b3)
    if(g.far)return
    const band=[[-.156,-.025,.664],[-.147,.086,.856],[-.117,.109,.959],[-.086,.119,.891],
      [-.074,.059,.723],[-.019,.074,.838],[.048,.142,.922],[.051,.191,.98],[.076,.198,1],
      [.118,.243,.954],[.14,.229,.984],[.163,.117,.917],[.166,-.651,.89],[.097,-1.125,.847]]
    profile(g,path,band,white)
    profile(g,[[-W*.516,0],[W*.516,0]],[[0,-.78],[0,.211],[.091,.209],[.144,.134],
      [.173,.128],[.19,.089],[.22,.066],[.241,0]],white)
    const width=min(W*.471,H*.709)
    g.panel(0,.447*H,.019,width,H*.581,0xc2bba9,S.Fleury)
    g.stamp(relief(S.Fleury,.83),0,.447*H,.019,0,88,width,H*.581,.089,0xd6cdb9)
    if(g.near){
      fillet(g,border(path,-.247),.077,.036,bone)
      const arc=curve([[-width*.521,.283*H],[-width*.561,.476*H],[-width*.481,.665*H],
        [-width*.217,.777*H],[0,.834*H],[width*.22,.781*H],[width*.481,.669*H],
        [width*.561,.476*H],[width*.521,.283*H]],7)
      fillet(g,arc,.169,.067,white)
      fillet(g,border(arc,.082),.122,.033)
      profile(g,[[-width*.512,.147*H],[width*.512,.147*H]],
        [[-.052,.0],[-.042,.09],[.009,.127],[.048,.121],[.064,.059],[.069,0]])
      for(const s of pair){
        const a=width*.519*s
        fillet(g,[[a,.156*H],[a,.298*H]],.134,.049)
      }
      g.stamp(swag,0,H*.896,.162,0,76,.649,.652,.943,white)
    }
    for(const s of pair){
      const r=min(W*.097,H*.14)
      volute(g,s*W*.392,H*.136,.164,r,1.39*s+PI*.5*(1-s),s,white,1.31)
      volute(g,s*.278*W,H*.552,.181,r*.479,PI*.5,-s,white,1.47)
      if(g.near)g.stamp(swag,s*W*.267,H*.344,.05,0,67,.781,1.103,.983,white)
    }
    vessel(g,0,H+.035,-.415,1.004,white,false)
  })
}

// A complete raised Roman numeral ring including the individual serifs.
function enamel(g,near){
  const ivory=0xe3dab9,black=0x152125
  const ring=(r,z0,width,col,mat)=>{
    const points=Array.from({length:near?85:41},(_,j)=>{
      const a=TAU*j/(near?84:40)
      return [r*sin(a),r*cos(a),z0]
    })
    g.pipe(points,width,col,near?9:5,mat)
  }
  const N=near?82:40
  g.rod([0,0,-.192],[0,0,.048],1.13,1.113,white,N,S.Stone)
  g.patch(N,1,(u,v)=>[v*1.087*sin(TAU*u),v*1.087*cos(TAU*u),.062],black,S.Coating)
  ring(1.024,.069,.047,ivory,S.Marble)
  ring(.944,.078,.011,brass,S.Bronze)
  ring(.573,.072,.014,brass,S.Bronze)
  ring(.491,.073,.005,ivory,S.Bronze)
  for(let j=0;j<60;j++){
    const a=TAU*j/60
    const c=cos(a),s=sin(a)
    const pt=(r,x=0,z=.093)=>[s*r+x*c,c*r-x*s,z]
    const bold=j%5===0
    g.rod(pt(.912),pt(bold?.85:.881),bold?.016:.007,bold?.014:.007,brass,5,S.Bronze)
    if(!bold)continue
    const text=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j/5]
    const stroke=(x,y,X,Y,w=.012)=>{
      g.rod(pt(y,x),pt(Y,X),w,w,ivory,near?6:4,S.Bronze)
    }
    for(let i=0;i<text.length;i++){
      const x=(i-.5*(text.length-1))*.089
      let a=.631,b=.821
      if(text[i]==='I'){
        stroke(x,a,x,b)
        if(near)for(let y of [a,b])stroke(x-.027,y,x+.027,y,.007)
      }else if(text[i]==='V'){
        stroke(x,a,x-.039,b)
        stroke(x,a,x+.043,b,.008)
      }else{
        stroke(x-.032,b,x+.035,a)
        stroke(x+.035,b,x-.032,a,.008)
      }
    }
    if(near)g.orb(...pt(.391),.018,.018,.015,brass,S.Bronze,7,4)
  }
  for(const [a,L,z] of [[-.952,.544,.131],[1.061,.818,.194]]){
    const xy=(r,x=0)=>[r*sin(a)+x*cos(a),r*cos(a)-x*sin(a)]
    slab(g,[xy(-.157,-.044),xy(L*.691,-.021),xy(L*.713,-.049),
      xy(L,0),xy(L*.713,.049),xy(L*.691,.021),xy(-.157,.044)],z,.029,brass,S.Bronze)
    g.orb(...xy(L*.549),z,.053,.053,.018,brass,S.Bronze,15,6)
  }
  g.orb(0,0,.206,.078,.078,.038,brass,S.Bronze,17,7)
}
function clock(g){enamel(g,true)}
function clockSide(g){enamel(g,false)}
clock.level=d=>d<24?clock:clockSide
export function clockFace(g,x,y,z,r){
  if(g.near)g.stamp(clock,x,y,z,0,176,r)
  else g.rod([x,y,z-.24],[x,y,z+.074],r,r,0x343633,15,S.Stone)
}
