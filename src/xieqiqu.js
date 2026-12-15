// Three-storey music hall and the two glazed pavilions at Xieqiqu.
// The number of windows, twin staircases and suspended garlands are read
// from the prints. Roof colour and the surviving glazes' positions are
// interpretive. The rear has its own elevation and smaller formal garden.
import * as S from './surfaces.js'
import {white,bone,shadow,volute,slab,profile,curve,fillet} from './mouldings.js'
import {pillar,vessel,gallery,flight} from './orders.js'
import {relief,stoneCourse,floralPanel} from './reliefs.js'
import {casement} from './sashes.js'
import {windowPane} from './glass.js'
import {castOrnament} from './carving.js'
import {PI,TAU,max,min,sin,cos,atan2,round,abs,hypot,mix,tint} from './math.js'
import {roof,pointedRoof} from './roof.js'
import {pitch} from './tiles.js'
import {ground as G} from './world.js'
import {formalTree,parterre} from './topiary.js'
import {poolY,basin,jet} from './basins.js'
import {petalBasin} from './crabapple.js'

const first=6.124,second=12.607,cornice=18.357
const pair=[-1,1]
const violet=0x725062,blue=0x256a7b,leaf=0x338474, ochre=0xd18a37
const rose=0xecd2ba
const shell=castOrnament('swag',S.Marble,9,48)
const masks=castOrnament('mascaron',S.Marble,9,43)
function enamel(g,x,y,z,width,h,id=S.EnamelPeony,d=.116) {
  if(g.far)return
  g.box(x,y,z-.04,width+.113,h+.114,.092,bone,S.Stone)
  g.panel(x,y,z+.008,width,h,0xddd6ca,id)
  if(!g.near)return
  g.stamp(relief(id),x,y,z+.009,0,35,width,h,d,0xfffbef)
  for(const s of pair){
    g.box(x+s*(width/2+.014),y,z+.034,.047,h+.074,.074,blue,S.Kiln)
    g.box(x,y+s*(h/2+.014),z+.034,width+.067,.047,.074,ochre,S.Kiln)
  }
}
function ribbon(g,x,y,z,width,h,repeat=0){
  if(g.far)return
  const n=repeat||round(width/h)
  g.panel(x,y,z,width,h,0xe5dfcc,S.EnamelLeaf,n)
  for(const s of pair)g.box(x,y+s*(h*.5+.022),z,width+.018,.047,.064,ochre,S.Kiln)
}
function ledge(g,x,H,z,W,D,cap=false){
  g.at(x,H,z,0,()=>{
    if(g.far){g.box(0,-.133,0,W+.883,.371,D+.871,white,S.Stone);return}
    const l=W*.5,m=D*.5
    const sections=g.near?[[-.554,.084],[-.473,.149],[-.463,.214],[-.391,.229],
      [-.333,.191],[-.242,.242],[-.224,.279],[-.179,.357],[-.153,.367],[-.118,.409],
      [-.096,.466],[-.047,.488],[.048,.488],[.09,.455],[.111,.385]]:
      [[-.512,.078],[-.176,.279],[-.148,.46],[.067,.454]]
    stoneCourse(g,sections.map(([a,b])=>[a,l+b,m+b]),white)
    if(g.near){
      const N=round(W/.512)
      for(const s of pair)for(let j=0;j<N;j++){
        const u=W*((j+.5)/N-.5)
        g.box(u,-.248,s*(m+.23),.179,.215,.267,0xd6c7ae,S.Stone)
      }
    }
    if(cap)for(const s of pair)g.at(0,0,0,s>0?0:PI,()=>{
      ribbon(g,0,-.628,m+.147,W+.246,.193)
    })
  })
}
function flute(g){
  const well=[[-.136,.49,.343],[.133,.488,.341],[.186,.479,.327],[.196,.452,.316],
    [.232,.399,.321],[.287,.373,.274],[.316,.346,.261],[.333,.348,.273],
    [.39,.347,.279],[.401,.33,.279],[.439,.339,.282]]
  stoneCourse(g,well,bone)
}
function pilaster(g,x,y,z,h,col=bone){
  g.at(x,y,z,0,()=>{
    if(g.far){g.box(0,h/2,0,.67,h,.43,col,S.Stone);return}
    g.box(0,h/2,0,.648,h-.273,.455,col,S.Stone)
    if(g.near){
      g.stamp(flute,0,0,0,0,102,1)
      g.stamp(shell,0,h-1.081,.229,0,54,.513,.551,.866,0xd9d2bc)
      for(const s of pair){
        g.box(s*.282,h*.5,.244,.042,h-1.112,.043,white,S.Stone)
        g.box(s*.237,h*.5,.242,.033,h-1.217,.03,shadow,S.Stone)
      }
    }
    g.box(0,h-.466,.022,.801,.372,.591,white,S.Stone)
    g.box(0,h-.267,.021,.889,.083,.676,white,S.Stone)
    g.box(0,h-.143,.041,.996,.206,.797,white,S.Stone)
    enamel(g,0,h-.46,.333,.454,.298,S.EnamelPeony,.063)
  })
}
function pierBase(g,x,y,z,h,r) {
  g.at(x,y,z,0,()=>{
    if(g.far)return
    stoneCourse(g,[[0,r*1.94,r*1.859],[.11,r*1.96,r*1.869],[.163,r*1.811,r*1.691],
      [.211,r*1.727,r*1.636],[h-.128,r*1.672,r*1.601],[h-.119,r*1.721,r*1.674],
      [h-.047,r*1.869,r*1.724],[h,r*1.843,r*1.726]],bone)
    enamel(g,0,h*.51,1.613*r,r*2.57,h*.47,S.EnamelShell,.066)
  })
}
function rustic(g,w,h,x,z){
  if(g.far)return
  const n=max(1,round(w/1.273)),count=round(h/.561)
  const a=h/count
  for(let j=0;j<count;j++){
    const N=n+(j%2)
    for(let i=0;i<N;i++){
      const W=w/N
      const c=tint(j%2?0xb4a694:0xd4c9b6,.94+.06*sin(i*1.381+j*3.14))
      g.box(x-w*.5+(i+.5)*W,a*(j+.5),z,W-.033,a-.029,(j%2?.17:.246),c,S.Stone)
    }
  }
}

