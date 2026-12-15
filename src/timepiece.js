// The hour lines are spaced in the equatorial plane. Its normal is
// the direction of the celestial pole at the garden's latitude. No
// texture or rotation animates the shadow of the metal rod.
import {carve} from './carving.js'
import {TAU,PI,sin,cos,mix,round} from './math.js'
import {ground as Y} from './world.js'
import {glyph} from './inscriptions.js'
import {thrown,collar} from './bronzes.js'
import {stoneCourse} from './reliefs.js'
import * as S from './surfaces.js'
const ivory=0xd9d5c8,weather=0xbbb9ae,pale=0xe4e0d8,ink=0x726958
const stone=S.Marble
const latitude=40.012*PI/180,C=cos(latitude),U=sin(latitude)
const center=1.79
const branches='子丑寅卯辰巳午未申酉戌亥'
const pair=[-1,1]
const point=(x,y,z)=>[x,center+U*y+C*z,U*z-C*y]
const polar=(r,t,y)=>point(-sin(t)*r,y,cos(t)*r)
const orientation=q=>[0,q*U,-q*C]
function fascia(g,shape,c,texture,n){
 const j=g.count
 g.lathe(0,0,shape,c,texture,n)
 // Always called inside a local stamp with no translation of its own.
 for(let i=3*j;i<g.p.length;i+=3){
   const y=g.p[i+1],z=g.p[i+2],ny=g.n[i+1],nz=g.n[i+2]
   g.p[i+1]=center+U*y+C*z
   g.p[i+2]=U*z-C*y
   g.n[i+1]=round(U*ny+C*nz)
   g.n[i+2]=round(U*nz-C*ny)
 }
}
function calibrate(g,q){
 const y=.0729*q,normal=orientation(q)
 const polarPoint=(a,r,x)=>point(-sin(a)*r-cos(a)*x,y,cos(a)*r-sin(a)*x)
 const line=(t,width,from,to,shade)=>g.face(polarPoint(t,from,-width),
   polarPoint(t,from,width),polarPoint(t,to,width),polarPoint(t,to,-width),shade,stone,.015,.207,.671,normal)
 const mark=(c,t,r,s)=>glyph(g,c,(x,v)=>polarPoint(t,r+v*s,x*s*q),normal,ink,stone)
 for(let i=0;i<96;i++){
   const t=i*TAU/96
   if(i%4===0){
     mark(branches[(i/8+.5|0)%12],t,.425,.0556)
     mark(i%8?'初':'正',t,.375,.0364)
   }
   line(t,i%4===0?.00292:i%2===0?.00168:.00118,i%4===0?.216:i%2===0?.263:.289,.344,ink)
 }
 for(let a of [.212,.343,.349,.467,.473]){
   const first=g.count
   for(let j=0;j<=144;j++){
      const t=TAU*j/144
      g.v(...polar(a-.00138,t,y),...normal,ink,stone)
      g.v(...polar(a+.00138,t,y),...normal,ink,stone)
      let k=first+2*j
      if(j)g.quad(k-2,k,k+1,k-1)
   }
 }
}
function plate(g,fine=true){
 const n=fine?132:40
 fascia(g,[[-.072,.024],[-.072,.493],[-.072,.495],[-.065,.503],[-.053,.509],[.053,.509],[.065,.503],[.072,.495],[.072,.493],[.072,.024]],ivory,stone,n)
 fascia(g,[[-.662,.001],[-.611,.0123],[-.094,.016],[-.093,.031],[-.085,.044],[-.067,.053],
    [.067,.053],[.085,.044],[.093,.031],[.094,.016],[.612,.0123],[.661,.001]],0x473526,S.Bronze,18)
 if(fine)for(const q of pair)calibrate(g,q)
 // Preserve physical dial coordinates on the characters and circular
 // rulings. Ordinary marble uses the unit range of the second channel.
 for(let j=0;j<g.p.length;j+=3){
   if(g.uv[j+2]!==stone)continue
   g.uv[j]=g.p[j]
   g.uv[j+1]=C*(g.p[j+1]-center)+U*g.p[j+2]-16
 }
}
const distantPlate=g=>plate(g,false)
plate.level=d=>d<12.99?plate:distantPlate

function relief(suffix){
  return g=>{
    carve(g,'dialCloud'+suffix,stone,ivory)
    for(let i=0;i<g.p.length;i+=3){
      const y=g.p[i+1],z=g.p[i+2],ny=g.n[i+1],nz=g.n[i+2]
      g.p[i]*=-1
      g.p[i+1]=center+C*y+U*z
      g.p[i+2]=U*y-C*z
      g.n[i]*=-1
      g.n[i+1]=round(C*ny+U*nz)
      g.n[i+2]=round(U*ny-C*nz)
    }
  }
}
const clouds=relief(''),sideClouds=relief('_side'),farClouds=relief('_far')
clouds.level=d=>d<8.61?clouds:d<29?sideClouds:farClouds

