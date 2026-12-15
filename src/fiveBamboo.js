// The five double-eaved pavilions face north. The bent galleries have
// four and five bays on each side. No solids behind the open lattice.
import {PI,TAU,cos,sin,max,min,mix,round,abs,hypot,atan2} from './math.js'
import {ground as G} from './world.js'
import {honey,amber,dusk,gold,reed,cluster,screen,vault} from './canes.js'
import {stoneCourse} from './reliefs.js'
import {curve,white,bone} from './mouldings.js'
import {pitch} from './tiles.js'
import {roof} from './roof.js'
import {formalTree} from './topiary.js'
import {basin,jet,poolY} from './basins.js'
import * as S from './surfaces.js'

const pair=[-1,1],gem=0x39788f,clove=0x85423e,light=0xf6e0a7,teal=0x3d7386
const X=1795, Y=G+.291,D=1.011,run=3.047
const plan=[
  [0,237.117,2.939,4.393],
  [10.408,230.102,2.444,4.054],
  [20.777,222.314,2.609,4.197],
]

function jewel(g,h,s=1){
  const R=[
    [-.153,.313],[-.024,.372],[.024,.377],[.078,.309],[.124,.243],[.162,.258],[.21,.256],
    [.27,.186],[.304,.144],[.366,.141],[.401,.239],[.456,.286],[.543,.303],[.629,.28],
    [.696,.222],[.737,.141],[.759,.147],[.789,.114],[.809,.068],[.856,.069],[.889,.119],
    [.903,.122],[1,.091],[1.046,.114],[1.17,.028],[1.25,0]
  ]
  g.lathe(0,0,R.map(([y,r])=>[h+y*s,r*s]),gold,S.Bronze,g.near?25:9)
  if(!g.near)return
  g.lathe(0,0,[[.51,.303],[.54,.314],[.586,.307],[.604,.282]].map(([y,r])=>[h+y*s,r*s]),teal,S.Kiln,23)
  for(let i=0;i<16;i++){
    const a=TAU*i/16
    g.orb(.309*s*cos(a),h+.564*s,.309*s*sin(a),.023*s,.031*s,.022*s,honey,S.Bronze,7,5)
  }
}
function cap(g,R,y,c,up){
  const h=up?1.692:.818,start=up?.062:.484
  const end=1-start
  const f=(u,t)=>{
    const k=(2*u-1)
    return [R*(1-t)*k,y+h*(t+.461*t*t)*.713+.144*k**6*(1-t)**3,R*(1-t)]
  }
  const B=R*start,H=f(.5,end)[1]
  for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
    pitch(g,f,end,R*2,10,9,c,c,false,.088,.416)
    if(g.far)return
    const path=Array.from({length:14},(_,i)=>{
      const [x,y,z]=f(1,end*i/13)
      return [x,y+.078,z]
    })
    g.pipe(path,.071,gold,9,S.Kiln)
    g.pipe(path.map(([x,y,z])=>[x,y+.051,z]),.034,gold,7,S.Bronze)
    g.orb(R,y+.238,R,.115,.146,.107,gold,S.Bronze,8,5)
    g.box(0,y-.136,R-.037,R*2+.031,.084,.102,honey,S.Kiln)
    g.box(0,y-.191,R-.065,R*2,.035,.102,gold,S.Bronze)
  })
  if(up){
    jewel(g,H,1.04)
    if(g.near)for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
      const p=curve([[.031,.514],[.291,.376],[.563,.331],[.678,.421],[.669,.51],[.583,.498],[.557,.431]],5)
      g.pipe(p.map(([x,y])=>[x,H+y-.694*x,.013]),.049,gold,7,S.Bronze)
    })
  }
  return [B,H]
}

function cornice(g,b,y,col){
  g.at(0,y,0,0,()=>{
    if(g.far){
      g.box(0,-.086,0,b*2,.317,b*2,col,S.Wood)
      return
    }
    stoneCourse(g,[[-.269,b-.112,b-.112],[-.244,b+.052,b+.052],[-.2,b+.091,b+.091],
      [-.158,b+.066,b+.066],[-.137,b+.102,b+.102],[-.09,b+.167,b+.167],[-.046,b+.166,b+.166],
      [.001,b+.216,b+.216],[.062,b+.216,b+.216],[.086,b+.184,b+.184]],col,S.Cane)
    for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
      g.box(0,-.118,b+.157,2*b+.344,.026,.047,gold,S.Bronze)
      g.box(0,-.291,b-.041,2*b,.114,.203,amber,S.Coating)
      if(!g.near)return
      const count=round(b*8.74)
      for(let k=0;k<count;k++){
        const x=b*(2*(k+.5)/count-1)
        g.box(x,-.223,b+.057,.085,.141,.141,k%3?reed:honey,S.Cane)
      }
    })
  })
}

