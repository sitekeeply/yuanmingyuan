import {PI, TAU, cos, sin, mix, round, tint} from './math.js'
import {carve,castOrnament} from './carving.js'
import {pier,railingLine} from './waterGallery.js'
import {rake} from './slopingGallery.js'
import {gallery} from './buildings.js'
import {GREY,JADE} from './roof.js'
import {ground} from './world.js'
import * as S from './surfaces.js'

// The descriptions give the five windows and the outline of the finial,
// but no measured elevation. Use the West Lake proportions as a guide.
const globe=castOrnament('fiveWindows',S.Spout,9.6,41)
const pair=[-1,1]
function stoneLamp(w,x,z,a,k){
  const stone=tint(0xb8b0a1,k)
  w.block(x,z,1.184,1.184,-.42,2.689)
  w.draw(x,0,z,a,g=>{
    const n=g.near?56:g.far?12:24
    const mould=(profile,c=stone,ao=.952)=>g.lathe(0,0,profile,c,S.Spout,n,ao)
    mould([[-.574,.553],[-.031,.577],[-.018,.627],[.048,.631],[.059,.621],[.066,.417]],0x767061,.876)
    mould([[.056,.394],[.065,.426],[.074,.439],[.104,.441],[.129,.437],[.135,.412],
      [.156,.398],[.166,.413],[.174,.416],[.209,.409],[.249,.392],[.291,.354],[.315,.333],
      [.318,.319],[.328,.319],[.341,.301],[.371,.276],[.387,.267],[.397,.253],[.439,.293]],tint(stone,.917))
    mould([[.379,.244],[.391,.287],[.403,.301],[.418,.304],[.431,.299],[.454,.269]],stone,.817)
    if(g.near)g.stamp(globe,0,0,0,0,218,1,1,1,stone)
    else carve(g,'fiveWindows_far',S.Spout,stone)
    for(let i=0;i<5;++i)g.at(0,0,0,i*TAU/5,()=>{
      g.orb(0,.742,.326,.117,.117,.0136,0xe6ddb9,S.MoonPaper,g.near?24:9,g.near?15:7,.628)
      if(!g.far)g.flare(0,.742,.417,.093)
    })
    mould([[1.007,.259],[1.023,.277],[1.046,.273],[1.059,.285],[1.065,.326],
      [1.076,.332],[1.096,.341],[1.109,.382],[1.121,.415],[1.138,.423],[1.151,.418],
      [1.161,.404],[1.169,.364],[1.203,.326],[1.216,.297],[1.223,.247],[1.239,.221],
      [1.253,.221],[1.259,.17],[1.261,0]],stone,.911)
    for(let i=0;i<7;i++)g.at(0,0,0,i*TAU/7,()=>{
      g.lathe(0,.143,[[1.251,.058],[1.277,.051],[1.285,.037],[1.404,.038],[1.416,.054],[1.443,.066]],
       tint(stone,.901),S.Spout,g.near?12:5,.876)
    })
    mould([[1.423,0],[1.426,.208],[1.446,.232],[1.462,.281],[1.476,.307],[1.494,.314],[1.508,.308],
      [1.514,.274],[1.541,.236],[1.558,.179],[1.562,.088],[1.573,.105],[1.585,.114]])
    // Double gourd on a ring of pointed leaves. A narrow groove catches
    // water between the two lobes.
    mould([[1.576,.111],[1.602,.133],[1.633,.152],[1.686,.173],[1.737,.176],[1.776,.158],
      [1.812,.119],[1.837,.085],[1.854,.078],[1.871,.087],[1.899,.114],[1.944,.125],
      [1.987,.114],[2.024,.089],[2.054,.052],[2.078,.031],[2.127,.019],[2.139,.009],[2.143,0]],tint(stone,1.047))
    if(!g.near)return
    for(let i=0;i<20;i++)g.at(0,0,0,i*TAU/20,()=>{
      for(const [y,r,c,dy,dr]of [[.17,.414,stone,.133,-.062],[1.598,.134,tint(stone,1.054),.152,.039]]){
        const pts=[]
        for(let j=0;j<=18;j++){
          const u=j/9-1,t=1-Math.abs(u)**1.44,R=r+dr*t+.016*sin(t*PI)+.004,A=u*PI/21
          pts.push([sin(A)*R,y+t*dy,cos(A)*R])
        }
        g.pipe(pts,.0077,c,6,S.Spout,.893)
      }
    })
  })
}

