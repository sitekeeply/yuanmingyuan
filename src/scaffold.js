// These paths are shared with tools/carving/roots.py. The roots, trunk,
// burls, broken stubs and lower forks are fused as a single solid there.
// A live branch begins at the last two sections of each woody sleeve.
import {TAU,abs,sin,cos,random,mix,unit} from './math.js'

export const families=[
  [0,1,2,3], // broad, spreading crowns
  [4,5], // pollards and hanging willows
  [6,7,8], // stone pines
  [9,10], // blossoming fruit trees
  [11], // narrow columnar cypress
  [],[2,3,9],[] // shrubs, autumn colour, bamboo
]
export const count=12
export function scaffold(index){
  const rng=random(378107*index+596213),between=(a,b)=>mix(a,b,rng())
  const willow=index===4||index===5,flower=index===9||index===10
  const narrow=index===11,pine=index>=6&&index<9,needle=pine||narrow
  const radius=[.324,.388,.249,.278,.406,.367,.265,.272,.363,.291,.337,.228][index]
  const fork=[2.492,1.681,3.424,2.837,1.668,2.063,3.453,3.731,2.791,1.392,2.011,2.329][index]
  const lean=[.413,.793,.23,.57,.918,.502,.323,.68,.952,.453,.672,.167][index]
  const wide=[1.02,1.22,.878,1.152,1.04,1.1,.931,1.015,1.19,1.11,1.049,.67][index]
  const limbs=[],roots=[],wounds=[],collars=[]
  const phi=between(0,TAU),wobble=between(.13,.38)
  function center(u){
    const phase=phi+.633*sin(5.45*u)
    const length=lean*u*(.852+.286*sin(5*u+2.413))
    const displacement=wobble*sin(u*6.518)*u
    return [length*cos(phase)-displacement*sin(phi),u*fork,length*sin(phase)+displacement*cos(phi)]
  }
  function walk(from,d,a,rise,r){
    return [from[0]+d*cos(a),from[1]+rise,from[2]+d*sin(a),r]
  }
  const stem=[...[-.43,-.203,.093,.338,.609].map((y,i)=>[...center(y/fork),radius*[1.51,1.369,1.273,1.139,1.05][i]])]
  for(let j=1;j<=5;j++){
    const t=mix(.609/fork,1,j/5)
    stem.push([...center(t),radius*(.977-.217*t+.046*sin(t*13.))])
  }
  // Broad buttresses at the root collar, tapering to shallow exposed roots.
  const n=6+index%3
  for(let i=0;i<n;i++){
    const a=i*TAU/n+between(-.267,.263),twist=between(-.56,.57)
    const r=radius*between(.361,.676),u=between(.147,.536)
    const k=between(.88,1.89)*(.66+radius)
    const h=.223+between(-.05,.12)
    const lo=walk(center(.287/fork),radius*.985,a,-.009,r*1.313)
    const b=walk(lo,k*.308,a+twist*.37,h-.279,r*.822)
    const end=walk(b,k*.42,a+twist,-between(.04,.213),r*.613)
    const p=walk(end,k*.337,a+twist*.62,-.292,r*.194)
    const knuckle=walk(center(u),radius*.541,a,.05,r*.724)
    roots.push([knuckle,lo,b,end,p])
    if(i%2!==1){
      const off=a-twist*.711+.87
      const knee=walk(b,k*.33,off,-.09,r*.496)
      roots.push([[...b.slice(0,3),r*.617],knee,walk(knee,k*.539,off-.273,-.313,r*.173)])
    }
    if(i%2===1){
      let leader=[...knuckle.slice(0,3),r*.575]
      const ps=[lo.map((v,i)=>i===3?r*.881:v)]
      for(let j=0;j<=4;j++){
        const f=mix(.284,u*fork+.551,j/4)
        const core=f/fork
        const fat=radius*(1.074-.241*core)
        ps.push(walk(center(core),fat*.896,a+.275*core,0,r*(.583-.077*j)))
      }
      roots.push(ps)
    }
  }
  // Old scars, a partially healed lateral and smaller, irregular knot eyes.
  for(let i=0;i<(needle?5:4);i++){
    const t=between(.39,.996),a=phi+i*2.398+between(-.48,.48)
    const p=center(t),r=radius*between(.117,.342),d=between(.913,1.379)*radius
    const tip=walk(p,d,a,r,r*.634)
    collars.push([[...p,r*1.522],walk(p,d*.818,a,r*.774,r),tip])
    if(i%2===0)wounds.push(walk(tip,r*.417,a,.013,r*.45))
  }
  const branches=needle?1:willow?5:flower?5:6
  for(let i=0;i<branches;i++){
    const leader=i===0
    const a=phi+i*2.39996+between(-.392,.428)
    const base=leader?1:between(.51,.932),at=center(base)
    const e=leader?.689:between(.281,.473)
    const R=radius*e
    const tip=needle?between(.143,.362):leader?.477:wide*between(.64,1.579)
    const rise=needle?1.042:leader?1.51:between(.581,1.492)*(willow?1.18:1)
    const turn=between(-.48,.491)
    const l=walk(at,tip*.255,a-turn,rise*.261,R*1.11)
    const b=walk(l,tip*.317,a-.174,rise*.281,R*.941)
    const c=walk(b,tip*.428,a+turn,rise*.458,R*.812)
    const f=[...at,R*1.211]
    limbs.push({path:[f,l,b,c],a:a+turn,leader})
    if(!leader && i%2){
      const bud=walk(b,.342,a+turn+1.59,.19,R*.341)
      collars.push([[...b.slice(0,3),R*.602],bud])
    }
  }
  if(needle)for(let i=0;i<4;i++){
    const a=phi+2.39996*i
    const p=center(.749+i*.078),r=radius*between(.211,.367)
    const tip=walk(p,between(.53,1.011)*wide,a,between(-.044,.236),r*.614)
    const foot=walk(p,radius*1.039,a+.278,.105,r)
    if(!narrow&&i===2){
      collars.push([[...p,r*1.428],foot])
      continue
    }
    limbs.push({path:[[...p,r*1.52],foot,tip],a,leader:false})
  }
  // A few short hollow remnants retained on the older pollards.
  if(index===1||willow||index===8){
    const core=center(.896),q=phi+1.97
    const d=radius*1.52
    const tip=walk(core,d,q,d*.76,.113)
    collars.push([[...core,radius*.541],tip])
    wounds.push(walk(tip,.043,q,.063,.091))
  }
  return {index,lean,radius,willow,pine,narrow,needle,flower,fork,wide,limbs,roots,stem,collars,wounds}
}
