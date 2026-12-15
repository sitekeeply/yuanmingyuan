// Guanshuifa. Local +z is towards the viewer on the north side. The
// five leaves follow the chord of the arc, while the pilasters are radial.
import {PI,TAU,cos,sin,abs,atan2,hypot,tint,smooth,clamp,mix,min,max,round} from './math.js'
import * as S from './surfaces.js'
import {ground as G} from './world.js'
import {arch,urn,balusters} from './baroque.js'
import {clockFace} from './frontispiece.js'
import {castOrnament} from './carving.js'
import {stoneCourse,relief} from './reliefs.js'
import {curve,profile,fillet,volute,slab,white,bone,shadow} from './mouldings.js'
import {incense} from './bronzes.js'
import {seat} from './baldachin.js'

const pair=[-1,1],R=9.204,step=.263,C=221.342,Z=226.945,rise=.741,Y=G+rise
const cove=castOrnament('swag',S.Marble,10,35)
const wave=x=>2.342+1.102*(.5+.5*cos(PI*min(1,abs(x)/3.482)))
const apron=5.932
const stair=3.109
const lower=t=>1.601*t
function dais(g) {
  // A continuous scalloped nosing, with a break at every stone joint.
  const W=apron
  const front=(t,u)=>{
    const x=(2*u-1)*(stair+.948*t)
    return [x,wave(x/(1+.23*t))+lower(t)]
  }
  const back=-3.977
  g.box(0,-rise/2-.091,(back+1.92)/2,2*W,rise-.011,1.92-back,0xb7b1a1,S.Blocks)
  const n=g.near?9:2
  const flat=(l,r,z0,z1,k)=>{
    g.patch(n,1,(u,v)=>[mix(l,r,u),0,mix(z0(u),z1(u),v)],
      tint(0xb5afa0,.956+.034*cos(k*6.727)),S.Floor,(r-l)*.379,.443)
    if(g.near){
      const points=Array.from({length:n+1},(_,i)=>[mix(l,r,i/n),-.0066,z0(i/n)])
      g.pipe(points,.008,0x676156,4,S.Stone)
      g.pipe([[l,-.0066,z0(0)],[l,-.0066,z1(0)]],.008,0x676156,4,S.Stone)
    }
  }
  for(let k=0;k<14;k++){
    const l=W*(k/7-1),r=l+W/7
    const edge=u=>wave(mix(l,r,u))
    for(let j=0;j<7;j++){
      const start=1-j/7,end=start-1/7
      flat(l,r,u=>mix(back,edge(u),start),u=>mix(back,edge(u),end),k*9+j)
    }
  }
  for(let s of pair){
    const x=s*W
    g.box(s*(W+stair)/2,-rise*.52,1.411,W-stair,rise,.14+1.923,bone,S.Blocks)
    g.box(s*(W+stair)/2,-.091,2.314,W-stair,.163,.134,white,S.Stone)
    g.box(s*(W-.023),-.092,-.811,.122,.176,6.491,white,S.Stone)
  }
  for(let j=0;j<5;j++){
    const t=j/5,u=(j+1)/5,h=-rise*t,next=-rise*u
    const arc=v=>front(t,v),ahead=v=>front(u,v)
    const count=g.near?102:24
    const bands=g.near?[[next-.026,-.023,.804],[h-.096,-.023,.938],[h-.081,.004,.912],
      [h-.073,.033,.985],[h-.057,.048,1],[h-.022,.048,1],[h-.002,.029,1],[h,.0,1]]:
      [[next-.031,0,1],[h,0,1]]
    for(let b=1;b<bands.length;b++){
      const [y,z,a]=bands[b-1],[y2,z2,a2]=bands[b]
      g.patch(count,1,(u,v)=>{
        const [x,w]=arc(u)
        return [x,mix(y,y2,v),w+mix(z,z2,v)]
      },white,S.Stone,4,.072,(u,v)=>mix(a,a2,v))
    }
    if(j!==4)g.patch(count,1,(u,v)=>{
      const [x,z]=arc(u),[b,d]=ahead(u)
      return [mix(b,x,v),next,mix(d,z,v)]
    },bone,S.Stone,3.61,.18)
    for(const s of [0,1]){
      const [x,z]=arc(s)
      const [x2,z2]=ahead(s)
      const k=(b,c,y)=>[b,y,c]
      g.face(k(x,z,h),k(x,1.821,h),k(x,1.821,next-.037),k(x,z,next-.037),bone,S.Stone)
      g.face(k(x,1.82,next),k(x,z,next),k(x2,z2,next),k(x2,1.82,next),bone,S.Stone)
      if(j<4)g.face(k(x2,z2,next),k(x2,1.82,next),k(x2,1.82,next-.298),k(x2,z2,next-.298),bone,S.Stone)
    }
    if(!g.near)continue
    for(let i=1;i<9;i++){
      const k=(i+(j%2)*.41)/9
      const [x,z]=arc(k),[b,d]=ahead(k)
      g.pipe([[x,h-.012,z+.047],[x,h-.076,z+.044],[x,next,z-.021]],.004,shadow,4,S.Stone)
      if(j<4)g.pipe([[x,next-.004,z],[b,next-.004,d]],.005,0x858073,4,S.Stone)
    }
  }
}
function picture(g,x,y,z,w,h,design,depth=.062,reliefRatio=1){
  g.at(x,y,z,0,()=>{
    g.panel(0,0,.012,w,h,0xbfb5a5,design)
    if(!g.near)return
    g.stamp(relief(design,reliefRatio),0,0,.014,0,53,w,h,depth,0xc8beae)
    const m=min(.073,w*.084)
    for(let [a,b,d,c] of [[.12,.48,.043,bone],[.51,.33,.083,white],[.96,.618,.051,bone]]){
      let W=w+2*a*m,H=h+2*a*m
      for(let s of pair){
        g.box(W*s/2,0,d*.5-.002,b*m,H+b*m,d,c,S.Marble)
        g.box(0,H*s/2,d*.5-.005,W,b*m,d,c,S.Marble)
      }
    }
  })
}
function panel(g,k){
  const w=2*R*sin(step/2),center=R*(1-cos(step/2))
  g.box(0,2.98,center,w+.039,6.061,.499,0xd7d0be,S.Stone)
  if(g.far)return
  const a=w/2+.033
  stoneCourse(g,[[-.041,a,.42],[.041,a,.456],[.092,a,.456],[.118,a,.427],[.157,a,.409],
    [.184,a,.394],[.209,a,.332],[.827,a,.332],[.851,a,.377],[.884,a,.396],[.948,a,.423],
    [.967,a,.447],[1.022,a,.448],[1.037,a,.424],[1.066,a,.261]],white,S.Stone)
  const cornice=[[5.833,a,.346],[5.876,a,.378],[5.888,a,.388],[5.921,a,.414],[5.946,a,.393],
    [6.127,a,.393],[6.167,a,.452],[6.177,a,.463],[6.219,a,.468],
    [6.255,a,.498],[6.279,a,.513],[6.331,a,.517],[6.379,a,.589],[6.435,a,.614],
    [6.494,a,.629],[6.521,a,.586],[6.567,a,.391]]
  stoneCourse(g,cornice,bone,S.Stone)
  const design=[S.Casque,S.Banners,S.Trumpets][abs(k)]
  picture(g,0,3.435,center+.254,k===0?1.32:1.183,3.627,design,.127,2.789)
  picture(g,0,.517,.333,1.447,.397,S.Swag,.043,.841)
  g.at(0,0,-.253+center,PI,()=>{
    const flowers=[S.Phoenix,S.Fallow,S.WhiteCrane,S.Mandarin,S.HillView]
    picture(g,0,3.546,.009,1.673,2.456,flowers[k+2],.064,1.448)
  })
  if(!g.near)return
  for(let i=-5;i<6;i++)g.box(i*.21,6.074,.421,.113,.179,.119,white,S.Stone)
  for(let s of pair){
    const start=curve([[0,5.481],[.267*s,5.428],[.449*s,5.518],[.618*s,5.434],[.697*s,5.309]],7)
    fillet(g,start,.417,.034,white)
    volute(g,s*.347,5.456,.389,.143,s*1.18,s,white,2.384)
    const crown=curve([[0,6.869],[.318*s,6.821],[.606*s,6.702],[.812*s,6.773],[1.109*s,7.042]],7)
    fillet(g,crown,.153,.053,white)
    volute(g,s*.637,6.664,.133,.216,1.778,s,bone,2.044)
    g.stamp(cove,s*.481,6.717,-.124,0,42,s*.527,.287,.932,white)
  }
  g.stamp(cove,0,5.487,.281,0,57,.367,-.233,.752,bone)
  g.stamp(cove,0,6.794,.071,0,57,.626,-.406,1.731,white)
}
function pilaster(g,edge){
  const m=edge?.326:.179
  g.box(0,3.391,0,m*2,6.849,.883,bone,S.Stone)
  if(g.far)return
  const b=m+.127
  const section=[[0,b,.579],[.119,b,.579],[.192,m+.061,.518],[.812,m+.061,.518],
    [.939,b,.576],[1.033,b,.576],[1.076,m+.084,.563],[1.099,m+.066,.53],[1.193,m,.453],
    [5.828,m,.452],[5.892,m+.056,.483],[5.931,m+.063,.511],[5.971,m+.072,.557],
    [6.211,m+.081,.581],[6.264,m+.113,.631],[6.339,b,.639],[6.435,b+.027,.673],
    [6.517,b+.034,.688],[6.556,b+.014,.651],[6.587,m+.028,.376],[6.849,m+.028,.376],
    [6.911,m+.017,.327],[6.988,m-.012,.268],[7.145,m-.026,.244],
    [7.238,m+.009,.279],[7.281,m+.041,.287],[7.328,m+.041,.284],[7.359,m,.224]]
  stoneCourse(g,section,white)
  g.lathe(0,0,[[7.323,.153],[7.373,.199],[7.417,.17],[7.499,.113],[7.55,.133],[7.576,0]],
    bone,S.Marble,19)
  g.orb(0,7.627,0,.146,.151,.146,white,S.Marble,20,13)
  if(!g.near)return
  picture(g,0,.494,.519,.325,.322,S.Rosette,.042)
  for(const s of pair)g.box(s*(m-.029),3.509,.463,.034,4.714,.051,white,S.Marble)
  g.stamp(cove,0,5.228,.454,0,59,m*1.586,.664,.829,bone)
  if(edge)g.stamp(cove,0,1.808,.456,0,45,m*1.367,-.537,.751,bone)
}
function sidePlinth(g){
  const section=[[-.075,.711,.72],[.034,.729,.724],[.128,.723,.729],[.162,.629,.636],
    [.204,.619,.617],[.226,.68,.682],[.288,.681,.678],[.333,.657,.661],
    [.366,.561,.556],[.42,.498,.498],[.447,.49,.491],[.511,.539,.545],
    [.578,.587,.592],[.728,.619,.624],[.89,.569,.573],[.97,.509,.511],
    [1.032,.484,.494],[1.074,.493,.493],[1.102,.537,.537],[1.14,.633,.633],
    [1.176,.66,.665],[1.21,.677,.679],[1.285,.679,.681],[1.311,.643,.642]]
  stoneCourse(g,section,bone)
  if(g.near)for(let i=0;i<4;i++)g.at(0,0,0,i*PI*.5,()=>{
    g.stamp(cove,0,.719,.594,0,37,.804,.368,.791,white)
    for(let s of pair)volute(g,s*.361,.742,.63,.156,PI*.393*s,s,white,1.55)
  })
  g.at(0,1.31,0,0,()=>incense(g,.709))
}
function smallTower(g){
  stoneCourse(g,[[-.067,1.932,1.017],[.172,1.936,1.021],[.281,1.82,.91],[.336,1.772,.828],
    [.41,1.7,.779],[.489,1.729,.774],[1.081,1.729,.774],[1.154,1.822,.836],
    [1.187,1.852,.864],[1.23,1.876,.911],[1.318,1.894,.922],[1.372,1.884,.913]],white,S.Stone)
  for(let s of pair)urn(g,s*1.358,1.371,0,1.103,bone)
  stoneCourse(g,[[1.362,.723,.723],[1.502,.753,.753],[1.557,.663,.663],
    [1.631,.579,.579],[1.87,.509,.509],[1.906,.561,.561],[1.941,.604,.604],
    [2.011,.629,.629],[2.096,.596,.596],[2.131,.55,.55],[4.758,.088,.088],
    [4.849,.092,.092]],bone)
  if(g.far)return
  g.orb(0,4.958,0,.162,.166,.162,white,S.Marble,18,10)
  picture(g,0,.777,.781,2.468,.427,S.Swag,.068,.582)
  if(g.near)for(let j=0;j<4;j++)g.at(0,0,0,j*PI*.5,()=>{
    g.stamp(cove,0,2.751,.44,0,51,.568,.618,1.185,white)
    g.orb(0,3.396,.326,.139,.14,.061,white,S.Marble,18,8)
    const arc=Array.from({length:37},(_,i)=>{
      const a=i*TAU/36
      return [.186*sin(a),3.396+.189*cos(a),.359-.035*cos(a)]
    })
    g.pipe(arc,.022,white,8,S.Stone)
    for(let s of pair){
      g.pipe([[s*.373,2.196,.559],[s*.336,2.44,.513],[s*.081,4.321,.183]],
        .033,white,8,S.Stone)
    }
  })
}
const sidex=13.116,sideZ=232.927
function perimeter(w,X,s,wall){
  // Both gates have a through opening. The curved approach path and
  // collision boundary end at the same two piers.
  const angle=PI+s*.242
  const x=X+s*sidex
  w.draw(x,G,sideZ,angle,g=>{
    const r=1.226,h=2.411
    for(let k of pair){
      g.at(k*1.714,0,0,0,()=>{
        stoneCourse(g,[[-.131,.548,.688],[.21,.548,.688],[.258,.488,.584],
          [.376,.482,.566],[.398,.464,.533],[2.117,.464,.533],[2.162,.498,.579],
          [2.252,.504,.633],[2.293,.539,.651],[2.399,.548,.675],[2.438,.526,.627],
          [2.491,.472,.53],[3.788,.471,.53]],white)
        if(!g.far)picture(g,0,1.273,.542,.563,1.407,S.ScrollLeaf,.077,2.1)
      })
    }
    arch(g,0,0,.581,r,h,.183,1.164,bone)
    const rise=[[0,4.924],[.361,4.713],[.821,4.481],[1.13,4.332],
      [1.779,4.11],[2.261,3.921]]
    const upper=curve([...rise.slice(1).reverse().map(([x,y])=>[-x,y]),...rise],g.near?6:3)
    const line=[]
    for(let j=0;j<=26;j++){
      const a=j*PI/26
      line.push([r*cos(a)*1.053,h+r*1.031*sin(a)])
    }
    slab(g,[...upper,[2.19,h],...line,[-2.19,h]],.522,1.044,bone)
    if(!g.far)for(let a of [0,PI])g.at(0,0,0,a,()=>{
      profile(g,upper,[[-.123,.517],[-.069,.584],[-.047,.64],[.013,.647],
        [.04,.692],[.122,.762],[.161,.779],[.17,.787],[.201,.751],[.206,.0]],white)
      fillet(g,line,.621,.055,white)
      const side=curve([[-2.196,3.522],[-1.779,3.503],[-1.284,3.685],
        [0,4.122],[1.286,3.689],[1.786,3.503],[2.196,3.522]],6)
      fillet(g,side,.593,.048,white)
      for(let k of pair){
        volute(g,k*1.718,3.143,.672,.368,PI*.54,k,bone)
        g.stamp(cove,k*1.167,3.916,.561,0,52,.686,.304,.641,white)
      }
      clockFace(g,0,4.228,.69,.394)
    })
    urn(g,0,5.038,0,.938)
  })
  for(let k of pair){
    w.block(x+k*1.714*cos(angle),sideZ-k*1.714*sin(angle),1.031,1.404,G,4.294,angle)
  }
  w.path(2.551,[x+s*.926,237.647],[x,sideZ],[x-s*1.679,225],
   [X+s*7.731,220.431],[X+s*4.031,219.217],[X,218.939])
  wall(w,X+s*16.736,236,x+s*1.826,sideZ+.942)
  if(s===1)wall(w,X+10.716,sideZ+.098,X-10.716,sideZ+.098)
}
function guardrail(g,s){
  const path=[[1.929,1.291],[3.043,2.096],[5.568,2.096],[5.568,-1.569]]
  for(const [i,[x,z]] of path.entries()){
    if(i){
      const [a,b]=path[i-1]
      const dx=x-a,dz=z-b
      if(g.near)balusters(g,a*s,b,x*s,z,-.021)
      else g.box((a+x)*.5*s,.312,(b+z)*.5,abs(dx)+.212,.633,abs(dz)+.2,bone,S.Stone)
    }
    g.at(x*s,0,z,0,()=>{
      stoneCourse(g,[[0,.236,.236],[.166,.243,.242],[.232,.179,.173],[.756,.179,.173],
        [.848,.213,.211],[.958,.251,.253],[1.036,.246,.244]],bone)
      urn(g,0,1.029,0,.879,white)
    })
  }
}
export function viewingSeat(w,X,wall) {
  w.draw(X,Y,Z,PI,g=>{
    dais(g)
    seat(g)
    for(let s of pair)guardrail(g,s)
  })
  for(let i=0;i<42;i++){
    const x=2*apron*((i+.5)/42-.5),z=wave(x)
    w.walk(X+x,Z+(3.952-z)*.5,2*apron/42+.015,3.959+z,Y)
    if(abs(x)<stair+.09)w.walk(X+x,Z-z-.772,2*apron/42+.015,1.669,t=>mix(G,Y,t))
  }
  w.block(X,Z,1.863,1.19,G,2.482)
  for(let k=-2;k<=2;k++){
    const a=k*step,x=X+R*sin(a),z=C+R*cos(a)
    w.block(x,z,2.556,.706,G,7.48,a)
    w.draw(x,Y,z,PI+a,g=>panel(g,k))
  }
  for(let k=-2.5;k<=2.5;k++){
    const a=k*step,x=X+R*sin(a),z=C+R*cos(a)
    w.draw(x,Y,z,PI+a,g=>pilaster(g,abs(k)>2))
  }
  for(const s of pair){
    const x=X+s*5.184
    w.draw(x,G,223.563,PI,sidePlinth)
    w.block(x,223.563,1.322,1.371,G,2.888)
    w.block(X+1.523*s,Z-.744,.587,.598,G,3.336)
    w.block(X+s*4.356,Z-2.093,2.679,.389,G,2.394)
    w.block(X+s*5.568,Z,.408,4.207,G,1.822)
    w.block(X+s*2.486,Z-1.681,1.613,.365,G,1.946,s*.621)
    w.draw(X+s*7.71,G,229.201,PI,smallTower)
    w.block(X+s*7.71,229.201,3.761,2.041,G,3.625)
    perimeter(w,X,s,wall)
  }
  w.path(2.363,[X,214.729],[X,222.366])
}
