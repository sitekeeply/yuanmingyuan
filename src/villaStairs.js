// On either side of Fangwai Guan, a turning stair with a continuously
// rising stone parapet. All distances are in the coordinate system of
// the south facade. The first step moves outwards, away from the door.
import * as S from './surfaces.js'
import {PI,cos,sin,atan2,hypot,mix,tint} from './math.js'
import {relief,stoneCourse} from './reliefs.js'
import {white,bone,shadow} from './mouldings.js'
import {vessel} from './orders.js'
import {ground as G} from './world.js'

export const midFloor=5.886
const A=4.252, B=5.61, dx=8.023,dz=1.079
const width=2.461,half=width/2,count=38,step=midFloor/count
const pair=[-1,1]
const point=(s,t,r=0)=>[s*(dx+(A+r)*sin(PI*t)),dz+(B+r)*cos(PI*t)]
function ribbon(g,s,cross,col,mat=S.Stone) {
  let start=g.count
  const N=g.near?count*2:count
  for(let j=1;j<cross.length;j++){
    const low=cross[j-1],high=cross[j]
    const norm=hypot(high[1]-low[1],high[0]-low[0])
    const d=(high[1]-low[1])/norm,v=(low[0]-high[0])/norm
    for(let i=0;i<=N;i++){
      const t=i/N,phi=PI*t,nx=s*sin(phi),nz=cos(phi)
      for(const [r,h,shade=1] of [low,high]){
        const [x,z]=point(s,t,r)
        const dh=midFloor/(PI*(A+r))
        const m=1/Math.sqrt(d*d+v*v*(1+dh*dh))
        g.v(x,midFloor*t+h,z,(d*nx-v*dh*s*nz)*m,v*m,(d*nz+v*dh*s*nx)*m,col,mat,6.612*t,h*.438,shade)
      }
      if(i) s>0 ? g.quad(start-2,start,start+1,start-1):g.quad(start-1,start+1,start,start-2)
      start+=2
    }
  }
}
function tread(g,s,i){
  const t=i/count,T=(i+1)/count,y=(i+1)*step
  const p=(r,t,h)=>{
    const [x,z]=point(s,t,r)
    return [x,h,z]
  }
  const c=tint(0xd8d0c0,.957+.063*sin(19*i+1.34))
  const H=half+.017
  const sections=g.near?[
    [t,y-step-.016],[t,y-.047],[t-.00146,y-.043],[t-.00198,y-.029],
    [t-.00185,y-.014],[t-.00138,y-.004],[t-.00092,y],[t+.00077,y],[T+.00002,y]]:
    [[t,y-step],[t,y],[T,y]]
  for(let j=1;j<sections.length;j++){
    const [ta,h]=sections[j-1],[tb,Y]=sections[j]
    const a=p(-H,ta,h),b=p(H,ta,h),d=p(-H,tb,Y),e=p(H,tb,Y)
    if(s<0)g.face(a,d,e,b,c,S.Stone,.22,1,j===1?.744:1)
    else g.face(a,b,e,d,c,S.Stone,1,.22,j===1?.744:1)
  }
}
function flight(g,s){
  const N=g.far?12:count
  for(const k of pair){
    const R=half*k
    g.patch(N,1,(u,v)=> {
      const [x,z]=point(s,u,R)
      return [x,mix(-.22,midFloor*u,v),z]
    },0xc7bca8,S.Blocks,5.84,1.62,(u,v)=>.687+.281*v,k*s<0)
    if(g.far)continue
    const sections=[
       [-.166,-.183,.741],[.127,-.179,.849],[.158,-.131,.953],[.193,-.084,1],
       [.186,-.033,.952],[.232,.032],[.238,.097],[.187,.159,.841],[.144,.191,.74],
       [.128,.248,.886],[.116,.867,.856],[.134,.892],[.175,.91],[.177,.962],
       [.206,1.012],[.22,1.038],[.219,1.098],[.202,1.13],[.181,1.151],
       [-.178,1.151],[-.208,1.135],[-.221,1.091],[-.221,1.024],[-.177,.984],
       [-.167,.924],[-.123,.881],[-.119,.219],[-.168,.167],[-.187,.104],
       [-.185,-.131],[-.166,-.183]
    ]
    const parapet=sections.map(([u,h,a])=>[R+k*u,h,a])
    ribbon(g,s,k===1?parapet:parapet.reverse(),white)
    for(const j of [0,1]){
      const H=midFloor*j,[x,z]=point(s,j,R)
      g.at(x,H,z,0,()=>{
        stoneCourse(g,[[-.182,.309,.34],[.079,.312,.344],[.131,.28,.314],[.212,.244,.321],
          [.916,.244,.321],[.929,.252,.331],[.984,.263,.341],[1.106,.329,.372],
          [1.187,.326,.371],[1.266,.298,.333]],white)
        if(j===0||k>0)vessel(g,0,1.241,0,1.131,0xddd1b9,false)
        for(const d of pair)g.at(0,.58,.339*d,d===1?0:PI,()=>{
          g.panel(0,0,0,.387,.597,0xc5bfab,S.ScrollLeaf)
          g.stamp(relief(S.ScrollLeaf),0,0,.002,0,21,.396,.594,.057,bone)
        })
      })
    }
    // Carved scrolls are cut in each stone, tangent to the rake of the flight.
    const n=k===1?19:12
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,a=PI*t,r=R+.142*k
      const [x,z]=point(s,t,r)
      const L=PI*hypot((A+r)*cos(a),(B+r)*sin(a))/n
      const bearing=atan2(s*(B+r)*sin(a),(A+r)*cos(a))+(k<0?PI:0)
      const dy=midFloor/(2*n)
      g.at(x,midFloor*t+.562,z,bearing,()=>{
        const h=.305,side=s*k
        const q=(u,y)=>[L*u*.984,y+u*dy*2*side,.002]
        g.face(q(-.5,-h),q(.5,-h),q(.5,h),q(-.5,h),0xd3cebe,S.ScrollLeaf)
        for(let m of pair){
          g.rod(q(.5*m,-h),q(.5*m,h),.016,.016,shadow,5,S.Stone)
          g.rod(q(-.5,h*m),q(.5,h*m),.019,.019,white,6,S.Stone)
        }
      })
      if(k<0)continue
      // A second register of panels below the parapet on the outer drum.
      const h=midFloor*t-.667
      if(h>.649){
        g.at(x,.271,z,bearing,()=>{
          const w=.489*L
          const q=(u,b)=>[u*w,b?h+u*dy*s:.015,-.129]
          g.face(q(-1,0),q(1,0),q(1,1),q(-1,1),0xd9cfb8,S.Stone,1,h*.341)
          for(const m of pair)g.rod(q(m,0),q(m,1),.039,.039,bone,5,S.Stone)
          if(h>1.681){
            const r=Math.min(h*.58,1.286)
            g.panel(0,h*.492,-.116,L*.801,r,0xbdb8a7,S.Swag)
            if(g.near)g.stamp(relief(S.Swag),0,h*.492,-.112,0,19,L*.805,r,.079,bone)
          }
        })
      }
    }
  }
  if(!g.far)for(let i=0;i<count;i++)tread(g,s,i)
  g.patch(N,1,(u,v)=>{
    const [x,z]=point(s,u,(2*v-1)*half)
    return [x,midFloor*u-(g.far?0:.057),z]
  },0xa4967c,S.Stone,4.971,1.676,1,g.far?s>0:s<0)
}

export function curvingStairs(w,X,Z){
  for(let s of pair){
    w.draw(X,G,Z,0,g=>flight(g,s))
    w.reserve(X+10.817*s,Z+1.129,8.117,14.455)
    for(let i=0;i<count;i++){
      const t=i/count,T=(i+1)/count
      for(let k of [0,1,-1]){
        const r=k*half,[a,b]=point(s,t,r),[c,d]=point(s,T,r)
        const yaw=atan2(b-d,c-a)
        const x=X+(a+c)*.5,z=Z+(b+d)*.5,L=hypot(c-a,d-b)
        if(!k){
          const y=G+(i+1)*step
          w.walk(x,z,L+.034,width+.02,y,yaw)
        }else w.block(x,z,L+.048,.333,G-.24,(i+1)*step+1.402,yaw)
      }
    }
    w.walk(X+s*7.467,Z+dz-B,1.258,2.421,G+midFloor)
    w.draw(X+s*7.497,G,Z+dz-B,0,g=>g.box(0,midFloor-.136,0,1.108,.247,2.507,white,S.Stone))
  }
}