function centre(g) {
  const W=18.883,D=13.712
  g.box(0,first*.5,0,W,first,D,0xc3b7a3,S.Blocks)
  g.box(0,first+(cornice-first)*.5,0,W,cornice-first,D,rose,S.Stucco)
  for(const s of pair)g.at(0,0,0,s>0?0:PI,()=>g.at(0,0,D*.5,0,()=>{
    for(let j=-1;j<=1;j++){
      const x=4.693*j
      casement(g,x,second+1.114,.018,1.997,3.039,1,S.EnamelPeony)
      if(s===-1)windowPane(g,x,first+.212,.018,2.491,4.933,true)
      else casement(g,x,first+(j?.896:.139),.021,2.041,j?3.691:4.582,j?1:0,S.EnamelShell)
      if(!g.far&&s===-1)enamel(g,x,first+5.412,.121,.686,.465,S.EnamelShell)
    }
    for(const side of pair){
      for(const i of [0,1,2]){
        const u=side*[2.35,7.109,9.063][i]
        const r=i===2?.284:.328
        pillar(g,u,second+.076,.266,cornice-second-.602,r)
        pierBase(g,u,first+.046,.277,.863,r)
        pillar(g,u,first+.904,.298,second-first-1.396,r)
        if(g.near){
          g.stamp(shell,u,second-1.951,.519,0,48,r*1.218,.612,.521,white)
          g.stamp(shell,u,cornice-1.992,.477,0,41,r*1.223,.587,.514,white)
        }
      }
      for(let j=0;j<2;j++)enamel(g,8.118*side,first+1.429+j*1.766,.042,.691,.716,j?S.EnamelPeony:S.EnamelShell)
      windowPane(g,side*7.416,.328,.029,2.215,4.641)
      for(const k of [5.887,8.94])rustic(g,.819,first-.451,side*k,.027)
    }
    ribbon(g,0,first-.644,.081,W,.273)
    if(!g.far)g.box(0,second+.223,0,W+.127,.239,.38,white,S.Stone)
  }))
  for(const s of pair)g.at(0,0,0,s*PI*.5,()=>g.at(0,0,W*.5,0,()=>{
    for(let i=-1;i<=1;i++)casement(g,i*4.127,second+1.016,.014,1.771,3.237,1)
    for(let i=-1.5;i<=1.5;i++)pilaster(g,i*4.131,second+.028,.105,cornice-second-.378)
  }))
  ledge(g,0,first,0,W,D)
  ledge(g,0,second,0,W,D,true)
  ledge(g,0,cornice,0,W,D,true)
  roof(g,W+1.616,D+1.616,cornice+.346,{style:'wudian',col:violet,trim:blue,
      rise:4.281,lift:.193,edge:.148,projection:.764})
  if(!g.far)for(const s of pair)g.at(0,0,0,s>0?0:PI,()=>{
    ribbon(g,0,cornice+4.841,.221,W-D-.212,.242,9)
  })
}

function wing(g,s) {
  const W=10.371,D=11.988
  g.box(0,first*.5,0,W,first,D,0xc8baa3,S.Blocks)
  g.box(0,(second+first)*.5,0,W,second-first,D,0xead0b9,S.Stucco)
  for(const j of [0,2,s>0?1:3]){
    const d=(j%2?W:D)*.5,width=j%2?D:W
    g.at(0,0,0,j*PI*.5,()=>g.at(0,0,d,0,()=>{
      const spacing=width*.391
      for(const k of pair){
        casement(g,k*spacing*.5,first+1.148,.021,2.035,3.54,1,k===1?S.EnamelPeony:S.EnamelShell)
        pilaster(g,k*(width*.5-.364),first+.212,.123,second-first-.648)
        if(!g.far)pilaster(g,k*(width*.5-1.283),first+.241,.054,second-first-.717)
      }
      pilaster(g,0,first+.194,.084,second-first-.652)
      if(j!==0){
        for(const k of pair)windowPane(g,k*spacing*.5,.562,.05,1.966,4.294)
        for(const k of [-1,0,1])rustic(g,1.757,first-.382,k*(width*.5-.918),.048)
      }else{
        for(const k of pair){
          windowPane(g,k*spacing*.5,.232,.047,2.267,4.879)
          rustic(g,1.813,first-.426,k*(width*.5-.94),.087)
        }
        rustic(g,1.288,first-.431,0,.099)
      }
      ribbon(g,0,first-.622,.14,width,.23)
      if(j===0||j===2){
        for(const k of [-1,0,1])vessel(g,k*(width*.5-.497),second+1.161,-.083,k?1.318:.992,white,false)
      }
      g.at(-width*.5,second+.124,-.05,0,()=>gallery(g,width))
    }))
  }
  ledge(g,0,first,0,W,D)
  ledge(g,0,second,0,W,D,true)
  if(!g.far)g.box(0,second+.113,0,W,.027,D,0xbebcb4,S.Floor)
}

