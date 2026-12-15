import {sin,cos,TAU,PI,clamp,min,max,abs} from './math.js'
import {Marble,Stone,Coating,Bronze,GoldLeaf,LotusScale,GreenVine,Column} from './surfaces.js'

// The stone shoe is set below the paving. A weathered stepped plinth
// carries the low drum. All heights are fractions of the plinth height.
const cool=0xc9c6c0,shadow=0xada799,pale=0xd6d0c1,bronze=0x634431
function plinth(g,quality,carved){
  const n=quality===2?112:quality===1?32:14
  const profile=quality?[
    [-.033,1.655],[.054,1.655],[.066,1.681],[.138,1.682],[.156,1.671],[.171,1.636],
    [.182,1.538],[.188,1.513],[.21,1.508],[.23,1.519],[.251,1.532],[.276,1.532],
    [.293,1.481],[.307,1.374],[.348,1.377],[.384,1.439],[.46,1.493],[.538,1.513],
    [.628,1.508],[.711,1.472],[.771,1.428],[.822,1.362],[.86,1.244],
    [.88,1.157],[.902,1.134],[.913,1.166],[.926,1.212],[.953,1.218],[.982,1.186],
    [1,1.144],[1,0]
  ]:[[-.033,1.647],[.198,1.652],[.319,1.39],[.531,1.521],[.76,1.427],[.897,1.213],[1,1.14],[1,0]]
  const begin=g.count
  g.lathe(0,0,profile,cool,Marble,n,.963)
  for(let j=begin;j<g.count;j++){
    const h=profile[Math.floor((j-begin)/(n+1))][0]
    g.c[4*j+3]=Math.round(247*(.376+.624*clamp(h/.149))*(h>.318&&h<.788&&carved?.809:1))
  }
  g.lathe(0,0,[[.964,1.069],[.999,1.092],[1.054,1.089],[1.079,1.038],
    [1.336,1.033],[1.351,1.015],[1.357,.992]],bronze,Bronze,n)
  if(!quality)return
  for(const [y,r] of [[.059,1.661],[.311,1.389],[.881,1.176]]){
    g.lathe(0,0,[[y-.007,r],[y,r+.013],[y+.008,r]],shadow,Stone,n)
  }
  for (const y of [1.092,1.304]){
    g.lathe(0,0,[[y-.019,1.031],[y-.011,1.05],[y,1.054],[y+.011,1.051],[y+.019,1.033]],0x8b623b,Bronze,n)
  }
  if(quality===1)return
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    g.orb(1.032*cos(a),1.214,1.032*sin(a),.033,.034,.033,0xa9794b,Bronze,9,6)
  }
  if(!carved)return
  // Each relief grows out of the same rounded shoulder as the stone.
  // The point and raised midrib of every other petal tuck under the next.
  for(let i=0;i<34;i++){
    const rear=i%2
    g.at(0,0,0,TAU*i/34,()=>{
      const f=(u,v)=>{
        const w=2*u-1
        const y=.344+.48*v+(1.-v)*(.025+rear*.071)
        const bell=sin(PI*v)**.671
        const span=bell*(.126+.114*v)
        const a=w*span
        const midrib=.015*Math.exp(-29*w*w)
        const flute=.046*bell*Math.exp(-189*(abs(w)-.592)**2)
        const lift=(.081+.041*bell+midrib-.048*rear-flute)*bell**.815*(1.-w*w)
        const r=1.348+.155*sin(PI*v)**.716+lift
        return [r*sin(a),y,r*cos(a)]
      }
      g.patch(rear?9:20,15,f,rear?cool:pale,Marble,1,1,(u,v)=>
        .597+.388*sin(PI*u)**.482*sin(PI*v)**.593-.077*Math.exp(-348*(abs(u-.5)-.296)**2))
    })
  }
}
function foot(carved) {
  const near=g=>plinth(g,2,carved),medium=g=>plinth(g,1,carved),distant=g=>plinth(g,0,carved)
  near.level=d=>d<4.72?near:d<16.8?medium:distant
  return near
}
const plain=foot(false),lotus=foot(true)

