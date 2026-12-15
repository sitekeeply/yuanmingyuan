import {muntins} from './muntins.js'
import {abs,clamp,cos,sin,max,min,round,TAU} from './math.js'
import {Silk,Coating,Bronze,Flower,LotusBeam,Dragon,Wood,Beam} from './surfaces.js'

const red=0x942e22, dark=0x662017, brass=0xc19452, border=0xb67b3e

// Local panel axes are one leaf wide and one leaf tall. Z stays in metres,
// so the frame projects in front of the silk even on a narrow side bay.
function profile(g,x,y,w,h,z,dx,dy,depth,col,t,ao=1) {
  const ring=(a,b,d)=>[[x-a,y-b,d],[x+a,y-b,d],[x+a,y+b,d],[x-a,y+b,d]]
  const outer=ring(w*.5,h*.5,z), inner=ring(w*.5-dx,h*.5-dy,z+depth)
  for(let i=0;i<4;i++) {
    const j=(i+1)%4
    g.face(outer[i],outer[j],inner[j],inner[i],col,t,i%2?h:w,dx,ao)
  }
}
function carved(g,y,w,h,z,t,c) {
  profile(g,0,y,w+.037,h+.014,z+.009,.018,.006,-.012,dark,Coating)
  g.panel(0,y,z,w,h,c,t)
  profile(g,0,y,w,h,z+.006,.011,.0031,.003,brass,Bronze)
}
function lattice(g,lo,hi,kind,fine) {
   const Y=(lo+hi)*.5,l=.391,H=hi-lo
   muntins(g,lo,hi,kind,fine)
  profile(g,0,Y,l*2+.017,H+.008,.026,.017,.006,.025,dark,Coating)
}
function leaf(g,door,kind,fine) {
  const plain=!kind
  const y=door?-.076:-.402
  g.box(0,0,.012,.987,.999,.015,red,Coating)
  // Recesses are surrounded by a double moulding and fine gilt fillet.
  profile(g,0,0,.991,.997,.016,.018,.007,.039,0xa63728,Coating)
  profile(g,0,0,.955,.983,.055,.054,.02,.002,red,Coating)
  profile(g,0,0,.847,.943,.057,.016,.0042,-.003,0x8b3225,Coating)
  profile(g,0,0,.815,.934,.054,.008,.0027,-.002,plain?red:brass,plain?Coating:Bronze)
  lattice(g,y,.451,kind,fine)
  g.box(0,y-.014,.041,.843,.03,.056,red,Coating)
  if(door) {
    const rich=plain?0x9a5551:0xe8c09a
    carved(g,-.141,.751,.058,.032,LotusBeam,rich)
    carved(g,-.293,.751,.205,.034,Flower,rich)
    carved(g,-.432,.751,.041,.032,LotusBeam,rich)
    for(let k of [-.18,-.402])g.box(0,k,.041,.828,.018,.046,red,Coating)
  }else{
    carved(g,-.441,.771,.036,.036,LotusBeam,plain?0x873528:0xb15d3a)
  }
}
const panels=Array.from({length:6},(_,i)=>{
  const full=g=>leaf(g,i%2,i>>1,true)
  const distant=g=>leaf(g,i%2,i>>1,false)
  full.level=d=>d<(i>=4?9.18:12.39)?full:distant
  return full
})
function band(g) {
  carved(g,0,.907,.817,.018,Flower,0x9a4d40)
  profile(g,0,0,.993,.986,.039,.031,.06,.019,0x993e2b,Coating)
}
function torus(g,x,y,z,r,t,metal) {
  g.patch(22,7,(u,v)=>{
    const a=TAU*u,k=TAU*v
    return [x+(r+t*cos(k))*cos(a),y+(r+t*cos(k))*sin(a),z+t*sin(k)]
  },metal,Bronze)
}
export function pull(g) {
  torus(g,0,0,.018,.062,.0053,0x9c6a2b)
  g.orb(0,0,.009,.068,.068,.015,brass,Bronze,14,6)
  for(let j=0;j<10;j++){
    const a=j*TAU/10
    g.orb(.049*cos(a),.049*sin(a),.021,.018,.014,.008,brass,Bronze,7,4)
  }
  g.rod([0,0,.017],[0,0,.062],.009,.017,brass,9,Bronze)
  g.orb(0,0,.06,.024,.024,.019,brass,Bronze,11,6)
  torus(g,0,-.044,.051,.053,.008,0xe0a65c)
}
export function shutters(g,x,sill,z,width,height,isDoor,rich=true,count=0,elaborate=false) {
  if(!g.near||height<.391||width<.24)return
  const n=count||max(2,2*round(width/1.86))
  const w=(width-.045)/n
  const build=panels[(elaborate?4:rich?2:0)+(isDoor?1:0)]
  for(let j=0;j<n;j++){
    const X=x+w*(j+.5-n/2)
    g.stamp(build,X,sill+height*.5,z+.004,0,35,w,height,1)
    if(isDoor&&abs(j+.5-n/2)<1.01)g.stamp(pull,X+(j<n/2?1:-1)*w*.307,
        sill+height*.363,z+.042,0,24,.888)
    if(!isDoor&&sill>.43)
      g.stamp(band,X,sill*.527,z+.071,0,36,w,sill*.631,1)
  }
}

function nail(g) {
  g.rod([0,0,0],[0,0,.013],.059,.066,0x946637,10,Bronze)
  g.orb(0,0,.022,.059,.059,.039,0xd09f52,Bronze,10,6)
  torus(g,0,0,.017,.057,.0045,0xab7135)
}
export function gateLeaf(g,w,h,sign,face) {
  g.panel(0,0,.002,w,h,0xaf281a,Coating,w*.5,h*.5)
  if(!g.near)return
  const q=clamp(w/1.619,.769,1.51)
  profile(g,0,0,w-.038,h-.048,.006,.036,.04,.019,0x942217,Coating)
  for(const s of [-1,1]){
    g.panel(0,s*h*.436,.011,w*.899,h*.074,0xd9b582,Dragon,4,1,.856)
    g.box(0,s*h*.381,.014,w*.912,.017,.021,brass,Bronze)
    g.box(s*w*.465,0,.008,.013,h*.934,.022,brass,Bronze)
  }
  const left=sign*face
  if(face>0){
    for (let i=0;i<5;i++)for(let j=0;j<9;j++){
      g.stamp(nail,w*(i-2)*.187,h*(j-4)*.093,.019,0,27,q)
    }
    g.stamp(pull,-left*.278*w,-.036*h,.021,0,29,q*2.05)
  }else{
    for(let j=-1;j<=1;j++)
      g.box(0,j*h*.293,.045,w*.958,.145,.119,0x94251d,Wood)
  }
}

export function overhead(g,w,d,h,across,rich) {
  if(!g.near)return
  const a=w/2,z=d/2
  const n=max(2,round(d*across/w))
  const y=h-.46
  g.face([-a,y,-z],[a,y,-z],[a,y,z],[-a,y,z],0xf8e7cd,37,across,n,.87)
  for(let j=1;j<across;j++){
    const x=w*(j/across-.5)
    g.box(x,y-.073,0,j%2?.097:.149,.163,d,0x275c53,Coating)
    g.box(x,y-.159,0,.044,.017,d,border,Bronze)
  }
  for(let j=1;j<n;j++){
    const zz=d*(j/n-.5)
    g.box(0,y-.071,zz,w,.142,.128,0x22514e,Coating)
    if(rich)g.box(0,y-.146,zz,w,.023,.039,border,Bronze)
  }
}