function volume(w,x,z,W,D,H,a,col,draw){
  w.roofs.push({x,z,w:W,d:D,a,col})
  w.block(x,z,W+.468,D+.398,G-.21,H+.39,a)
  w.reserve(x,z,W+1.424,D+1.424,a)
  w.draw(x,G,z,a,draw)
}
export function musicHall(w,X,Z) {
  volume(w,X,Z,18.879,13.712,cornice,0,violet,centre)
  doubleFlight(w,X,Z)
  for(const s of pair)volume(w,X+s*14.605,Z,10.329,11.988,second,0,0xd9d1c2,g=>wing(g,s))
}

const top=first+.082, landing=2.96, radius=9.814
const bow=x=>17.01-2.873*(x/radius)**2
const angle=x=>atan2(5.746*x,radius**2)
const kSide=radius+.018
function wreath(g) {
  // Deeply modelled pierced scrolls in the open gallery, visible from
  // both sides of the walkway. An actual clearance under each curl.
  for(let s of pair){
    let line=curve([[s*1.166,.774],[s*.963,.692],[s*.744,.421],[s*.487,.277],
      [s*.416,.427],[s*.533,.533],[s*.642,.453]],5)
    g.pipe(line.map(([x,y])=>[x,y,0]),.066,bone,9,S.Stone)
    let wave=curve([[s,.15],[s*.682,.219],[s*.419,.414],[s*.206,.369],[s*.109,.614],[0,.796]],5)
    g.pipe(wave.map(([x,y])=>[x,y,.014]),.072,white,9,S.Stone)
    for(let sign of pair){
      g.pipe(wave.map(([x,y])=>[x,y,.098*sign]),.036,bone,6,S.Stone)
      g.pipe(line.map(([x,y])=>[x,y,.069*sign]),.024,white,6,S.Stone)
    }
  }
  g.orb(0,.508,0,.192,.349,.114,white,S.Stone,14,9)
  for(const s of pair){
    g.orb(0,.515,.106*s,.134,.211,.063,bone,S.Stone,12,7)
  }
}
function wreathSmall(g){
  for(let s of pair)g.pipe([[s*1.12,.781,0],[s*.922,.732,0],[s*.52,.31,0],
     [s*.269,.263,0],[0,.828,0]],.121,white,6,S.Stone)
}
wreath.level=d=>d<28?wreath:wreathSmall
function arc(g){
  const R=radius
  const q=g.near?84:30
  const back=10.361
  // Each cornice course follows the actual parabola of the retaining wall.
  const edge=(u,d)=>{
    const x=(2*u-1)*R,a=angle(x)
    return [x+d*sin(a),bow(x)+d*cos(a)]
  }
  g.patch(q,1,(u,v)=>{
    let [x,z]=edge(u,.072)
    return [x,landing,mix(z,back,v)]
  },0xd8cbb7,S.Floor,4.349,1.46)
  for(const s of pair){
    const r=bow(R)-back
    g.box(s*R,landing*.5-1,back+r*.499,.05,landing+2,r,shadow,S.Blocks)
  }
  function courses(p,col,mat=S.Stone){
    for(let i=1;i<p.length;i++){
      const [y,d]=p[i-1],[h,D]=p[i]
      g.patch(q,1,(u,v)=>{
        const [x,z]=edge(u,mix(d,D,v))
        return [x,mix(y,h,v),z]
      },col,mat,7.467,hypot(y-h,d-D)*.4)
    }
  }
  courses([[-.207,0],[landing-.47,0]],shadow,S.Blocks)
  if(g.far)return
  courses([[-.155,.181],[.22,.19],[.258,.136],[.347,.077],[.412,.123],[.451,-.022]],bone)
  courses([[2.291,.017],[2.37,.154],[2.432,.161],[2.461,.201],[2.621,.203],
    [2.678,.242],[2.704,.374],[2.763,.427],[2.798,.461],[2.883,.447],
    [2.921,.414],[landing,.383],[landing,-.211]],white)
  // Coped rail with two carved faces, and mortised square posts.
  const rail=section=>courses(section.map(([y,d])=>[landing+y,d]),white)
  rail([[-.025,-.203],[.173,-.204],[.201,-.166],[.212,.184],[.186,.219],
        [.14,.223],[.106,.264],[-.019,.267]])
  rail([[.782,.161],[.821,.179],[.863,.218],[.926,.233],[.947,.272],[1.026,.274],
    [1.067,.242],[1.067,-.241],[1.049,-.27],[.936,-.275],[.891,-.226],
    [.801,-.183],[.782,-.161],[.782,.161]])
  for(let i=-4;i<=4;i++){
    const x=i*R/4,a=angle(x),z=bow(x)
    g.at(x,0,z,a,()=>{
      const r=.179
      g.box(0,landing+.541,0,.391,1.126,.591,bone,S.Stone)
      g.box(0,landing+1.069,0,.547,.135,.669,white,S.Stone)
      g.box(0,landing+.973,.047,.51,.111,.632,shadow,S.Stone)
      for(const side of pair)g.at(0,0,0,side===1?0:PI,()=>enamel(g,0,landing+.512,.304,.314,.448,S.EnamelPeony,.049))
      pillar(g,0,.329,.047,2.076,r)
    })
    if(i===4)continue
    const X=x+R/8,A=angle(X),Z=bow(X),L=R*.25/cos(A)
    g.stamp(wreath,X,landing+.011,Z-.038,A,124,L/2.427,1,1)
    g.at(X,0,Z,A,()=>{
      const W=.895*L,H=1.638
      g.panel(0,1.394,.024,W,H,bone,i%2?S.ScrollLeaf:S.Fleury)
      g.stamp(relief(i%2?S.ScrollLeaf:S.Fleury),0,1.394,.026,0,47,W,H,.123,0xded8c7)
      for(const s of pair)g.box(0,1.398+s*H/2,.063,W,.062,.133,white,S.Stone)
    })
  }
}
function upperNiche(g){
  const diff=top-landing
  g.box(0,.485*diff,0,8.197,diff*1.022,.372,0xc8b99e,S.Stone)
  for(const s of pair){
    const x=2.742*s
    g.at(x,0,.194,0,()=>{
      stoneCourse(g,[[0,1.381,.49],[.221,1.379,.489],[.344,1.316,.43],
        [.404,1.253,.414],[2.721,1.253,.411],[2.754,1.299,.427],[2.792,1.316,.461],
        [2.911,1.334,.479],[3.062,1.379,.528],[diff,1.431,.559]],bone)
      if(g.far)return
      g.panel(0,1.53,.429,2.041,2.143,0xbeb194,S.ScrollLeaf)
      g.stamp(relief(S.ScrollLeaf),0,1.531,.431,0,64,2.041,2.143,.144,bone)
      for(const k of pair){
        g.box(k*1.033,1.531,.463,.054,2.173,.112,white,S.Stone)
        g.box(0,1.531+k*1.078,.463,2.077,.062,.117,white,S.Stone)
      }
      galleryRiser(g)
      vessel(g,0,diff+1.047,0,1.826,0xb28b52,true)
      for(let k of pair)vessel(g,k*.944,diff+.993,0,1.161,white,false)
    })
  }
  if(g.far)return
  const bow=curve([[-1.377,.01],[-1.369,1.571],[-1.291,2.48],[-.977,3.034],
    [-.461,3.308],[0,3.556],[.549,3.294],[.977,3.034],[1.291,2.48],[1.369,1.571],[1.377,.01]],6)
  slab(g,bow,.303,.439,0x968874,S.WetStone)
  profile(g,bow,[[-.132,.301],[-.108,.434],[-.061,.509],[.016,.554],
    [.119,.539],[.126,.638],[.174,.629],[.196,.613],[.212,.079]],white)
  for(let i=0;i<11;i++){
    const a=(i/10-.5)*PI*.985
    const line=curve([[.138*sin(a),2.006+.173*cos(a),.469],[.797*sin(a),2.142+.769*cos(a),.366],
      [1.208*sin(a),2.011+1.116*cos(a),.401]],4)
    g.pipe(line,.046,bone,7,S.Stone)
  }
  g.stamp(masks,0,1.868,.391,0,128,.691,.691,.691,0xcabda5)
  g.at(0,0,1.194,0,()=>{
    g.lathe(0,0,[[.005,.977],[.141,.982],[.236,.639],[.267,.49],[.477,.346],
      [.648,.371],[.797,.892],[.894,1.039],[1.002,1.071],[1.019,1.007],[.948,.798],
      [.889,.542],[.866,0]],0xc6bda7,S.WetStone,42)
  })
}
function galleryRiser(g) {
  g.box(0,top-landing+.534,0,2.739,1.029,.692,bone,S.Stone)
  g.box(0,top-landing+1.03,0,2.809,.112,.844,white,S.Stone)
  for(let j=-1;j<=1;j++)enamel(g,j*.852,top-landing+.527,.358,.677,.639,j?S.EnamelLeaf:S.EnamelPeony,.093)
}
function doubleFlight(w,X,Z){
  const W=4.097,L=kSide-W
  const Y=G+top,B=G+landing,deck=Z+9.472
  const span=3.681,width=3.693
  w.platform(X,deck,2*W,span+1.481,Y,G-.131)
  w.draw(X,G,Z,0,arc)
  w.draw(X,B,Z+12.051,0,upperNiche)
  jet(w,[X,B+1.656,Z+12.932],[X,B+.965,Z+13.618],.215,.047)
  w.spillways??=[]
  w.spillways.push({fill:(u,v)=>[X+.912*v*sin(TAU*u),B+.971,Z+13.245+.912*v*cos(TAU*u)],quiet:true})
  w.block(X,Z+13.24,1.887,2.041,B,.981)
  for(const s of pair){
    const U=X+s*(kSide+width/2)
    flight(w,X+W*s,deck,span,Y,B,L,s*PI/2)
    w.draw(X+s*(kSide+W)*.5,G,deck,0,g=>g.box(0,landing*.5-.037,0,L,landing+.047,span,0xc5b99f,S.Blocks))
    w.platform(U,Z+10.779,width,6.347,B,G-.121,0,bone)
    flight(w,U,Z+13.951,width,B,G,6.276,0)
    w.draw(U,B,Z+7.761,0,g=>{
      g.at(-width*.5,0,0,0,()=>gallery(g,width))
      g.at(s*width*.5,0,0,-PI/2,()=>gallery(g,6.209))
    })
    w.draw(X+s*2.719,Y,Z+12.248,0,g=>{
      if(g.far)return
      for(const k of pair)g.box(k*.918,.572,0,.109,1.109,.726,white,S.Stone)
    })
  }
  for(let i=-4;i<=4;i++){
    const x=i*radius*.25,z=bow(x),a=angle(x)
    const r=i?.401:.476
    const d=.231+.715*r
    w.draw(X+x,B,Z+z,a,g=>{
      if(!g.near)return
      g.stamp(masks,0,-.436,.231,0,115,r,r,r,0xdbcbb3)
      if(i%2===0)vessel(g,0,1.107,0,i?.804:1.168,white,false)
    })
    jet(w,[X+x+d*sin(a),B-.436-.301*r,Z+z+d*cos(a)],
      [X+x*(.913+.012*abs(i)),poolY,191.17-.764*abs(i)],1.16-.059*abs(i),i?.055:.078)
    if(i===4)continue
    const u=x+radius*.125,v=bow(u)
    w.walk(X+u,Z+.5*(v+10.379),radius*.25,v-10.379,B)
    w.block(X+u,Z+v,radius*.25/cos(angle(u)),.371,B-.266,1.36,angle(u))
  }
  w.block(X,Z+12.433,8.299,.701,B,5)
}

