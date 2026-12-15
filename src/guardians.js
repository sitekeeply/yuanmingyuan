import {carve} from './carving.js'
import {PI,abs,min,max,cos,sin,tint} from './math.js'
import * as S from './surfaces.js'
import {relief,stoneCourse} from './reliefs.js'

const pale=0xd5d1c8
const colour=0xcac6bb
function statue(id,material=S.GiltBrass){
  const close=g=>carve(g,id,material),side=g=>carve(g,id+'_side',material)
  const far=g=>carve(g,id+'_far',material)
  close.level=d=>d<12?close:d<71?side:far
  return close
}
const lion=statue('lion'),cub=statue('cub'),ball=statue('brocadeball')
function podium(g) {
  const start=g.count,begin=g.attachments.length
  stoneCourse(g,[
    [-.06,.908,1.204],[.12,.908,1.204],[.161,.872,1.168],[.183,.793,1.089],
    [.213,.793,1.089],[.235,.853,1.149],[.276,.853,1.149],[.297,.811,1.107],
    [.318,.801,1.098],[.342,.786,1.081],[.396,.741,1.039],[.423,.73,1.026],
    [.453,.762,1.058],[.49,.762,1.058],[.523,.719,1.015],
    [.868,.719,1.015],[.894,.763,1.059],[.932,.763,1.059],[.946,.732,1.028],
    [.972,.739,1.035],[1.034,.788,1.083],[1.071,.822,1.117],
    [1.081,.857,1.153],[1.138,.857,1.153],[1.152,.828,1.124],[1.176,.842,1.138],
    [1.204,.894,1.19],[1.307,.894,1.19],[1.329,.871,1.167]
  ],colour,S.Stone)
  const C=tint(colour,.961)
  for(const side of [-1,1])for(const along of [0,1]){
    const w=along?1.015:.719,d=along?.719:1.015
    const edge=along?.91:1.211
    g.at(0,0,0,(side===1?0:PI)+along*PI/2,()=>{
      const n=along?5:4
      for(let j=0;j<n;j++){
        const x=w*(1.862*(j+.5)/n-.931)
        const width=w*1.809/n
        const id=j===0||j===n-1?S.PeonyStone:S.Relief
        g.panel(x,.697,d+.003,width,.272,pale,id)
        if(g.near)g.stamp(relief(id,.571),x,.697,d+.0035,0,14,width,.272,.027,colour)
      }
      if(!g.near)return
      for(let s of [-1,1]){
        g.box(s*(w-.056),.695,d+.009,.087,.343,.053,colour,S.Stone)
        g.box(0,.698+s*.149,d+.007,w*1.968,.026,.034,pale,S.Stone)
      }
      for(let row of [0,1]){
        const k=along?16:12
        for(let i=0;i<k;i++){
          const x=(w+.063)*(2*(i+.5)/k-1)
          g.orb(x,row?.999:.359,d+.044,.073,.068,.042,colour,S.Marble,7,4,.919)
        }
      }
      // Triangular embroidered cloth rendered as a weathered carved apron.
      const width=along?.719:.567
      g.patch(12,6,(u,v)=>{
        const t=(u-.5)*2
        return [t*width,1.326-.544*v*(1-abs(t)),edge+.011*cos(t*23)+.036*sin(v*PI)]
      },pale,S.Relief,1.376,.841,.941,true)
      for(let s of [-1,1]){
        g.rod([s*width,1.326,edge],[0,.78,edge],.018,.031,colour,10,S.Stone)
        g.rod([s*width*.81,1.323,edge+.017],[0,.871,edge+.019],.014,.017,pale,8,S.Stone)
      }
    })
  }
  stoneCourse(g,[[1.321,.841,1.121],[1.342,.848,1.13],[1.391,.827,1.107],[1.403,.803,1.087]],pale)
  // The record gives an approximately 80 cm stone pedestal. Carry the
  // shallow panels with their stone courses when scaling the carving.
  for(let i=3*start+1;i<g.p.length;i+=3)g.p[i]=g.y+(g.p[i]-g.y)*.571
  for(let i=begin;i<g.attachments.length;i++){
    const item=g.attachments[i]
    item.y=g.y+(item.y-g.y)*.571
    item.h*=.571
  }
}
export function guardians(w,y) {
  for(const side of [-1,1]){
    const x=600+side*9.796,z=1197
    const rotation=-side*.064
    const sign=side===1?1:-1
    w.localParts(x,z,rotation,y,3.249)(0,0,1.794,2.368)
    w.draw(x,y,z,rotation,g=>{
      if(g.far)g.box(0,.401,0,1.795,.804,2.372,colour,S.Stone)
      else podium(g)
      const accessory=sign===1?ball:cub
      // Overall bronze body, 1.76 x 2.43 x 2.27 m. East lion guards
      // the ball with its right paw and west lion has a cub on the left.
      if(g.near){
        g.stamp(lion,0,.804,0,0,348,sign*1.21,1.024,1.069)
        g.stamp(accessory,-sign*.549,.801,.833,-sign*.219,348,1.157,1.013,1.109)
      }else{
        g.at(0,.804,0,0,()=>carve(g,'lion_far',S.GiltBrass,0xffffff,sign*1.21,1.024,1.069))
        g.at(-sign*.549,.801,.833,-sign*.219,()=>carve(g,sign===1?'brocadeball_far':'cub_far',S.GiltBrass,0xffffff,1.157,1.013,1.109))
      }
    })
  }
}
