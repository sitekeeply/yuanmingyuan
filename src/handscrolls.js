// The body of each mounting is gently waved and weighted by a wooden
// roller. Measurements include the knobs. Met Open Access objects
// 49150, 40021 and 36071. The choice of hang is an interpretation.
import {project,shadowed} from './contact.js'
import {TAU,sin,cos} from './math.js'
import * as S from './surfaces.js'
const silk=0xdbcca8,rosewood=0x502215,brass=0xb68542
const scrolls=[[.616,2.629,.699],[.53,2.267,.613],[.622,2.578,.672]]
const pair=[-1,1]
export const openBook=shadowed('study',silkScroll,.159,[[5],[6]],true)
function hanging(g,id){
 const [W,H,length]=scrolls[id]
 const off=id*.741
 const drape=(u,v)=>{
   const ripple=(.0028*sin(36.23*u+v*.55+off)+.0021*cos(v*51.8-.91*u))*sin(v*3.14)
   const curl=.014*Math.exp(-v*51)+.007*(u-.5)**2
   return [W*(u-.5),v*H,.038+curl+ripple+.011*v-.009*sin(v*3.14)]
 }
 g.patch(g.near?32:3,g.near?43:6,drape,0xfffcf7,S.Hanging+id)
 const core=id===1?0xe1c58b:rosewood
 g.rod([-W/2,.003,.039],[W/2,.003,.039],.023,.023,silk,32,S.Cloth)
 g.rod([-W*.5,H,.047],[W*.5,H,.047],.008,.008,rosewood,12,S.Wood)
 for(const s of pair){
  const x=s*W/2
  const anchor=.291*W*s
  const tip=s*length/2
  g.rod([x,0,.039],[tip,0,.039],.021,.02,core,26,S.Zitan)
  g.rod([tip,0,.039],[tip+.003*s,0,.039],.02,.002,core,28,S.Zitan)
  g.rod([x+.004*s,0,.039],[x+.009*s,0,.039],.022,.022,brass,19,S.Bronze)
  g.pipe([[anchor,H,.045],[anchor*.836,H+.021,.036],[anchor*.337,H+.084,.024],[0,H+.137,.021]],.0024,0x644328,6,S.Wood)
  if(!g.near)continue
  g.patch(21,6,(u,v)=>{
    const a=TAU*u,k=TAU*v
    return [anchor+.002*sin(k),H+.009+(.01+.002*cos(k))*cos(a),.044+(.01+.002*cos(k))*sin(a)]
  },brass,S.Bronze)
 }
 g.rod([0,H+.137,0],[0,H+.137,.028],.004,.005,brass,10,S.Bronze)
 g.orb(0,H+.137,.029,.008,.008,.005,brass,S.Bronze,10,6)
}
const fine=scrolls.map((_,i)=>g=>hanging(g,i))
export function painting(g,id,x,y,z,rotation=0){
 if(g.far)return
 if(g.near)g.stamp(fine[id],x,y,z,rotation,144,1)
 else g.at(x,y,z,rotation,()=>hanging(g,id))
}

function silkScroll(g,index=1){
 const height=index?.253:.311,length=height*(index?2.19:2.162)
 const W=length/2+.075,L=height/2+.028
 g.box(0,.002,0,1.363,.642*.009,.736,0x32403a,S.Cloth)
 project(g,6,g.count-8,g.count-4)
 g.box(0,.009,0,2*W,.004,2*L,silk,S.Plain)
 g.face([-.5*length,.012,.5*height],[.5*length,.012,.5*height],
    [.5*length,.012,-.5*height],[-.5*length,.012,-.5*height],0xfffdf5,S.Handscroll+2*index)
 for(let s of pair){
  const x=W*s,R=s>0?.032:.041
  g.rod([x,R+.007,-L],[x,R+.007,L],R,R,silk,29,S.Cloth)
  for(let t of pair){
   const z=t*L
   g.orb(x,R+.007,z,R,.998*R,.002,0xebd9b8,S.Plain,28,11)
   g.rod([x,R+.007,z],[x,R+.007,z+t*.046],.014,.013,rosewood,19,S.Zitan)
   g.rod([x,R+.007,z+t*.029],[x,R+.007,z+t*.036],.016,.015,brass,19,S.Bronze)
   const spiral=[]
   for(let j=0;j<=93;j++){
    const a=j*.44,r=.016+(.987*R-.016)*j/93
    spiral.push([x+r*cos(a),R+.007+r*sin(a),z+.002*t])
   }
   g.pipe(spiral,.00047,0xb19166,3,S.Plain)
  }
 }
}