// The small recessed garden on the north side. Keep the route from the
// maze open between the two parterres and along both flights of stairs.
function rear(w,X,Z){
  const y=G+first+.128,d=3.716
  w.platform(X,Z-8.267,13.974,d,y,G-.308,0,bone)
  w.draw(X,G,Z-8.267,PI,g=>{
    if(g.far)return
    g.at(-6.891,first+.139,d/2-.146,0,()=>gallery(g,13.782))
    for(let j=-2;j<=2;j++){
      const u=j*2.726
      g.at(u,0,d*.5,0,()=>{
        g.panel(0,3.07,.028,2.458,4.37,0xbfb6a6,j%2?S.Swag:S.Fleury)
        g.stamp(relief(j%2?S.Swag:S.Fleury),0,3.07,.031,0,40,2.431,4.317,.127,bone)
        for(const s of pair){
          g.box(s*1.274,3.075,.093,.081,4.611,.194,white,S.Stone)
          g.box(0,3.075+s*2.261,.089,2.598,.096,.192,white,S.Stone)
        }
      })
    }
    for(let j=0;j<=5;j++){
      const u=(j-2.5)*2.726
      pilaster(g,u,.171,d*.5+.238,5.836)
      vessel(g,u,first+1.14,d*.5-.142,1.243,bone,false)
    }
    for(let k of pair)g.box(0,3.066+k*2.792,d*.5+.162,14.403,.263,.597,white,S.Stone)
  })
  for(const s of pair){
    const end=6.961+6.417,b=G+landing
    flight(w,X+s*6.961,Z-8.267,d,y,b,6.417,s*PI/2)
    w.draw(X+s*10.178,G,Z-8.267,PI,g=>g.box(0,landing*.5-.086,0,6.432,landing+.169,d+.037,bone,S.Blocks))
    w.platform(X+s*(end+1.873),Z-8.267,3.776,d,b,G-.354,0,bone)
    w.draw(X+s*(end+1.873),b,Z-8.267,-PI*s/2,g=>{
      g.at(-d/2,0,-1.831,0,()=>gallery(g,d))
    })
    flight(w,X+s*(end+1.879),Z-10.132,d,b,G,5.482,PI)
  }
}
const greens=0x968059
function floralBowl(g){
  const col=0xd0c0a4
  const steps=g.near?73:24
  g.lathe(0,0,[[-.62,1.44],[-.18,1.434],[-.127,1.421],[-.097,1.34],[.096,1.31],[.137,1.297],
    [.159,1.197],[.199,1.194],[.266,1.14],[.31,1.146],[.317,1.047],[.327,.879],
    [.354,.808],[.372,.761],[.473,.77],[.529,.658],[.575,.592],[.941,.588],
    [.981,.674],[1.039,.697],[1.074,.637],[1.126,.732],[1.187,1.028],
    [1.28,1.219],[1.315,1.238],[1.378,1.219],[1.413,1.185],[1.413,1.102],
    [1.373,1.09],[1.316,.783],[1.309,0]],col,S.WetStone,steps)
  g.lathe(0,0,[[1.296,.573],[1.629,.517],[1.668,.576],[1.711,.613],[1.74,.68],
    [1.791,.791],[1.876,.795],[1.933,.692],[2.126,.267],[2.179,.232],[2.269,.249],
    [2.313,.304],[2.446,.206],[2.559,.22],[2.673,.293],[2.749,.321],
    [2.841,.261],[2.891,.209],[2.979,.24],[3.014,.313],[3.058,.342],
    [3.119,.328],[3.211,.264],[3.251,.133],[3.161,.095],[3.139,0]],greens,S.Bronze,steps)
  if(!g.near)return
  for(let j=0;j<12;j++)g.at(0,0,0,TAU*j/12,()=>{
    g.stamp(shell,0,.737,.585,0,41,.316,-.377,.647,bone)
    g.orb(0,.577,.631,.083,.159,.094,bone,S.Stone,9,6)
    g.pipe(curve([[0,2.41,.202],[.027,2.623,.381],[.062,2.677,.455],[.064,2.756,.369],
      [.061,2.713,.314]],5),.044,greens,7,S.Bronze)
    if(j%3===0)g.stamp(masks,0,1.846,.642,0,71,.342,.341,.327,0x836c44)
    g.patch(6,10,(u,v)=>{
      const a=(u-.5)*.516*(.1+.914*sin(PI*v)**.64)
      const d=.553+.667*v-.157*v*v+.184*sin(v*PI)*sin(u*PI)
      return [d*sin(a),.989+v*.327,d*cos(a)]
    },white,S.WetStone)
  })
}
function chain(g,L,coarse=false){
  for(let i=0;i<2;i++){
    const centre=t=>[L*t,i?.904-.278*sin(t*PI):.653-.373*sin(t*PI),0]
    if(g.far)return
    if(coarse){
      g.pipe(Array.from({length:9},(_,j)=>centre(j/8)),.012,0x493f31,5,S.Bronze)
      continue
    }
    const count=round(L/.085)
    for(let j=0;j<=count;j++){
      const t=j/count
      const a=centre(t)
      const A=atan2(-PI*(i?.278:.373)*cos(t*PI),L)
      const ring=Array.from({length:11},(_,k)=>{
        const x=.059*cos(TAU*k/10),h=.0272*sin(TAU*k/10),y=j%2===0?h:0,z=j%2===0?0:h
        return [a[0]+x*cos(A)-y*sin(A),a[1]+x*sin(A)+y*cos(A),z]
      })
      g.pipe(ring,.0083,0x5d5044,5,S.Bronze)
    }
  }
}
function chrysanthemum(w,X,Z) {
  basin(w,X,Z,4.457,4.457,.092,8)
  w.draw(X,poolY,Z,0,floralBowl)
  const count=16
  for(let j=0;j<count;j++){
    const angle=(j+.5)*TAU/count,next=angle+TAU/count
    const x=X+sin(angle)*5.479,z=Z+cos(angle)*5.479
    const u=X+sin(next)*5.479,v=Z+cos(next)*5.479
    w.draw(x,G,z,atan2(z-v,u-x),g=>{
      g.lathe(0,0,[[-.035,.179],[.122,.168],[.149,.121],[.234,.089],[.878,.081],[.891,.096],
          [.923,.114],[.987,.112],[1.066,.062]],white,S.Stone,g.near?19:7)
      if(!g.far){
        g.orb(0,1.122,0,.089,.107,.089,ochre,S.Bronze,12,7)
        if(g.near)g.detail(p=>chain(p,hypot(x-u,v-z)),0,0,0,0,12.61)
        if(!g.far)chain(g,hypot(x-u,v-z),true)
      }
    })
    w.block((x+u)*.5,(z+v)*.5,hypot(x-u,v-z),.19,G-.129,1.,atan2(z-v,u-x))
  }
  for(let i=0;i<5;i++){
    const a=i*TAU/5
    jet(w,[X+.021*sin(a),poolY+3.193,Z+.022*cos(a)],
      [X+1.69*sin(a),poolY,Z+1.69*cos(a)],3.183-.146*i,i?.021:.062)
  }
  for(let i=0;i<4;i++){
    const a=i*PI*.5
    const p=(d,h=0)=>[X+d*sin(a),poolY+h,Z+d*cos(a)]
    jet(w,p(.87,1.746),p(3.146),.878,.042)
    jet(w,p(3.748),p(1.903),2.121,.038)
  }
  w.spillways??=[]
  w.spillways.push({fill:(u,v)=>[X+1.104*v*sin(TAU*u),poolY+1.35,Z+1.104*v*cos(TAU*u)],quiet:true})
  for(let j=0;j<8;j++){
    w.spillways.push({x:X,y:poolY+1.392,z:Z,r:1.202,reach:.328,drop:1.43,breadth:.123,
      lipOnly:true,facing:j*PI/4+.157})
  }
}
export function northGarden(w,X,Z){
  rear(w,X,Z)
  chrysanthemum(w,X,Z-19.176)
  for(const s of pair){
    for(let i=0;i<2;i++){
      const x=X+(10.413+i*11.681)*s,z=Z-21.321
      parterre(w,x,z,G,5.411,9.124)
      formalTree(w,x,z-1.641,G+.041,5.413+i*1.846,3+i)
      formalTree(w,x,z+2.941,G+.011,2.923+i*1.156,2+i)
    }
    parterre(w,X+s*30.63,Z-4.491,G,7.611,26.711)
    for(let j=0;j<4;j++)formalTree(w,X+s*30.63,Z-13.628+6.491*j,G,8.61-1.63*(j%2),4)
  }
}