function pavilion(g,r,h,centre,open){
  // Main trabeation, carved false upper storey and pierced clerestory.
  const col=centre?clove:0x4b6262
  cornice(g,r,h,reed)
  const [B,H]=cap(g,r+.539,h+.181,col,false)
  const top=H+1.033
  cap(g,B+.481,top+.161,col,true)
  cornice(g,B,top,reed)
  // A woven under-ceiling with two diagonal braces inside the lantern.
  g.box(0,h-.216,0,r*2,.097,r*2,0xd0ab72,S.Woven)
  g.box(0,top-.249,0,B*2,.112,B*2,0xd0ab72,S.Woven)
  for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
    const door=open.includes(j)
    g.at(0,0,r,0,()=>{
      if(door)vault(g,r*2,h-.312,centre)
      else screen(g,r*2,h-.268,5,centre)
      cluster(g,r,0,h-.189,1.088)
    })
  })
  if(!g.far)for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
    cluster(g,B,B,1.003,.689,H-.061)
    g.box(0,H+.011,B,B*2,.179,.163,reed,S.Cane)
    g.at(0,H+.061,B,0,()=>screen(g,B*2,.698,5))
    g.box(0,h-.396,r,r*2,.173,.209,light,centre?S.WireEnamel:S.Woven)
    g.box(0,h-.296,r,r*2+.223,.064,.259,gold,S.Bronze)
    g.rod([r,h-.336,r],[0,h-.336,0],.097,.085,reed,g.near?11:6,S.Cane)
    for(let s of pair){
      g.rod([s*r,h-1.021,r-.041],[s*(r-.693),h-.321,r-.04],.046,.049,gold,7,S.Bronze)
      if(!g.near)continue
      const line=curve([[.659,.0],[.234,.134],[.117,.367],[.227,.488],[.388,.444],[.352,.319],[.281,.344]],4)
      g.pipe(line.map(([x,y])=>[s*(r-x),h-.441-y,r+.104]),.042,amber,7,S.Kiln)
    }
  })
  if(!g.far){
    for(let j=0;j<8;j++)g.at(0,0,0,j*PI/4,()=>{
      g.pipe([[0,h-.431,.814],[0,h-.502,.674],[0,h-.611,.407]],
        .042,honey,g.near?8:5,S.Bronze)
    })
    g.lathe(0,0,[[h-.751,.023],[h-.692,.216],[h-.611,.305],[h-.591,.417],
      [h-.553,.446],[h-.483,.488],[h-.457,.717],[h-.414,.847],[h-.296,.914]],
      gold,S.Bronze,g.near?24:8)
    g.flare(0,h-.913,0,.179)
  }
}
const base=0xb8885a
function stand(w,x,z,r,h,centre,last,side){
  const e=side>0?1:3
  const open=centre?[1,2,3]:last?[0,2,e]:[2,e,0]
  w.roofs.push({x,z,w:r*2+.86,d:r*2+.86,a:0,col:centre?clove:teal,y:Y,lit:.531})
  w.platform(x,z,r*2+.489,r*2+.482,Y,G-.278,0,base)
  w.draw(x,Y,z,0,g=>pavilion(g,r,h,centre,open))
  const parts=w.localParts(x,z,0,Y,4.142)
  for(let j=0;j<4;j++){
    const a=PI*j*.5
    const put=(u,v,l,d)=>parts(cos(a)*u+sin(a)*v,cos(a)*v-sin(a)*u,l,d,a)
    if(!open.includes(j))put(0,r,r*2,.168)
    else {
      for(let s of pair)put(s*(r+1)*.5,r,r-1,.194)
      if(j===2||last&&j===e){
        w.steps(x+sin(a)*(r+.232),z+cos(a)*(r+.232),2.042,Y,G,.76,a,false,2)
      }
    }
  }
}
function segment(w,x1,z1,x2,z2,n){
  const x=(x1+x2)/2,z=(z1+z2)/2,l=hypot(x1-x2,z1-z2)
  const a=atan2(z1-z2,x2-x1)
  w.platform(x,z,l+.021,D*2+.224,Y-.004,G-.204,a,0xc69971)
  w.draw(x,Y,z,a,g=>{
    const L=l/n
    for(const k of pair){
      g.at(0,0,D*k,k>0?0:PI,()=>{
        g.box(0,run-.121,0,l,.246,.233,reed,S.Cane)
        if(g.near)g.box(0,run-.181,.133,l,.047,.041,gold,S.Bronze)
        for(let i=0;i<n;i++){
          const x=(i-(n-1)/2)*L
          if(i)cluster(g,x-L*.5,0,run,.697)
          g.at(x,0,0,0,()=>screen(g,L-.019,run-.179,max(2,round(L/.737))))
        }
      })
    }
    g.box(0,run-.034,0,l,.121,2.48,0xbb8955,S.Woven)
    if(!g.far)for(let k=0;k<=n;k++){
      const u=l*(k/n-.5)
      g.box(u,run-.193,0,.126,.219,2.227,reed,S.Cane)
      if(g.near)for(let s of pair)g.rod([u,run-.65,D*s],[u,run-.241,(D-.527)*s],
        .051,.048,gold,7,S.Bronze)
    }
    roof(g,l+.157,2*D+.716,run+.132,{style:'flat',rise:.638,lift:0,edge:.081,
      projection:.332,col:clove,trim:amber})
  })
  const parts=w.localParts(x,z,a,Y,run)
  for(let k of pair)parts(0,D*k,l,.131)
  w.roofs.push({x,z,w:l,d:2.354,a,col:clove})
}
function walk(w,side,index){
  const [u,z,r]=plan[index],[v,t,b]=plan[index+1],x=X+v*side
  segment(w,X+(u+r)*side,z,x-D*side,z,3)
  segment(w,x,z-D,x,t+b,index?2:1)
  w.platform(x,z,2*D+.242,2*D+.241,Y-.002,G-.21,0,base)
  w.draw(x,Y,z,0,g=>{
    for(let j of [0,side>0?1:3])g.at(0,0,0,j*PI*.5,()=>{
      g.at(0,0,D,0,()=>screen(g,2*D,run-.231,3))
    })
    for(let k of pair)for(let s of pair)cluster(g,D*s,D*k,run,.737)
    g.box(0,run-.096,0,2*D+.312,.278,2*D+.312,reed,S.Cane)
    roof(g,2*D+.996,2*D+.996,run+.146,{style:'zan',rise:.844,col:clove,
      trim:amber,lift:.094,projection:.366,edge:.076})
  })
  w.block(x+D*side,z,.16,D*2,Y,run)
  w.block(x,z+D,D*2,.197,Y,run)
}

