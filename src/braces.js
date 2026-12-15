import {palaceLight,seams} from './lantern.js'
import { Wood, Beam, Bronze, Coating, Lantern, LotusBeam, Rafter } from './surfaces.js'
import { abs, clamp, cos, max, min, sin, TAU, PI } from './math.js'

const gold=0xd1a153
const dark=0x196355
// The lower edge of a sparrow brace has three diminishing curls. The
// same profile bounds the two painted faces, their gilt trim and the soffit.
function sparrow(g,forest=false) {
  const outline = [[.0,-.09],[.13,-.116],[.139,-.129],[.219,-.136],[.236,-.116],
    [.215,-.097],[.263,-.029],[.298,-.013],[.328,-.015],[.353,-.031],[.437,-.008],
    [.492,.018],[.537,.065],[.536,.091],[.519,.091],[.528,.062],[.575,.073],
    [.637,.119],[.714,.171],[.809,.195],[.893,.183],[.971,.197],[1.,.22]]
  const side=.126
  const points=outline.map(([x,y])=>[x,(y-.303)*1.825])
  const paint=forest?0xf3dab2:0xffffed
  for(let i=0;i<points.length-1;i++) {
    const [a,y]=points[i], [b,t]=points[i+1]
    g.face([a,y,-side],[b,t,-side],[b,t,side],[a,y,side],dark,Coating,.1,.2)
  }
  for(const s of [-1,1]){
    let j=g.count
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i]
      for(const h of [y,.023]){
        g.v(x,h,side*s,0,0,s,paint,forest?Beam:LotusBeam,x*.281+.166,clamp(.026-h*1.16),1)
      }
      if(i)g.quad(j-2,j,j+1,j-1)
      j+=2
    }
    g.pipe(points.map(([x,y])=>[x,y,side*s]),.0275,forest?0x50372b:0x17564f,6,Coating)
    g.pipe(points.map(([x,y])=>[x,y+.019,s*.145]),.0094,gold,5,Bronze)
    for(const [x,y,r] of [[.19,-.505,.156],[.372,-.282,.104],[.54,-.193,.071]]) {
      const spiral=[]
      for(let i=0;i<16;i++){
        const a=i*.396,r0=r*(1-i*.052)
        spiral.push([x+r0*cos(a),y+.831*r0*sin(a),s*.144])
      }
      g.pipe(spiral,.008,gold,4,Bronze)
    }
  }
  g.box(.098,-.399,0,.154,.823,.311,dark,Wood)
  for(let s of [-1,1])g.box(.096,-.361,.167*s,.118,.693,.026,0xffedc7,LotusBeam,1,true)
  for(let y of [-.809,-.132,-.018])g.box(.104,y,0,.208,.037,.359,gold,Bronze)
  g.box(.49,-.008,0,1.041,.078,.327,0x145653,Coating)
}
const simple=g=>sparrow(g,true)
export function support(g,x,y,z,sign,width,r,rich) {
  if(!g.near||width<1.21)return
  const w=clamp(width*.229,.373,1.19),h=clamp(w*.796,.282,.709)
  g.stamp(rich?sparrow:simple,x+r*.68*sign,y-.025,z,0,43,w*sign,h,.77)
}

function shade(g,fine) {
  const ribs=22
  if(fine)seams(g)
  const n=fine?ribs*6:ribs,m=fine?31:8
  // The paper lies just inside the bowed bamboo ribs.
  let first=g.count
  for(let j=0;j<=m;j++){
    const v=j/m,phi=PI*(v-.5)*.757,b=cos(phi),t=sin(phi)
    for(let i=0;i<=n;i++){
      const u=i/n,a=u*TAU,k=1-.013*(1-cos(a*ribs))
      const r=1.139*k*b
      const da=.233*sin(a*ribs)
      const y=-1.061+1.088*t
      g.v(r*cos(a),y,r*sin(a),(b*cos(a)-da*sin(a))*.988,t,
        (b*sin(a)+da*cos(a))*.988,0xce2314,Lantern,u,1-v,.712+.288*b)
      const id=first+j*(n+1)+i
      if(i&&j)g.quad(id-n-2,id-1,id,id-n-1)
    }
  }
  for(const s of [-1,1]){
    const Y=-1.061+s*.977
    const p=[[-.119,.533],[-.083,.566],[-.058,.565],[-.046,.503],[.097,.503],
      [.112,.546],[.147,.553],[.167,.347],[.199,.196],[.238,0]]
    const form=p.map(([v,r])=>[Y+v*s,r])
    if(s<0)form.reverse()
    g.lathe(0,0,form,gold,Bronze,fine?28:10)
    if(fine){
      g.post(0,Y-.033,0,.511,.101,0x92201c,Coating,26)
      for(let i=0;i<16;i++){
        const a=TAU*i/16
        g.at(0,Y+.018,0,a,()=>g.panel(0,0,.519,.079,.081,0xeacf84,Rafter))
      }
    }
  }
  g.post(0,.059,0,.026,.576,0x6e4924,Bronze,6)
  for(let j=0;j<2;j++)g.orb(0,-2.331-j*.193,0,.108,.129,.108,j?0x962214:gold,j?Coating:Bronze,fine?12:6,6)
  g.post(0,-2.686,0,.127,.093,gold,Bronze,12,.094)
  if(fine){
    for(let j=0;j<22;j++){
      const a=TAU*j/22
      const r=.138+.049*sin(a*9)
      const dep=3.669+.061*cos(a*7)
      g.rod([.089*cos(a),-2.678,.089*sin(a)],[r*cos(a)+.036,-dep,r*sin(a)],.017,.016,j%3?0xb42213:0xda4219,4,Coating)
    }
    g.post(.011,-3.623,0,.136,.993,0xa21f12,0,11,.067)
  }else g.post(0,-3.641,0,.165,.996,0xb92316,0,8,.094)
}
const silk=g=>shade(g,true)
const farSilk=g=>shade(g,false)
silk.level=d=>d<17?silk:farSilk
silk.plumb=palaceLight.plumb=true
export function lamp(g,x,y,z,r=.26,painted=false) {
  if(g.far)return
  const top=y-.45*r
  g.flare(x,top-1.039*r,z,r)
  if(g.near)g.stamp(painted?palaceLight:silk,x,top,z,0,318,r)
  else g.orb(x,top-1.04*r,z,1.076*r,1.122*r,1.076*r,0xd93c1d,Lantern,6,6)
}