const crownR=4.822
const bay=crownR*cos(PI/8),size=crownR*sin(PI/8)
function pavilionCap(g,R,H,h) {
  const a=R*sin(PI/8),b=R*cos(PI/8)
  const f=(u,t)=>[(2*u-1)*a*(1-t),H+h*t*(.847+t*.451)+.064*(2*u-1)**4*(1-t)**2,b*(1-t)]
  const stop=.624
  const [x,y,z]=f(1,stop)
  for(let i=0;i<8;i++)g.at(0,0,0,i*PI/4,()=>{
    pitch(g,f,stop,2*a,9,9,i%2===0?violet:blue,leaf,false,.112,.51,a/b)
    if(!g.far){
      const rib=Array.from({length:12},(_,i)=>{
        const [x,y,z]=f(1,i*stop/11)
        return [x,y+.078,z]
      })
      g.pipe(rib,.114,ochre,8,S.Kiln)
      if(i%2===0)vessel(g,a,H+.069,b,.75,ochre,true)
      ribbon(g,0,y+.285,z+.017,2*x-.048,.332,5)
      vessel(g,x,y+.518,z,.836,ochre,true)
    }
  })
  g.lathe(0,0,[[y-.104,x/sin(PI/8)],[y+.452,x/sin(PI/8)],[y+.506,x/sin(PI/8)+.087],
      [y+.583,x/sin(PI/8)+.11],[y+.692,0]],bone,S.Stone,8,1,PI/8)
  if(!g.far)vessel(g,0,y+.681,0,.664,blue,true)
}
function octagon(g){
  const h=5.326,H=10.346
  const band=(profile,col=white,mat=S.Stone)=>g.lathe(0,0,profile.map(([y,r])=>[y,crownR+r]),col,mat,8,1,PI/8)
  band([[-.04,0],[.42,0],[.479,-.182],[h,-.182]],0xd8c7a9,S.Stucco)
  band([[h,-.327],[H,-.327]],rose,S.Stucco)
  band([[-.18,.646],[.109,.619],[.178,.544],[.242,.497],[.369,.481],[.451,.552],[.498,0]])
  band([[h-.468,.257],[h-.43,.414],[h-.272,.433],[h-.203,.62],
    [h-.135,.63],[h-.088,.688],[h+.022,.687],[h+.089,.583],[h+.107,.082],
    [h+.273,.084],[h+.446,-.158],[h+.503,-.193]])
  band([[H-.371,-.073],[H-.297,.108],[H-.168,.206],[H-.103,.316],
    [H+.027,.338],[H+.134,.31],[H+.166,.147],[H+.167,0]])
  for(let i=0;i<8;i++)g.at(0,0,0,i*PI/4,()=>{
    const alt=i%2===1
    const z=bay-.152,b=bay-.28
    if(alt){
      g.panel(0,2.646,z+.012,2.498,3.492,0xc6bba7,S.Rosette)
      g.stamp(relief(i%4===1?S.Fleury:S.Rosette),0,2.641,z+.015,0,34,2.335,3.441,.146,bone)
    }else windowPane(g,0,.55,z,1.873,3.901,true)
    for(let s of pair) {
      pillar(g,s*1.404,.492,bay+.145,4.439,.182)
      if(g.near){
        const angle=(alt?.132:-.091)*s
        g.at(s*1.447,.496,bay+.469,angle,()=>pillar(g,0,0,0,4.517,.153))
      }
    }
    if(!g.far){
      if(alt){
        for(let s of pair){
          g.box(0,2.684+1.721*s,z+.082,2.38,.094,.142,white,S.Stone)
          g.box(1.136*s,2.684,z+.084,.091,3.518,.141,white,S.Stone)
        }
      }
      ribbon(g,0,h-.678,bay+.158,2*size+.11,.391,8)
      g.box(0,h-.679,bay+.017,2*size+.111,.406,.275,bone,S.Stone)
    }
    if(alt) {
      const tile=i%4===1?S.EnamelShell:S.EnamelPeony
      g.panel(0,h+2.442,b+.025,2.431,2.871,0xd9c6a9,S.ScrollLeaf)
      g.stamp(relief(S.ScrollLeaf),0,h+2.444,b+.026,0,31,2.439,2.874,.073,bone)
      enamel(g,0,h+2.523,b+.118,1.584,1.789,tile,.157)
      for(let k of pair)g.stamp(shell,0,h+2.489+1.346*k,b+.097,0,37,1.221,k*.546,.865,white)
    }else casement(g,0,h+.887,b+.011,1.752,2.867,1,S.EnamelPeony)
    if(!g.far){
      pilaster(g,size-.192,h+.297,b+.119,H-h-.614)
      ribbon(g,0,H-.473,b+.083,2*size-.383,.221,10)
    }
  })
  pavilionCap(g,5.396,H+.209,3.297)
}