function fountain(w){
  const z=222.654
  basin(w,X,z,3.417,3.417)
  w.draw(X,poolY,z,0,g=>{
    g.lathe(0,0,[[-.336,1.074],[.034,1.052],[.144,.874],[.173,.816],[.209,.813],
      [.227,.673],[.282,.582],[.311,.568],[.349,.383],[.407,.293],[.557,.263],[.627,.198],
      [.813,.204],[.886,.347],[.914,.434],[1.012,.458],[1.083,.349],[1.102,.141],
      [1.213,.121],[1.222,.057]],bone,S.WetStone,g.near?40:12)
    if(g.far)return
    for(let i=0;i<10;i++)g.at(0,0,0,TAU*i/10,()=>{
      const side=i%2
      const p=curve([[.126,.941],[.436,1.151],[.641,1.084],[.739,.931],[.637,.781],
        [.493,.811],[.464,.883],[.567,.921],[.578,.896]],4)
      g.pipe(p.map(([r,h])=>[.002,h,r]),.059,gold,7,S.Bronze)
      if(!g.near)return
      g.orb(0,.349,.426,.101,.111,.136,honey,S.Bronze,9,6)
      g.orb(0,1.048,.407,.074,.096,.126,teal,S.Kiln,9,5)
      g.rod([0,.67,.198],[0,.394,.414],.063,.122,amber,9,S.Bronze)
    })
  })
  jet(w,[X,poolY+1.216,z],[X+.164,poolY,z-.197],2.741,.064)
  for(let i=0;i<10;i++){
    const a=TAU*i/10,k=i%2
    const at=(r,h)=>[X+sin(a)*r,poolY+h,z+cos(a)*r]
    jet(w,at(.583,1.163),at(k?2.482:2.989,0),k?1.319:.844,.021)
  }
}

export function fiveBamboo(w) {
  w.flat(X,225.194,49.011,32.613,G,0,false)
  w.path(2.114,[X,208.042],[X,219.257])
  w.path(2.187,[X,226.29],[X,233.821])
  for(let s of pair){
    w.path(1.684,[X,217.191],[X+s*3.492,218.684],[X+s*4.762,222.637],[X+s*3.43,226.356],[X,227.71])
    w.path(1.493,[X+s*4.751,222.687],[X+s*8.462,223.949],[X+s*10.408,226.978])
    w.path(2.212,[X+s*20.772,218.852],[X+s*18.827,216.765],[X+s*15.077,214.672],[X+s*12.861,207])
    for(let j=1;j<=2;j++){
      const [u,z,r,h]=plan[j]
      stand(w,X+s*u,z,r,h,false,j===2,s)
      walk(w,s,j-1)
    }
  }
  stand(w,X,plan[0][1],plan[0][2],plan[0][3],true,false,1)
  fountain(w)
  w.orchard??=[]
  for(let s of pair){
    const a=X+s*7.673,b=214.93
    basin(w,a,b,4.143,3.346)
    w.lilyBowls??=[]
    w.lilyBowls.push([a,b,poolY])
    w.orchard.push([X+s*4.113,242.941,'elm',11.807],[X+s*2.922,242.468,'bamboo',7.13])
    for(let j=0;j<4;j++){
      const x=X+s*(8.413+4.374*j)
      if(s<0||j<1)w.orchard.push([x,241.812-.813*j,'pine',11.44-.41*j])
      w.orchard.push([x,241.161-.533*j,'shrub',3.41+.431*j])
    }
    w.orchard.push([X+s*15.133,235.537,'shrub',3.099])
    w.orchard.push([X+s*16.366,224.841,'bamboo',7.333])
    formalTree(w,X+20.641*s,216.472,G,4.314,3)
    formalTree(w,X+17.518*s,214.174,G,3.771,2)
    formalTree(w,X+13.74*s,219.453,G,3.432,2)
  }
}