function stand(g){
  stoneCourse(g,[[-.071,.627,.607],[.091,.627,.607],[.112,.594,.577],[.145,.552,.534],
   [.164,.526,.496],[.211,.531,.507],[.251,.487,.466],[.312,.426,.403],
   [.794,.426,.403],[.817,.472,.445],[.848,.489,.46],[.859,.53,.493],
   [.919,.565,.523],[1.028,.565,.523],[1.043,.551,.506]],weather,stone)
  stoneCourse(g,[[1.042,.478,.458],[1.102,.478,.458],[1.114,.437,.414],[1.15,.406,.394],
  [1.187,.398,.375],[1.198,.45,.443],[1.267,.45,.443],[1.281,.441,.434]],ivory,stone)
  g.at(0,1.267,-.311,0,()=>{
    g.lathe(0,0,[[0,.123],[.036,.132],[.058,.103],[.067,.107],[.131,.063]],ivory,stone,24)
    g.orb(0,.061,0,.135,.061,.123,pale,S.PeonyStone,19,11)
  })
  if(g.near){
    g.stamp(plate,0,0,0,0,212,1)
    g.stamp(clouds,0,0,0,0,56,1)
  }else{
    g.rod(point(0,-.072,0),point(0,.072,0),.508,.508,ivory,20,stone)
    for(const s of pair){
      const a=point(0,.072*s,0)
      g.rod(a,point(0,.661*s,0),.02,.009,0x463123,6,S.Bronze)
      const j=g.count
      g.v(...a,...orientation(s),ivory,stone)
      for(let k=0;k<=20;k++){
        g.v(...polar(.508,TAU*k/20,.072*s),...orientation(s),ivory,stone)
        if(k)g.idx.push(j,j+k,j+k+1)
      }
    }
  }
}
export function sundial(w,x,z,y=Y){
 w.block(x,z,1.273,1.232,y,2.33)
 w.draw(x,y,z,0,stand)
}

// A pair of cast bronze vases. Each handle is a returning loop with a
// separate loose ring through the eye.
function flask(g,fine=true){
 const n=fine?68:24,dark=0x695232,bronze=0x89714a
 const style=(path,wear=.3)=>{
  const base=g.count
  g.lathe(0,0,path,bronze,S.Verdigris,n)
  for(let j=base;j<g.count;j++)g.uv[j*3]=wear
 }
 style([[0,.243],[.012,.269],[.041,.269],[.067,.241],[.132,.212],[.155,.181],[.183,.192],[.216,.255],[.271,.306],[.343,.336],[.399,.343]])
 thrown(g,[[.396,.343],[.454,.351],[.521,.346],[.586,.331],[.639,.313]],0xc0b389,S.Taotie,n,6)
 style([[.638,.313],[.672,.301],[.729,.278],[.766,.249],[.82,.184],[.848,.146],
 [.883,.137],[1.021,.127],[1.169,.142],[1.261,.173],[1.359,.224],[1.392,.263],[1.41,.256],[1.41,.221]],.437)
 g.lathe(0,0,[[1.412,.222],[1.347,.2],[1.258,.148],[1.12,.102],[.874,.099],[.836,0]],dark,S.Bronze,n,.575)
 for(let s of pair){
   g.at(0,0,0,PI*.5*s,()=>{
    const handle=[]
    for(let j=0;j<=23;j++){
      const a=j/23*TAU
      handle.push([0,1.051+.144*cos(a)+.076*sin(a),.192+.094*sin(a)])
    }
    g.pipe(handle,.031,bronze,9,S.Bronze)
    const ring=[]
    for(let j=0;j<=28;j++)ring.push([.111*cos(TAU*j/28),.872+.111*sin(TAU*j/28),.24])
    g.pipe(ring,.014,bronze,7,S.Bronze)
   })
 }
 if(!fine)return
 for(let [y,r] of [[.047,.268],[.148,.194],[.183,.197],[.397,.341],[.641,.312],[.681,.305],[.861,.149],[.911,.139],[1.236,.168],[1.395,.257]]){
   collar(g,y,r,.0115,0xab8854,n)
 }
 for(let i=0;i<24;i++){
   const path=[]
   for(let j=0;j<=19;j++){
     const t=TAU*j/19,r=.167-.018*cos(t)
     const a=TAU*i/24+.107*sin(t)
     path.push([r*cos(a),1.274-.08*cos(t),r*sin(a)])
   }
   g.pipe(path,.0071,dark,6,S.Bronze)
   g.orb(.344*cos(i*PI/12),.374,.344*sin(i*PI/12),.016,.016,.016,bronze,S.Bronze,9,5)
 }
}
const simpleFlask=g=>flask(g,false)
flask.level=d=>d<17.52?flask:simpleFlask
export function vessel(w,x,z,y=Y){
 w.block(x,z,1.106,1.106,y,2.14)
 w.draw(x,y,z,0,g=>{
   if(g.far)return
   stoneCourse(g,[[-.06,.53,.53],[.131,.53,.53],[.146,.466,.466],[.193,.426,.426],
   [.237,.423,.423],[.259,.391,.391],[.446,.391,.391],[.481,.407,.407],
   [.519,.42,.42],[.546,.478,.478],[.612,.478,.478],[.626,.466,.466]],ivory,stone)
   if(g.near)g.stamp(flask,0,.627,0,0,157,1)
   else g.at(0,.627,0,0,()=>simpleFlask(g))
 })
}
