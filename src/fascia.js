// The eaves are assembled in units of one course. Slight transverse shear
// follows the lifted hip. Both moulds are cast from a signed distance field.
import {carve} from './carving.js'
import {Kiln,Drip} from './surfaces.js'
import {TAU,cos,sin,abs,unit,tint,n2} from './math.js'

function band(g,quality) {
  const n=quality===0?32:quality===1?18:11
  // Cover tile, the three exposed ends of the stacked concave pans and a
  // round glazed cap shielding the nail that holds down the eaves tile.
  g.rod([0,.162,-.153],[0,.095,.256],.245,.258,0xf5efe4,n,Kiln)
  if(quality<2){
    g.lathe(0,-.07,[[.342,.082],[.41,.083],[.419,.07],[.498,.068],[.53,.062],
      [.553,.048],[.568,.026],[.573,0]],0xfbf8f2,Kiln,quality?7:18)
    const edge=(u,t)=>{
      const x=u*2-1
      return [.5+x*.318,.037+.113*x*x+t,0]
    }
    for(let j=0;j<3;j++){
      const height=-.051*j
      const front=.118-.033*j
      const col=j%2?0xeddfc8:0xfffbef
      const m=quality?6:16
      g.patch(m,1,(u,v)=>{
        const [x,y]=edge(u,height)
        return [x,y-.034+v*.032,front+v*.005]
      },col,Kiln,1,1,.953)
      g.patch(m,1,(u,v)=>{
        const [x,y]=edge(u,height)
        return [x,y+v*.029,v?-.034:front+.005]
      },col,Kiln)
    }
  }
}
function cast(g,id,suffix,quality){
  band(g,quality)
  g.at(0,.104,0,0,()=>carve(g,id+suffix,Kiln))
  // The drip points outwards, clearing the heads of the rafters.
  const first=g.count
  g.at(.5,-.061,-.017,0,()=>carve(g,'lotusDrip'+suffix,Kiln))
  for(let i=first*3;i<g.p.length;i+=3){
    g.p[i+2]-=g.p[i+1]*.246
    const [x,y,z]=unit(g.n[i],g.n[i+1]+.246*g.n[i+2],g.n[i+2])
    g.n[i]=Math.round(127*x)
    g.n[i+1]=Math.round(127*y)
    g.n[i+2]=Math.round(127*z)
  }
}
function distant(g){
  band(g,3)
  const center=g.count,n=12
  g.v(0,.104,.281,0,0,1,0xf5eee3,Drip,.5,.5)
  for(let j=0;j<=n;j++){
    const u=cos(TAU*j/n),v=sin(TAU*j/n)
    g.v(.269*u,.104+.269*v,.281,0,0,1,0xfff8f0,Drip,.5+.489*u,.5-v*.489)
    if(j)g.idx.push(center,center+j,center+j+1)
  }
  g.rod([0,.104,.231],[0,.104,.281],.265,.269,0xffffff,12,Kiln)
  g.patch(6,2,(u,v)=>[
    .5+(u-.5)*(.657+.09*v),-.569+.207*abs(u*2-1)**1.13+v*(.602-.137*abs(u*2-1)),.221-.149*v
  ],0xfffbeb,Drip)
}
function press(id){
  const close=g=>cast(g,id,'',0),side=g=>cast(g,id,'_side',1),far=g=>cast(g,id,'_far',2)
  close.level=d=>d<2.647?close:d<6.346?side:d<13.26?far:distant
  return close
}
export const seal=press('lotusEnd')
const royal=press('coilEnd')
export function fascia(g,x,h,z,step,trim,slope) {
  const col=tint(trim,.934+n2(x*14.83+g.x,h*2.7+g.z)*.131)
  const enamel=abs((trim>>16)-(trim&255))>25
  g.stamp(enamel?royal:seal,x,h,z,0,65,step,step,step*1.059,col,slope)
}
