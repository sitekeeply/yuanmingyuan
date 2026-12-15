// Marble edging laid in curved courses. Profiled bed and coping meet on
// radial joints, inset by a few millimetres. All components, including the
// collision contour and the surface of the water, share one plan curve.
import {atan2,abs,TAU,PI,hypot,cos,sin,round,min,max,mix,clamp,random,tint,unit} from './math.js'
import {ground as G} from './world.js'
import {WetStone} from './surfaces.js'

export const poolY=G+.484
export function jet(w,from,to,rise,r=.047){
  w.jets.push({from,to,rise,r})
}

export function basin(w,x,z,a,b,petals=0,n=4,bend=0) {
  function location(t){
    const f=1-petals*cos(t*n)
    return [a*f*cos(t),b*f*sin(t)+bend*cos(t)**2]
  }
  const blocks=max(24,round((a+b)*PI/1.271))
  const steps=blocks*6
  const points=Array.from({length:steps},(_,i)=>{
    const [X,Z]=location(TAU*i/steps)
    return [X+x,Z+z]
  })
  w.pools.push({x,z,points})
  w.reserve(x,z,a*2.361,b*2.361)
  for(let j=0;j<steps;j+=6){
    const [x1,z1]=points[j],[x2,z2]=points[(j+6)%steps]
    w.block(.5*(x1+x2),.5*(z1+z2),hypot(x1-x2,z1-z2)+.138,.573,G-.2,1.2,atan2(z1-z2,x2-x1))
  }
  const anchor=t=>{
    const [x,z]=location(t)
    const [x0,z0]=location(t-.001),[x1,z1]=location(t+.001)
    const [nx,,nz]=unit(z1-z0,0,x0-x1)
    return {x,z,nx,nz}
  }
  w.draw(x,G,z,0,g=>{
    const r=random(round(x*7653+z*823))
    const course=(list,shift,color)=>{
      const count=g.near?6:g.far?1:3
      for(let j=0;j<blocks;j++){
        const base=(j+shift)*TAU/blocks
        const gaps=g.near?[0,.009,.024,1/6,2/6,3/6,4/6,5/6,.976,.991,1]:
          Array.from({length:count+1},(_,i)=>i/count)
        const edge=gaps.map(f=>anchor(base+TAU*f/blocks))
        const pigment=tint(color,.947+r()*.087)
        const variation=g.near?r()*.005:0
        for(let row=1;row<list.length;row++){
          const [y0,d0,ao0]=list[row-1],[y1,d1,ao1]=list[row]
          const [h,v]=[(y1-y0),(d0-d1)]
          const norm=hypot(h,v)||1
          const start=g.count,L=edge.length
          for(let i=0;i<L;i++){
            const {x,z,nx,nz}=edge[i]
            const groove=!g.near?0:i===0||i===L-1?1:i===1||i===L-2?.261:0
            for(const [y,d,k] of [[y0,d0,ao0],[y1,d1,ao1]]){
              const side=d-.013*groove*Math.sign(d)
              const Y=y+variation-.011*groove
              g.v(x+nx*side,Y,z+nz*side,nx*h/norm,v/norm,nz*h/norm,
                pigment,WetStone,gaps[i],y,k*(1.-groove*.471))
            }
            if(i){
              let o=start+i*2
              g.quad(o-2,o-1,o+1,o)
            }
          }
        }
      }
    }
    course(g.near?[
      [-.14,.283,.458],[.048,.283,.721],[.069,.269,.872],[.093,.251,.714],
      [.129,.251,.832],[.18,.203,.951],[.222,.202,.914],
      [.234,.177,.923],[.411,.178,.894],[.438,.201,.859],[.474,.203,.737],
      [.516,.249,.781],[.541,.249,.56],[.541,-.184,.741],[.196,-.184,.501]
    ]:[[-.16,.233,.642],[.55,.233,1],[.55,-.203,.656]],.5,0xc6bda9)
    course(g.near?[
      [.533,.186,.571],[.549,.258,.711],[.583,.294,.894],[.634,.294,.984],
      [.646,.281,.933],[.653,.291,.842],[.686,.289,.961],[.71,.276,.934],
      [.724,.254,.966],[.728,-.213,.964],[.718,-.254,.961],[.689,-.275,.921],
      [.598,-.276,.869],[.544,-.244,.777],[.526,-.18,.573]
    ]:[[.533,.279,.654],[.724,.279,1],[.724,-.239,.936],[.51,-.239,.673]],0,0xe7dfcc)
  })
}
