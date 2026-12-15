import {project,shadowed} from './contact.js'
import { PI, TAU, abs, sin, cos, min, max, round, tint, random } from './math.js'
import { carve } from './carving.js'
import { thrown, collar } from './bronzes.js'
import { relief, stoneCourse } from './reliefs.js'
import * as S from './surfaces.js'

const pair=[-1,1]
export const brass=0xc0954d, zitan=0x623422, dark=0x3e211a
const blue=0xe5ebe6, white=0xe9eee9, red=0x881d15
export function chiselled(name,material,near=6.78){
  const high=g=>carve(g,name,material),side=g=>carve(g,name+'_side',material)
  high.level=d=>d<near?high:side
  return high
}
export const chi=chiselled('chi',S.Bronze,7.96)
export const foot=chiselled('curvedleg',S.HardwoodPost,5.13)

// Mitred, moulded box with a flared cornice and recessed lower fillet.
export function table(g,x,z,w,d,h,ornate=false,underneath=null){
  const B=ornate?0x793a1d:zitan
  const t=min(1,h/.74)
  const A=w/2,J=d/2
  const a=A-.105*t,b=J-.097*t
  g.at(x,0,z,0,()=>{
    stoneCourse(g,[
      [h-.232*t,A-.083*t,J-.083*t],[h-.218*t,A-.054*t,J-.054*t],
      [h-.203*t,A-.054*t,J-.054*t],[h-.196*t,A-.066*t,J-.066*t],
      [h-.129*t,A-.066*t,J-.066*t],[h-.119*t,A-.051*t,J-.051*t],
      [h-.103*t,A-.051*t,J-.051*t],[h-.1*t,A-.062*t,J-.062*t],
      [h-.068*t,A-.062*t,J-.062*t],[h-.059*t,A-.007*t,J-.007*t],
      [h-.042*t,A,J],[h-.008*t,A,J],[h,A-.008*t,J-.008*t]
    ],B,S.Zitan)
    if(underneath&&g.near){
       project(g,underneath[0],g.count-4,g.count,...underneath.slice(1))
       // On the tea table the additional two objects are placed by
       // table width. Store it beside the tray's contact projection.
       if(underneath[0]===3&&underneath[3]===.162)for(let i=g.count-4;i<g.count;i++)g.c[i*4+3]=round(w*100)
    }
    g.box(0,h-.231*t,0,w-.16*t,.009*t,d-.16*t,dark,S.Zitan)
    if(g.near&&ornate)g.box(0,h-.054*t,0,w+.002,.008*t,d+.002,brass,S.Bronze)
    for(const s of pair){
      for(const k of pair){
        const u=a*s,v=k*b,angle=Math.atan2(s,k)
        if(!g.near)g.box(u,h*.417,v,.1*t,h*.834,.1*t,zitan,S.Wood)
        else g.stamp(foot,u,0,v,angle,72,.77*t,(h-.087*t)/.45,.79*t,B)
      }
      if(!g.near)continue
      for(const short of [true,false]){
        const L=short?b:a,V=(short?A:J)-.064*t
        g.at(0,0,0,(s===1?0:PI)+(short?PI/2:0),()=>{
          if(ornate)g.panel(0,h-.161*t,V,2*L-.032*t,.067*t,0xffefdd,
           S.Sandalwood,max(1,round(L/.257)),1,.881)
          else {
            for(let k of pair)g.box(0,h-(.164+k*.028)*t,V,2*L-.047*t,.0064,.009,0x8b4329,S.Zitan)
            g.panel(0,h-.163*t,V,2*L-.051*t,.052*t,0x9f6243,S.CarvedWood+1,max(1,round(L/.236)),1,.933)
          }
          if(ornate){
            for(const e of pair){
              const len=min(.785,L*1.461)
              g.stamp(chi,(L-.055*t)*e,h-.175*t,V-.014*t,PI,13,e*len,-.439*t,.351*t,brass)
            }
          }
          if(!ornate&&h>.701){
            g.box(0,h*.291,V-.029*t,2*L,.045,.044,B,S.Zitan)
            g.box(0,h*.315,V-.029*t,2*L,.009,.054,B,S.Zitan)
          }
        })
      }
    }
  })
}

