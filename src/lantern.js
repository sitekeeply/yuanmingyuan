// Painted silk between eight narrow wood stiles. Each corner of the roof
// tips upwards and carries a separate cord. Units here are lantern radii.
import {abs,PI,TAU,sin,cos,mix,tint,random,clamp} from './math.js'
import * as S from './surfaces.js'

const ink=0x63180d,gold=0xc08c41,edge=0xe5b664,cord=0x8d2316
function braid(g,x,y,z,s,colour,r=1){
  const R=.068*r
  g.lathe(x,z,[[y-.334*s,R*.937],[y-.281*s,R*1.15],[y-.209*s,R*.621],
    [y-.197*s,R*1.01],[y-.147*s,R*.977],[y-.117*s,R*.463],
    [y-.077*s,R*1.083],[y-.031*s,R*.987],[y,R*.394]],colour,S.Coating,10)
  g.lathe(x,z,[[y-.216*s,R*.663],[y-.204*s,R],[y-.18*s,R*1.084],
    [y-.172*s,R*1.07],[y-.16*s,R*.96]],edge,S.GoldLeaf,11)
}
function cords(g,x,y,z,h,r,colour,detailed) {
  if(!detailed){
    const bottom=y-h
    g.lathe(x,z,[[bottom-.023*h,0],[bottom-.017*h,r*.469],[bottom,r],
       [y-.467*h,r*.737],[y-.027*h,r*.487],[y,r*.562],[y+.009*h,0]],colour,S.Fringe,7)
    return
  }
  const n=21
  const angle=x*3.67+z*7.319
  const tip=(u,v)=>{
    const a=u*TAU,k=r*(.409+.591*v)*(1+.073*cos(14*a))
    return [x+k*sin(a)+.036*v*v*h,y-h*v+.043*h*cos(a*9+angle)*v**7,z+k*cos(a)+.017*v*h]
  }
  g.patch(n,5,tip,colour,S.Fringe,1,1,(u,v)=>.73+.26*v,true)
  g.orb(x+.036*h,y-h+.009*h,z+.017*h,.96*r,.291*r,.96*r,tint(colour,.886),S.Fringe,10,4,.69)
  for(let j=0;j<8;j++){
    const a=j/8
    g.pipe([tip(a,0),tip(a,.25),tip(a,.69),tip(a,1)],.009,
      tint(colour,1.08+.139*sin(j*.521+angle)),4,S.Fringe)
  }
}
function hanging(g,z,n) {
  const a=.421,r=.049
  for(let j=0;j<n;j++){
    g.at(0,a-j*.117,z,j*PI/2,()=>{
      g.pipe(Array.from({length:17},(_,i)=>[r*cos(i*TAU/16),.081*sin(i*TAU/16),0]),
        .013,0x916324,7,S.Bronze)
    })
  }
}
function fixture(g,quality) {
  const fine=quality===2,full=quality>0
  const rng=random(78933)
  const m=8,k=TAU/m,B=.661,A=B*Math.tan(k*.5)
  g.post(0,-.103,0,.052,.516,0x7b5629,S.Bronze,10)
  g.lathe(0,0,[[-.031,.082],[.012,.119],[.05,.087],[.113,.038],[.148,.036],[.177,0]],
    gold,S.GoldLeaf,12)
  if(fine)hanging(g,0,3)
  for(let i=0;i<m;i++){
    g.at(0,0,0,i*k,()=>{
      // Front, back and side panels carry alternating bird and landscape paintings.
      g.panel(0,-1.308,B,2*A,1.509,0xe2c598,i%2?S.LightLandscape:S.LightCrane)
      g.box(-A,-1.311,B,.076,1.689,.076,ink,S.Coating)
      if(full){
        g.post(-A,-2.143,B+.049,.023,1.682,gold,S.GoldLeaf,7)
        for(const s of [-1,1]){
          g.box(s*(A-.051),-1.311,B+.006,.016,1.467,.021,edge,S.GoldLeaf)
          g.box(s*(A-.069),-1.311,B+.003,.018,1.461,.011,cord,S.Coating)
          for(const t of [-1,1]){
            const y=-1.315+.697*t
            g.rod([s*(A-.067),y-.081*t,B+.029],[s*(A-.147),y,B+.029],.012,.012,edge,5,S.GoldLeaf)
          }
        }
      }
      for(const y of [-.596,-2.021]){
        g.box(0,y,B-.007,2*A+.067,.213,.102,ink,S.Coating)
        if(full){
          g.panel(0,y,B+.046,2*A,.171,0xf8bb78,S.Sandalwood,1,.497)
          for(const s of [-1,1])
            g.rod([-A,y+s*.094,B+.037],[A,y+.094*s,B+.037],.014,.014,edge,7,S.Bronze)
        }
      }
      const slab=(r,h,l,colour,mat)=>{
        const z=r*B,w=r*A
        g.box(0,h,z,w*2+.014,l,.087,colour,mat)
      }
      slab(1.17,-.361,.172,0x972815,S.Coating)
      slab(1.124,-.447,.067,gold,S.Bronze)
      slab(1.19,-.267,.08,gold,S.GoldLeaf)
      slab(1.071,-2.119,.098,gold,S.Bronze)
      slab(1.102,-2.154,.042,edge,S.GoldLeaf)
      const point=(u,v)=>{
        const r=1.305*(1-.94*v)
        const f=2*u-1
        return [f*r*A,-.242+v*.261+.112*f**4*(1-v)**2+.034*v*v,r*B]
      }
      g.patch(full?8:3,4,point,0x9c2812,S.Coating)
      if(!full)return
      g.pipe(Array.from({length:17},(_,j)=>point(j/16,0)),.031,edge,6,S.GoldLeaf)
      g.pipe(Array.from({length:11},(_,j)=>point(0,j/10)),.029,edge,6,S.GoldLeaf)
      for(let j=0;j<4;j++){
        const u=(j-1.5)*A*.548
        g.post(u,-.452,B*1.18+.041,.023,.167,edge,S.GoldLeaf,7)
        g.orb(u,-.369,B*1.18+.041,.033,.057,.032,gold,S.GoldLeaf,9,5)
      }
      const [x,y,z]=point(0,0)
      g.orb(x,y,z,.046,.049,.046,edge,S.GoldLeaf,11,7)
      g.post(x,y-.521,z,.016,.52,cord,S.Coating,6)
      braid(g,x,y-.337,z,.736,gold,.854)
      cords(g,x,y-.562,z,.493,.067,0xd63314,fine)
      for(let j=0;j<5;j++){
        const u=(j-2)*A*.397
        const s=.912+.103*rng(),red=tint(0xc42b15,.876+.229*rng())
        g.orb(u,-2.196,B+.023,.046,.067,.049,red,S.Coating,7,4)
        if(fine)g.orb(u,-2.261,B+.023,.049,.021,.049,gold,S.Bronze,7,4)
        cords(g,u,-2.23,B+.024,.85*s,.062,red,fine)
        cords(g,u*1.161,-.484,B*1.173,.407*s,.071,red,false)
      }
      if(i%2===0&&fine){
        const r=.798
        g.post(0,-1.821,r,.014,1.414,cord,S.Cloth,6)
        for(let q=0;q<6;q++){
          g.orb(0,-.938-q*.116,r,.046,.048,.046,q%2?0x508677:0xe2a243,S.Bronze,10,6)
        }
        braid(g,0,-1.684,r,1.1,0xbf3014,1.093)
        cords(g,0,-2.037,r,.887,.086,0xd5a039,fine)
      }
    })
  }
  g.post(0,-2.166,0,.758,.077,0x9d5e23,S.Bronze,8,.711,.761,true)
}
const near=g=>fixture(g,2)
const mid=g=>fixture(g,1)
const far=g=>fixture(g,0)
near.level=d=>d<6.81?near:d<21?mid:far
export const palaceLight=near