function band(g,quality) {
  const n=quality?48:18
  g.lathe(0,0,[[0,.982],[.027,1.034],[.066,1.049],[.116,1.042],[.125,1.037],
    [.88,1.029],[.913,1.046],[.957,1.044],[1,.981]],0x235655,Coating,n)
  if(!quality)return
  const k=g.count
  g.lathe(0,0,[[.132,1.044],[.866,1.038]],0xf0e4bf,LotusScale,n)
  for(let i=k;i<g.count;i++){
    g.uv[3*i]*=3;g.uv[3*i+1]=g.uv[3*i+1]/.734
  }
  for(const y of [.084,.903]){
    g.lathe(0,0,[[y-.027,1.046],[y-.017,1.061],[y+.015,1.061],[y+.021,1.045]],
     0xc99547,GoldLeaf,n)
  }
  for(const h of [.197,.782]){
    g.lathe(0,0,[[h,1.042],[h+.011,1.053],[h+.022,1.04]],0xd2a356,Bronze,n)
  }
}
const cuff=g=>band(g,true),farCuff=g=>band(g,false)
cuff.level=d=>d<16?cuff:farCuff
export function timberColumn(g,x,z,h,r,col,rich,skin=Column){
  if(g.far){
    g.box(x,h*.5,z,r*2,h,r*2,col)
    return
  }
  if(!g.near){
    g.post(x,0,z,r,h+.016,col,Coating,10,r*.919)
    return
  }
  const H=clamp(r*1.261,.146,.329)
  // A slight taper towards the capital, with a small amount of entasis.
  const points=[[H*.97,1],[H*1.526,.996],[.419*h,.979],[.781*h,.939],[h+.014,.924]]
  const count=36
  const start=g.count
  g.lathe(x,z,points.map(([u,k])=>[u,k*r]),col,skin,count)
  for(let j=start;j<g.count;j++){
    const i=Math.floor((j-start)/(count+1))
    g.uv[3*j]*=TAU*r
    g.uv[3*j+1]=points[i][0]-H
  }
  g.stamp(rich?lotus:plain,x,0,z,0,182,r,H,r)
  if(rich){
    g.stamp(cuff,x,h-.831,z,0,82,r,.361,r)
  }
}

export const lacquerColumn=`
  }else if(id==112){
    float azimuth=dot(P.xz,vec2(.026,.014));
    vec2 grainUV=U.yx*vec2(.382,.846)+azimuth;
    vec3 dye=tile(107.,grainUV).rgb;
    vec3 wood=maps(14.,grainUV);
    vec3 pores=tile(46.,grainUV*.837).rgb;
    float rays=texture(noiseMap,grainUV.yx*vec2(.219,.00135)).g;
    float worn=1.-smoothstep(.103,.636,U.y+.19*grain+.03*rays);
    float polished=smoothstep(.316,.931,U.y)*(1.-smoothstep(1.05,1.51,U.y));
    float lamination=texture(noiseMap,U.xy*vec2(.034,.019)).g;
    float scratches=smoothstep(.68,.911,wood.y+.327*(dye.g-.437)+.096*rays);
    color*=vec3(1.04,.956,.951)*(.639+.305*dye.r+.14*grain+.136*pores.g+.049*rays);
    color*=1.-worn*(.19+.115*lamination+.132*grain);
    color=mix(color,vec3(.327,.181,.082),scratches*.743);
    roughness=.334+.073*grain+.06*(wood.b-.51)+.11*worn-.059*polished;
    reflectivity=1.216-.231*worn;
    n=mapped(n,grainUV,wood,.078*fade);
    height=dye.g+.13*wood.b;
    bump=.00138;
`