// A turning with separate UVs for the foot, main design, neck, flaring
// mouth and unpainted interior. All profiles share positions at the seams.
function porcelainShape(g,mode,dense){
  const n=dense?72:26
  const band=(p,t=S.Neck,count=2,c=white,ao=1)=>thrown(g,p,c,t,n,count,ao,PI*.5+PI/count)
  if(mode===0){
    band([[0,.131],[.014,.134],[.02,.132],[.035,.123],[.069,.142],[.095,.152]],S.Neck,4)
    band([[.095,.152],[.156,.169],[.225,.191],[.331,.209],[.411,.213],[.454,.209],
          [.498,.196],[.542,.171],[.591,.129],[.65,.092]],S.Porcelain,2,blue)
    band([[.65,.092],[.684,.081],[.704,.078],[.752,.071],[.801,.071],[.846,.074]],S.Neck,2)
    band([[.846,.074],[.896,.083],[.929,.095],[.944,.108],[.967,.139],[.986,.159],[.993,.162]],S.Neck,4)
    g.lathe(0,0,[[.993,.162],[.999,.159],[1,.149],[.988,.139],[.976,.119],[.941,.083],
      [.902,.069],[.886,.064],[.805,.054],[.629,.063],[.532,0]],0xabb9bb,S.Coating,n,.74)
    for(const [y,r] of [[.018,.132],[.094,.152],[.651,.092],[.85,.074],[.992,.158]])
      collar(g,y,r,.0037,y>.8?0x2b4271:0x38518a,n,S.Coating)
  }else{
    band([[0,.123],[.013,.127],[.029,.119],[.056,.119],[.108,.142]],S.Neck,4)
    band([[.108,.142],[.212,.153],[.312,.162],[.425,.181],[.56,.211],[.604,.214],
      [.639,.209],[.673,.193],[.704,.167],[.739,.12]],S.Porcelain,2)
    band([[.739,.12],[.759,.09],[.781,.084],[.811,.081],[.886,.102],[.906,.108]],S.Neck,3)
    band([[.906,.108],[.919,.094],[.936,.071],[.941,.063],[.946,.061],[.947,.018],[.949,0]],S.Neck,3)
    collar(g,.902,.108,.006,brass,n)
    collar(g,.052,.119,.005,0x263965,n,S.Coating)
    g.lathe(0,0,[[.941,.028],[.951,.019],[.972,.024],[.991,.018],[1,0]],brass,S.Bronze,n)
  }
}
const shapes=[0,1].map(mode=>{
  const high=g=>porcelainShape(g,mode,true),low=g=>porcelainShape(g,mode,false)
  high.level=d=>d<6.3?high:low
  return high
})

export function porcelain(g,x,y,z,h,mode=0,turn=0){
  if(g.near)g.stamp(shapes[mode],x,y,z,turn,81,h)
  else g.lathe(x,z,[[y,.13*h],[y+.43*h,.21*h],[y+.716*h,.075*h],[y+h,.124*h]],blue,S.Porcelain,9)
}

// Small lacquered wood stands used for the incense tables and porcelain.
function stand(g){
  g.lathe(0,0,[[0,.332],[.013,.343],[.048,.342],[.064,.309],[.076,.29],[.081,0]],dark,S.Zitan,48)
  for(let j=0;j<5;j++){
    const a=j*TAU/5
    g.at(0,0,0,a,()=>{
      const points=[[.215,.071],[.282,.124],[.297,.17],[.254,.269],[.218,.37],
        [.227,.446],[.295,.486],[.321,.463],[.294,.442]]
      g.pipe(points.map(([z,y])=>[0,y,z]),.031,zitan,10,S.Zitan)
      g.pipe(points.slice(1,7).map(([z,y])=>[0,y,z+.03]),.006,brass,7,S.Bronze)
      for(const s of pair){
        g.pipe([[0,.198,.285],[.042*s,.232,.253],[.102*s,.217,.21],[.117*s,.173,.212],
           [.087*s,.149,.222],[.071*s,.175,.238]],.013,zitan,8,S.Zitan)
      }
    })
  }
  thrown(g,[[.446,0],[.451,.23],[.466,.285],[.498,.302],[.51,.30],[.522,.318],
     [.534,.316],[.539,.289],[.545,.291],[.561,.337],[.586,.341],[.602,.328],[.607,0]],zitan,S.Zitan,48)
  collar(g,.526,.312,.006,brass,48)
  collar(g,.576,.337,.006,brass,48)
  thrown(g,[[.464,.285],[.498,.306],[.511,.303]],0xc69b78,S.Sandalwood,48,13)
}
export function displayVase(g,x,y,z,h=.91,standScale=.91,mode=0,a=0){
  if(g.near)g.stamp(stand,x,y,z,0,52,standScale)
  else g.post(x,y,z,.26*standScale,.607*standScale,zitan,S.Coating)
  porcelain(g,x,y+.607*standScale,z,h,mode,a)
}