// The central stage is high enough for an awning. Only its north and
// south faces bear on the piles. A pair of cross ties carry the joists.
const X=1296.017,Z=145.674,H=5.191,low=1.721
const rampStart=6.79,rampEnd=20.148,galleryWidth=2.673
const bay=8.132,B=bay/2
function tallPier(w){
  const W=11.52,D=rampStart*2
  w.walk(X,Z,W,D,H)
  w.platforms.at(-1).apertures=[{left:-3.599,right:3.599}]
  w.draw(X,H,Z,0,g=>{
    if(g.near){
      const count=56,d=D/count
      for(let j=0;j<count;j++)g.box(0,-.051,(j+.5)*d-D/2,W,.102,d-.0038,
        tint(0xa17d5e,.959+.055*cos(j*43.56)),S.Plank)
    }else g.box(0,-.063,0,W,.121,D,0x977960,S.Plank)
    for(let j=-5;j<=5;j++)g.box(j*1.058,-.234,0,.211,.291,D,0x57241b,S.Wood)
    for(let s of pair){
      const edge=s*(W/2-.093)
      g.box(edge,-.291,0,.213,.433,D,0xe1d5bb,S.Coating)
      g.box(edge,-.063,0,.252,.123,D,0xd8cdb7,S.Coating)
      g.box(edge,-.479,0,.234,.067,D,0xbbae96,S.Wood)
      g.box(0,-.217,s*(D/2-.086),W,.431,.174,0xd7c9af,S.Wood)
      for(let off of [s*4.302,s*6.363]){
        g.box(0,-.477,off,W,.366,.359,0x834f32,S.Wood)
        for(let j of [-4.87,-1.62,1.62,4.87]){
          g.box(j,-.712,off,.691,.189,.626,0xbaab8f,S.Wood)
          g.post(j,.57-H,off,.258,H-1.267,0x856e5c,S.Wood,g.near?24:10,.231)
          g.lathe(j,off,[[-.62-H,.383],[.243-H,.373],[.49-H,.345],[.528-H,.304],
          [.612-H,.298],[.642-H,.319],[.689-H,.315],[.71-H,.214]],0x8f897c,S.Spout,g.near?18:9)
          if(g.far)continue
          g.post(j,.765-H,off,.274,.138,0x514c42,S.Bronze,14)
          g.post(j,-1.083,off,.262,.092,0x3f3428,S.Bronze,14)
          for(let q of pair)g.rod([j,-1.901,off],[j+q*.764,-.612,off],.111,.098,0x87664f,8,S.Wood)
          g.rod([j,-1.748,off],[j,-.446,off+(off*s>5?-s:s)*.844],.084,.087,0x774c39,9,S.Wood)
        }
      }
    }
  })
  for(let s of pair){
    const u=s*(W/2-.191),v=s*(D/2-.141)
    railingLine(w,X+u,Z-s*(D/2-.141),X+u,Z+s*(D/2-.141),H,2.141,true)
    for(let q of pair)railingLine(w,X+u*q,Z+v,X+q*s*galleryWidth/2,Z+v,H,2.117,false,true,false)
  }
  w.hall(X,Z,{w:9.73,d:9.73,base:0,h:4.33,open:true,bays:3,deep:3,col:GREY,trim:JADE,style:'zan',
    label:'三潭印月',ornate:true,double:true,lanterns:true},-PI/2,H)
}
function incline(w,s){
  const L=rampEnd-rampStart,M=(H+low)/2,z=Z+s*(rampEnd+rampStart)/2
  const dir=-s*PI/2
  w.walk(X,z,galleryWidth+.4,L,t=>mix(H,low,t),s>0?0:PI)
  const part=w.localParts(X,z,0,low-.03,H-low+3.174)
  for(let q of pair)part(q*galleryWidth/2,0,.224,L)
  w.roofs.push({x:X,z,a:dir,w:L,d:galleryWidth+1.24,y:M,col:GREY})
  w.draw(X,M,z,dir,g=>{
    rake(g,(low-H)/L,()=>{
       gallery(g,L,{w:galleryWidth,h:3.078,water:true,lanterns:true})
       for(let q of pair)g.box(0,-.193,q*(galleryWidth/2+.123),L,.259,.162,0xd3c7af,S.Wood)
       if(g.near)for(let i=0;i<56;i++)g.box(((i+.5)/56-.5)*L,.005,0,L/56-.004,.021,
         galleryWidth+.307,tint(0x9b735a,.947+.056*cos(i*1.67)),S.Plank)
    })
  })
}
// Open side bays. The two arms turn twice, so only the bays actually
// adjoining a gallery are left without a balustrade or bench.
function turn(w,x,z,exits,outer){
  pier(w,x,z,bay,bay,low)
  w.hall(x,z,{w:6.866,d:6.866,bays:3,deep:3,h:3.698,base:0,over:1.287,
    style:outer?'juan':'zan',open:true,wood:0x9e3526,col:GREY,trim:outer?GREY:JADE,
    lanterns:!outer,ornate:false},-PI/2,low)
  const r=B-.159
  for(let j=0;j<4;j++){
    const a=PI*j/2,c=cos(a),s=sin(a)
    const point=u=>[x+r*s+u*c,z+r*c-u*s]
    if(!exits.includes(j))railingLine(w,...point(-r),...point(r),low,1.947,true,false)
    else{
      railingLine(w,...point(-r),...point(-galleryWidth/2),low,2.6)
      railingLine(w,...point(galleryWidth/2),...point(r),low,2.6,false,false)
    }
  }
}
function covered(w,x,z,x2,z2){
  w.gallery(x,z,x2,z2,{w:galleryWidth,h:3.041,water:true,lanterns:true},low)
  const L=Math.hypot(x2-x,z2-z),a=Math.atan2(z-z2,x2-x),n=round(L/.253)
  for(let s of pair)w.localParts((x+x2)/2,(z+z2)/2,a,low-.111,1.16)(0,s*galleryWidth/2,L,.129)
  w.draw((x+x2)/2,low,(z+z2)/2,a,g=>{
    for(let s of pair)g.box(0,-.163,s*(galleryWidth*.5+.122),L,.308,.163,0xdbcbb1,S.Wood)
    if(g.near)for(let j=0;j<n;j++)g.box(((j+.5)/n-.5)*L,.001,0,L/n-.004,.026,galleryWidth+.273,
       tint(0x977054,.936+.052*cos(j*2.011)),S.Plank)
  })
}

