// A small white-glazed devotional image for Luojia Shengjing. Proportions
// and pose after The Met 50.145.237. The figure, its mounting and position
// in the room are interpretive.
import {sin,cos,PI,TAU,round,unit} from './math.js'
import {carve} from './carving.js'
import * as S from './surfaces.js'

const ivory=0xfffaf1
const cast=['','_side','_far'].map((suffix,i)=>g=>{
 const mould=(id,...sizes)=>carve(g,'dehua'+id+suffix,S.Dehua,ivory,...sizes)
 mould('Sea')
 mould('Robe')
 const a=.138,c=cos(a),s=sin(a)
 g.at(.049,1.942,.063,-.062,()=>{
   const start=g.count
   mould('Head',.816,.896,.871)
   for(let j=start;j<g.count;j++){
     const k=j*3
     const y=g.p[k+1]-g.y-1.053*.896,z=g.p[k+2]-g.z
     g.p[k+1]=g.y+y*c-z*s
     g.p[k+2]=g.z+z*c+y*s
     const ny=g.n[k+1],nz=g.n[k+2]
     g.n[k+1]=round(ny*c-nz*s)
     g.n[k+2]=round(nz*c+ny*s)
   }
 })
})
cast[0].level=d=>d<5.48?cast[0]:d<21?cast[1]:cast[2]
export function porcelainFigure(g,x,y,z,scale=.3765){
 if(g.far)return
 if(g.near)g.stamp(cast[0],x,y,z,0,68,scale)
 else g.at(x,y,z,0,()=>carve(g,'dehuaRobe_far',S.Dehua,ivory,scale))
}

// A round lacquered plinth with a pierced apron, flared feet and a rim
// just wider than the foaming waves. Height includes the upper lip.
export function roundStand(g){
 const black=0x461f10,dark=0x361710,brass=0x926237
 const R=.204,N=g.near?64:19
 const mould=(rings,col=black,mat=S.Zitan)=>g.lathe(0,0,rings,col,mat,N)
 mould([[0,0],[0,R],[.009,.206],[.014,.207],[.019,.201],[.021,.169],[.024,.168],[.024,0]])
 mould([[.129,0],[.131,.161],[.137,.174],[.143,.176],[.149,.157],[.16,.159],[.164,.221],
   [.169,.231],[.182,.231],[.19,.216],[.191,0]])
 mould([[.151,.162],[.156,.164],[.16,.162]],brass,S.Bronze)
 for(let i=0;i<7;i++)g.at(0,0,0,i*TAU/7,()=>{
   g.pipe([[.0,.012,.148],[.0,.049,.141],[0,.102,.167],[0,.127,.172],[0,.145,.154]],.019,black,9,S.Zitan)
   if(!g.near)return
   for(let q of [-1,1])g.pipe([[0,.114,.168],[.029*q,.111,.161],[.051*q,.125,.154],
     [.064*q,.109,.142],[.055*q,.078,.139],[.039*q,.073,.138],[.031*q,.091,.147],[.048*q,.096,.144]],.0082,dark,7,S.Zitan)
 })
}

// The silk panes on the south wall are far brighter than the room.
// Integrate the two broad highlights in the clear glaze, using the
// positions of the actual window frames rather than a white point light.
export const porcelainLight=`
if(id==185){
  vec3 glossy=reflect(view,n);
  vec2 hit=P.xy+glossy.xy*((659.001-P.z)/max(.083,glossy.z));
  vec2 arc=abs(hit-vec2(855.687,8.015));
  vec2 pane=vec2(abs(arc.x-1.816),arc.y);
  float edge=max(pane.x-.723,pane.y-.532);
  float image=(1.-smoothstep(-.234,.299,edge))*smoothstep(.317,.751,glossy.z);
  float shade=(1.-smoothstep(.01,.743,edge))*.113;
  float grazing=pow5(1.-clamp(abs(dot(view,n)),0.,1.));
  float glaze=.061+.779*grazing;
  surface+=vec3(.942,.967,1.021)*(3.417*image+shade)*glaze*occ*(1.-night*.944);
}
`
export const porcelainWrap=`
if(id==185){
  vec3 ray=normalize(vec3(855.687,8.014,659.)-P);
  float key=max(.0,.287+.713*dot(n,ray));
  float side=smoothstep(-.46,.91,n.y);
  vec3 scatter=mix(vec3(.413,.293,.174),vec3(.924,1.,1.036),.361+.489*side);
  diffuse*=.392;
  diffuse+=scatter*(.237*side+.441*key+.037)*(1.-night*.963);
}
`