function arcade(g,L) {
  const r=L*.397,top=4.414,h=top-r,flat=4.89
  g.box(0,flat-.124,0,L+.448,.274,3.624,white,S.Stone)
  if(g.far){
    g.box(-.5*L,h*.5,0,.581,h,2.83,bone,S.Blocks)
    return
  }
  g.box(0,flat-.396,0,L+.13,.323,2.956,bone,S.Stone)
  for(const s of pair)g.at(0,0,s*1.392,s>0?0:PI,()=>{
    const n=g.near?25:12
    const ring=[]
    for(let i=0;i<=n;i++){
      const a=(i/n-.5)*PI
      ring.push([r*sin(a),h+r*cos(a)])
    }
    const haunch=[[-L*.5-.163,h],...ring,[L*.5+.163,h],[L*.5+.163,4.658],[-L*.5-.163,4.658]]
    slab(g,haunch,.013,.429,bone)
    g.box(-s*.5*L,h*.5,-.196,L*.193+.183,h+.021,.461,bone,S.Blocks)
    const path=[[-r,0],...ring,[r,0]]
    profile(g,path,g.near?[[.011,-.039,.648],[.015,.074,.894],[.074,.108],
        [.122,.114],[.131,.048,.819],[.231,.053],[.239,.123],[.277,.129],[.287,.032],[.288,-.02]]:
      [[0,.027],[.195,.097],[.196,0]],white)
    if(g.near){
      const j=r*.141
      slab(g,[[-j*.66,top-.135],[j*.66,top-.135],[j,top+.257],[-j,top+.257]],.166,.189,bone)
      g.stamp(shell,0,top-.094,.178,0,33,.411,.399,.693,white)
      enamel(g,0,top+.191,.182,.241,.269,S.EnamelShell,.067)
    }
    g.box(-s*.5*L,h-.082,-.129,.873,.19,.633,white,S.Stone)
    pillar(g,-s*L*.5,-.023,.093,4.507,.175)
    ribbon(g,0,4.541,.085,L+.132,.164,round(L/.285))
    g.box(0,4.723,.115,L+.31,.113,.532,white,S.Stone)
    g.at(-L*.5,flat,0,0,()=>gallery(g,L))
  })
}
export function galleryWings(w,X,Z) {
  for(const s of pair) {
    const u=X+s*26.908,v=Z+29.765
    w.roofs.push({x:u,z:v,w:2*bay,d:2*bay,a:0,col:blue})
    w.draw(u,G,v,0,octagon)
    w.block(u,v,2*bay+.65,2*bay+.65,G-.3,11)
    w.steps(u,v+bay+.417,2.691,G+.48,G,1.077,0)
    // Resample the bend by distance along it, keeping all arches
    // close to the same span even where the tangent changes rapidly.
    const point=t=>[X+s*(19.561+7.347*(1.-(1-t)**2.983)),Z+3.382+21.963*(.202*t+.798*t*t)]
    let stations=[...Array(101)].map((_,j)=>point(j/100))
    let L=0
    const lengths=stations.map(([x,z],i)=>{
      if(i)L+=hypot(x-stations[i-1][0],z-stations[i-1][1])
      return L
    })
    const count=7
    const pt=f=>{
      const target=L*f
      const i=max(1,lengths.findIndex(x=>x+.001>target))
      const t=(target-lengths[i-1])/(lengths[i]-lengths[i-1])
      return stations[i].map((a,j)=>mix(stations[i-1][j],a,t))
    }
    for(let j=0;j<count;j++){
      const [x,z]=pt(j/count),[U,V]=pt((j+1)/count)
      const a=atan2(z-V,U-x),mid=(x+U)*.5,d=(z+V)*.5
      const length=hypot(x-U,z-V)
      w.draw(mid,G,d,a,g=>arcade(g,length))
      w.roofs.push({x:mid,z:d,w:length,d:3.366,a,col:bone})
      for(const f of pair)w.block(x+1.25*f*sin(a),z+1.25*f*cos(a),.771,.672,G,4.854,a)
    }
    parterre(w,X+s*20.367,190.11,G,3.692,12.775)
    parterre(w,X+s*32.943,211.618,G,17.921,5.141)
    for(let j=0;j<3;j++)formalTree(w,X+s*(27.112+5.751*j),211.618,G+.112,4.712+(j%2)*2.171,3)
    for(let j=0;j<2;j++){
      const x=X+s*(19.08+j*2.893),z=205.662+j*2.44
      parterre(w,x,z,G,2.723,2.793)
      formalTree(w,x,z,G+.095,4.527+j*2.654,3)
    }
  }
}