export function threePools(w){
  w.hall(1246,186,{w:16.06,d:7.86,h:4.11,bays:5,open:true,style:'juan',
    base:.348,both:true,lanterns:true,col:GREY},PI)
  w.flat(1246,189,32.73,19.574,ground,0,false)
  w.path(3.811,[1249,207],[1258,196],[1259,188],[1268,186.3])
  w.path(3.04,[1246,191.2],[1248,201],[1250.4,204.1],[1249,207])
  w.path(3.221,[1257.8,196.5],[1293,184],[1316.8,191],[1320,201])
  stoneLamp(w,1229,129,.276,1)
  stoneLamp(w,1232,161,.97,1.033)
  stoneLamp(w,1261,145,-.512,.981)
  tallPier(w)
  for(let s of pair){
    incline(w,s)
    const z=Z+s*(rampEnd+B),x=s>0?1268:1322.111,end=s>0?186.374:106.893
    turn(w,X,z,s>0?[2,3]:[0,1],false)
    turn(w,x,z,s>0?[0,1]:[2,3],true)
    covered(w,X-s*B,z,x+s*B,z)
    covered(w,x,z+s*B,x,end)
    w.flat(x,end,8.386,6.91,ground,0,false)
    w.steps(x,end,galleryWidth+.397,low,ground,.677,s===1?0:PI,false,2)
    w.lotus(X+7.345*s,z+.862*s,4.472,5.489,79)
  }
  w.flat(1328.88,107.111,14.87,5.19,ground,0,false)
  w.flat(1337.59,112.5,6.665,14.815,ground,.741,false)
  w.path(3.617,[1322.111,106.893],[1332,107],[1341,117],[1342,134])
  w.flat(1341.5,125,9.22,19.068,ground,0,false)
  w.tree(1259.876,182.334,'willow',13.78)
  w.tree(1231.671,185.526,'willow',11.92)
  w.tree(1276.897,185.453,'willow',14.588)
  w.tree(1326.97,111.024,'pine',8.843)
  w.tree(1334.742,122.321,'willow',11.372)
  w.lotus(1220,168,26,7,75)
  w.lotus(1232,173.6,6.638,3.87,56)
  w.lotus(1274.936,176.274,4.87,2.389,50)
  w.lotus(1314.2,132.321,4.128,4.153,58)
}