// Pierced binding, actual stitched edge, ivory title slip and nested
// leaves of each book. No random substitute writing on the paper.
export function books(g,quantity=5,seed=12){
  const colors=[0x283343,0x24324a,0x344965,0x263d4c,0x635544]
  const R=random(seed)
  let y=0
  for(let n=0;n<quantity;n++){
    const w=.23+R()*.026,d=.322+R()*.03,h=.026+.021*R(),col=colors[round(4*R())]
    g.at((R()-.5)*.021,y,(R()-.5)*.02,(R()-.5)*.102,()=>{
      g.box(0,h*.5,0,w,h-.004,d,0xdbcaa6,S.Plain)
      for(const height of [.002,h-.002])g.box(0,height,0,w+.009,.005,d+.004,col,S.Cloth)
      g.box(w*.483,h*.5,0,.014,h,d+.005,col,S.Cloth)
      if(n<quantity-1)return
      g.box(-w*.29,h+.0008,-d*.194,.041,.001,d*.477,0xe9d9ac,S.Plain)
      for(let j=0;j<5;j++){
        const v=(j-2)*d*.209
        g.pipe([[w*.4,h+.002,v],[w*.5+.005,h+.002,v],[w*.5+.005,.002,v],
                [w*.433,-.001,v]],.0015,0xecdeba,5,S.Plain)
      }
    })
    y+=h
  }
}
function shelving(g,seed=13){
 const R=random(seed*137)
  g.box(0,1.511,-.245,3.856,2.963,.067,dark,S.Zitan,.66)
  for(let i=0;i<=4;i++)g.box((i-2)*.946,1.503,0,.065,2.947,.514,zitan,S.Zitan)
  for(let j=0;j<=5;j++){
    const y=.181+j*.556
    g.box(0,y,0,3.806,.049,.533,zitan,S.Zitan)
    g.box(0,y,.261,3.848,.022,.038,0x884327,S.Zitan)
    if(j===5)break
    for(let i=0;i<4;i++)g.at((i-1.5)*.946,y+.026,.045,0,()=>{
      for(const s of pair)g.box(s*.411,.241,.195,.041,.486,.021,dark,S.Zitan)
      if(R()<.273){
        for(let l=0;l<5;l++){
          const y=l<3?.072:.197,x=(l<3?l-1:l-3.5)*.137
          g.rod([x,y,-.217],[x,y,.17],.068,.069,(l+i)%2?0xb99954:0x6e4d3b,16,S.Wood,.712)
          g.orb(x,y,.167,.069,.069,.012,0xdeb679,S.Plain,14,8)
          g.rod([x,y,.168],[x,y,.203],.019,.021,zitan,9,S.Zitan)
          g.orb(x,y,.196,.019,.019,.017,dark,S.Zitan,10,5)
        }
      }else for(let n=0;n<2;n++){
        const seed=1+3*i+j*19+n*5
        g.at((n-.5)*.374,.01,.006,0,()=>books(g,2+round(R()*7),seed))
      }
    })
  }
  g.box(0,2.992,0,3.972,.089,.634,zitan,S.Zitan)
  g.box(0,2.947,0,3.901,.04,.592,brass,S.Bronze)
  g.box(0,.078,0,3.845,.156,.593,zitan,S.Zitan)
}
export const cabinets=[6,64,15,20,14,1].map(seed=>shadowed('shelf'+seed,g=>shelving(g,seed),.428))