function boundary(g,L){
  g.box(0,.139,0,L,.41,.649,bone,S.Stone)
  g.box(0,.369,0,L,.059,.543,white,S.Stone)
  gallery(g,L)
}
export function approach(w,X){
  const z=215.25
  w.flat(X,220.43,12.78,14.019,G)
  for(const s of pair){
    for(let j=0;j<3;j++){
      const x=X+s*(5.132+j*10.144)
      w.draw(x,G,z,s>0?0:PI,g=>boundary(g,10.144))
      w.block(x+s*5.073,z,10.155,.553,G,1.144)
    }
    for(const u of [5.089,35.636]){
      const x=X+s*u
      w.draw(x,G,z,0,g=>{
        stoneCourse(g,[[-.091,.716,.701],[.227,.718,.701],[.324,.624,.617],
          [.413,.56,.563],[.468,.593,.586],[1.164,.539,.548],[1.173,.566,.561],
          [1.218,.579,.586],[1.349,.627,.619],[1.391,.711,.691],[1.489,.711,.697],
          [1.531,.674,.634]],bone)
        for(let k=0;k<4;k++)g.at(0,0,0,k*PI/2,()=>enamel(g,0,.813,.591,.653,.539,S.EnamelPeony,.073))
        vessel(g,0,1.531,0,1.612,white,false)
      })
      w.block(x,z,1.332,1.344,G,2.162)
    }
    parterre(w,X+s*10.416,210.414,G,5.684,5.413)
    formalTree(w,X+s*10.416,210.134,G+.081,3.884,3)
    for(let i=0;i<3;i++){
      const x=X+s*(35.516+i*4.049),v=G-0.026
      parterre(w,x,178.411,G,3.686,18.996)
      for(let j=0;j<3;j++)formalTree(w,x,171.611+6.881*j,v,5.374+i,4)
    }
  }
}