export function seams(g){
  for(let i=0;i<22;i++){
    const a=TAU*i/22
    const pts=[]
    for(let j=0;j<=26;j++){
      const t=PI*(j/26-.5)*.757
      const r=1.139*cos(t)
      pts.push([r*cos(a),-1.061+1.088*sin(t),r*sin(a)])
    }
    g.pipe(pts,.0078,0x961e0b,5,S.Cloth)
  }
  for(let s of [-1,1]){
    for(let j=0;j<2;j++){
      const p=s>0?.893:.107,v=p+s*.027*j
      const pts=[]
      for(let i=0;i<=132;i++){
        const a=TAU*i/132,t=PI*(v-.5)*.757,r=1.141*cos(t)*(1-.013*(1-cos(a*22)))
        pts.push([r*cos(a),-1.061+1.088*sin(t),r*sin(a)])
      }
      g.pipe(pts,j?.004:.008,0xcd9a4a,5,S.GoldLeaf)
    }
  }
  hanging(g,0,3)
}
export const silkLamp=`
  }else if(id==97||id==98) {
    vec3 panel=tile(id==97?36.:74.,U.xy).rgb;
    float upright=1.-smoothstep(.0,.66,abs(U.y-.487));
    float soft=.932+.116*texture(noiseMap,P.xy*.167).r;
    float shade=upright*(.74+.26*sin(U.x*3.142));
    color*=panel*soft*(.878+.239*shade);
    tex=panel;
    height=panel.g;
    bump=.00059;
    lit=(.034+.142*dusk+night)*shade*(.076+1.338*panel.r*panel.g);
    roughness=.743;
    reflectivity=.25;
  }else if(id==99) {
    float ripples=cos(U.x*137.05);
    float streaks=texture(noiseMap,U.xy*vec2(.867,.016)).r;
    color*=(.742+.248*streaks+.127*ripples);
    roughness=.725;
    lit=.017+.043*night;
`
