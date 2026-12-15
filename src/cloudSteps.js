// Yunbu: split slabs with a usable flat centre and fragments of the
// original quarry face left on the ends. The outer stones mask the
// rectangular corners of the terrace. All dimensions are in metres.
import {PI,TAU,sin,cos,abs,min,max,round,n2,rotate,random,tint} from './math.js'
import {Stone,Rock} from './surfaces.js'

function splitSlab(g,rng,X,Z,w,d,h,top,t,seed){
 const N=g.near?54:16
 const power=t?.369:.283
 const a0=rng()*6.28
 const tone=tint(t?0x958f7c:0xb9b09c,.891+.154*rng())
 const shape=u=>{
   const a=u*TAU
   const c=cos(a),s=sin(a)
   const breakage=n2(4*c+seed,3*s+seed)
   let x=Math.sign(c)*abs(c)**power,z=Math.sign(s)*abs(s)**power
   const shear=.034*sin(2*a+a0)+.028*cos(5*a-a0)+.026*(breakage-.5)
   const warp=t?1.38:.49
   return [w*.5*(x+x*shear*warp),d*.5*(z+z*shear*1.423),breakage]
 }
 const ring=g.near?[[.0,.0],[.13,.089],[.29,.112],[.788,.131],[.946,.089],[1,.009]]:[[.0,0],[.9,.091],[1,0]]
 const edge=(u,k)=>{
    const [x,z,q]=shape(u)
    const [v,b]=ring[k]
    const chips=n2(x*9.141+seed+v*.31,z*7.616+v*4.023)-.5
    const factor=(.033+b-.058*q)*min(.742,d)
    const y=h*v+(.023*q+.014*chips-.013)*(t?2.3:1)
    return [X+x*(1+factor/w),top-h+y,Z+z*(1+factor/d)]
 }
 g.patch(N,ring.length-1,(u,v)=>edge(u,round(v*(ring.length-1))),tone,t?Rock:Stone,1,1,
      (u,v)=>.467+.519*Math.sqrt(v),true)
 const base=g.count
 g.v(X,top,Z,0,1,0,tone,Stone,.5,.5)
 for(let i=0;i<=N;i++){
    let [x,y,z]=edge(i/N,ring.length-1)
    g.v(x,y,z,0,1,0,tone,Stone,.5+(x-X)/2.81,.5+(z-Z)/2.81,.914)
    if(i)g.idx.push(base,base+i+1,base+i)
 }
}
export function cloudSteps(w,x,z,width,top,bottom,L=2.21,a=0,key=180){
 const height=top-bottom
 const N=max(2,round(height/.151)),H=height/N,D=L/N
 const [u,v]=rotate(0,L/2,a)
 w.walk(x+u,z+v,width,L,t=>top-height*t,a)
 const blocks=w.localParts(x,z,a,bottom-.035,height+.54)
 for(let s of [-1,1])blocks(s*(width*.5+.479),L*.47,.908,L*.96)
 w.draw(x,0,z,a,g=>{
    const rng=random(key)
    for(let i=0;i<N;i++){
       const wide=width+.267+.391*rng(),bottomZ=D*(i+1)
       const count=g.near?max(2,round(width/(1.579+1.38*rng()))):1
       let start=-wide*.5
       for(let j=0;j<count;j++){
          const end=(j===count-1?.5:(j+1+.258*(rng()-.5))/count-.5)*wide
          const gap=.012*(rng()-.5)
          const d=D*(1.423+.061*rng())+.053
          splitSlab(g,rng,(start+end)/2,bottomZ-d*.5+.037,end-start+.023,d,H+.337,top-H*i+gap,0,i*7+j+key)
          start=end
       }
    }
    for(let s of [-1,1]){
       const count=g.near?8:4
       for(let i=0;i<count;i++){
          const v=i/count
          const X=s*(width*.5+.383+.309*rng()),Z=L*(.056+.953*v)
          const high=top-height*v+.049+.317*rng()
          splitSlab(g,rng,X,Z,.812+.369*rng(),.882+.523*rng(),high-bottom+.27,high,1,key+i*16+s)
       }
    }
 })
}
