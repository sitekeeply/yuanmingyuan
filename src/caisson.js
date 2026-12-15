import {PI,TAU,cos,sin,abs,max,sqrt,min} from './math.js'
import * as S from './surfaces.js'
import {relief} from './reliefs.js'
import {chi,brass} from './cabinet.js'
import {collar,thrown} from './bronzes.js'

const oldGold=0xb78038, bright=0xe0b15b, sienna=0x712b16
// The curved centre is carved face-down. The relief grid stores its
// normal in the plane of the carving; rotate that along with the vertices.
function roundel(g){
  relief(S.GiltDragon,.627)(g)
  for(let k=0;k<g.count;k++){
    let i=k*3
    let u=2*g.p[i],v=2*g.p[i+1],e=g.p[i+2]
    const a=Math.sqrt(1-.5*v*v),b=Math.sqrt(1-.5*u*u)
    const x=u*a,z=v*b,d=max(0,1-x*x-z*z)
    const h=.256*d+.112*e
    g.p[i]=x;g.p[i+1]=-h;g.p[i+2]=z
    const dx=g.n[i],dy=g.n[i+1],dz=g.n[i+2]
    let nx=dx*.062+.352*x*dz,ny=-dz,nz=dy*.062+.352*z*dz
    let f=127/(Math.hypot(nx,ny,nz)||1)
    g.n[i]=Math.round(nx*f);g.n[i+1]=Math.round(ny*f);g.n[i+2]=Math.round(nz*f)
  }
}
function suspended(g){
  const n=48
  const silver=0xc8bf9b
  g.lathe(0,0,[[-.265,.086],[-.214,.121],[-.191,.179],[-.171,.211],
    [-.137,.228],[-.118,.224],[-.094,.176],[-.046,.115],[0,.078],[.136,.073]],
    oldGold,S.Bronze,n)
  g.orb(0,-.41,0,.197,.207,.197,silver,S.Bronze,48,27)
  for(let i=0;i<7;i++){
    const a=TAU*i/7
    g.at(0,0,0,a,()=>{
      g.rod([0,-.14,.199],[0,-.318,.229],.009,.007,bright,8,S.Bronze)
      g.orb(0,-.324,.229,.049,.053,.049,silver,S.Bronze,16,10)
      g.orb(0,-.121,.215,.037,.042,.027,sienna,S.Coating,12,8)
      g.pipe([[0,-.011,.085],[0,-.079,.171],[0,-.097,.253],[0,-.145,.257],
        [0,-.164,.224]],.008,bright,9,S.Bronze)
    })
  }
  collar(g,-.167,.216,.006,brass,n)
  collar(g,-.221,.113,.011,bright,n)
  g.post(0,-.629,0,.013,.037,brass,S.Bronze,12,.039)
}
// The plan passes from square to crossed squares to an octagon, then
// narrows in stacked bracket courses around the central circular field.
export function caisson(g){
  const ring=(r,y,N,w,h,c,mat,offset=0)=>{
    const step=TAU/N
    const L=2*r*Math.tan(step/2)
    for(let i=0;i<N;i++){
      g.at(0,0,0,offset+step*i,()=>{
        const a=(r+w*.5)*Math.tan(step/2),b=(r-w*.5)*Math.tan(step/2)
        const z=r+w*.5,t=r-w*.5
        const bottom=y-h*.5,top=y+h*.5
        g.face([-b,bottom,t],[b,bottom,t],[a,bottom,z],[-a,bottom,z],c,mat,max(1,Math.round(L/.5)),1)
        g.face([-a,bottom,z],[a,bottom,z],[a,top,z],[-a,top,z],c,mat,max(1,Math.round(L/.5)),1)
        g.face([b,bottom,t],[-b,bottom,t],[-b,top,t],[b,top,t],c,mat,max(1,Math.round(L/.5)),1)
      })
    }
  }
  for(const [size,angle,h] of [[2.533,0,.054],[1.854,PI/4,.035]]){
    ring(size,h,4,.144,.263,0xc08737,S.Zitan,angle)
    for(const s of [-1,1])ring(size+s*.058,h-.128,4,.032,.028,bright,S.Bronze,angle)
    ring(size,h-.128,4,.1,.013,0xf1c89b,S.Sandalwood,angle)
  }
  ring(1.907,.079,8,.137,.262,0x872e16,S.Zitan)
  ring(1.954,-.047,8,.041,.019,oldGold,S.Bronze)
  ring(1.902,-.044,8,.091,.018,0xffd490,S.Sandalwood)
  ring(1.839,.084,8,.042,.197,0xd8a451,S.Bronze)
  for(let j=0;j<3;j++){
    const r=1.733-.172*j,y=.091+j*.064
    ring(r,y,8,.217,.072,0xdfc093,S.Sandalwood)
    for(const s of [-1,1])ring(r+s*.078,y-.032,8,.023,.035,oldGold,S.Bronze)
    for(let i=0;i<32;i++){
      g.at(0,0,0,TAU/32*(i+.5),()=>{
        const R=r/cos(PI/16*(i%4-1.5))
        g.box(0,y-.051,R,.077,.083,.193,sienna,S.Zitan)
        g.box(0,y-.093,R-.019,.139,.041,.079,bright,S.Bronze)
        if(!j)g.orb(0,y-.124,R-.02,.047,.047,.047,brass,S.Bronze,10,6)
      })
    }
  }
  for(let i=0;i<8;i++){
    g.at(0,0,0,i*TAU/8,()=>{
      for(const s of [-1,1]){
        g.stamp(chi,s*.674,.148,1.754,0,25,-s*.985,-.633,.822,brass)
      }
    })
  }
  // Skirts fill the gap between an octagonal stack and the circular well.
  g.lathe(0,0,[[.159,.0],[.157,1.16],[.17,1.521],[.239,1.59]],
    0xc88948,S.Zitan,48)
  thrown(g,[[.067,1.086],[.078,1.129],[.112,1.177],[.15,1.226],[.178,1.274]],
    0xffe6bd,S.Sandalwood,80,22)
  for(const [r,y] of [[1.089,.074],[1.189,.133],[1.246,.148]])collar(g,y,r,.021,oldGold,80)
  g.stamp(roundel,0,.135,0,0,35,1.104,1,1.104,0xfff3d1)
  g.stamp(suspended,0,-.211,0,0,56,1)
}
