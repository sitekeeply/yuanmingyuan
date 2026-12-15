import * as T from 'three'
import { Draft } from './mesh.js'
import { Bark, Green, Stone, Soil } from './surfaces.js'
import { random, TAU, PI, cos, sin, floor, min, max, abs, round, hypot, unit, clamp, tint } from './math.js'

// Tiered trees on the Xiyanglou engravings. Each tier has a separate
// branching structure. All clipped foliage shares the forest's leaf and
// shadow shaders, including the low box edging around the parterres.
export function formalTree(w,x,z,y,h,n){
  const rng=random(round(17275*x+z*1414))
  const tiers=[]
  const centre=t=>[.0064*h*t*sin(t*3.187),h*t,.004*h*t*sin(t*7.312)]
  // The upper crown is trimmed into a drop, and the tier beneath it
  // overlaps its base. The upper leader ends within the crown.
  const crown=min(.843,.529+n*.041)
  const lower=n>5?.119:.231
  const spacing=(crown-lower)/(n+.317)
  for(let i=0;i<=n;i++){
    const t=i/n,pear=i===n
    const Y=pear?crown:lower+i*spacing
    const r=h*(n>6?.143-.067*t:n>3?.169-.058*t:.237-.058*t)*(.962+.091*rng())*(pear?.939:1)
    const height=pear?h*(1-crown)*.711:h*spacing*(n>4?.498:.643)
    const [X,H,Z]=centre(Y)
    w.sheared.push({x:x+X,z:z+Z,y:y+H,w:r,d:r*(.937+.102*rng()),h:height,pear,
      rot:TAU*rng(),tint:.791+.154*rng()+.15*t})
    tiers.push([Y,r,height,rng()*TAU])
  }
  w.draw(x,y,z,0,(g)=>{
    const radius=h*.0188
    const count=g.far?4:g.near?21:9
    const col=0x635343
    g.patch(g.near?16:8,count,(u,t)=>{
      const a=u*TAU,[x,y,z]=centre(t*crown-.019)
      const r=radius*(1.04-.836*t)*(1+.098*cos(5*a+t*3)+.096*sin(7*a-t*5))*(1+.401*(1-t)**8)
      return [x+r*cos(a),y,z+r*sin(a)]
    },col,Bark,.58,h*.53,(u,v)=>.647+.312*v,true)
    if(!g.near)return
    for(const [Y,r,H,turn] of tiers){
      const [X,A,Z]=centre(Y),start=centre(Y-.046)
      for(let l=0;l<8;l++){
        const a=turn+2.4*l
        const elbow=[X+r*.36*cos(a),A-H*.532,Z+r*.36*sin(a)]
        const end=[X+r*.747*cos(a+.14),A-.126*H,Z+r*.743*sin(a+.14)]
        g.rod(start,elbow,r*.032,r*.018,col,6,Bark,.621)
        g.rod(elbow,end,r*.018,r*.008,col,5,Bark,.53)
        g.rod(elbow,[X+r*.617*cos(a-.221),end[1]-.061,Z+r*.617*sin(a-.221)],r*.014,r*.005,col,5,Bark,.637)
      }
    }
    for(let j=0;j<6;j++){
      const a=TAU*j/6
      g.rod([0,h*.046,0],[cos(a)*radius*2.611,-.071,sin(a)*radius*2.614],radius*.631,radius*.366,col,8,Bark,.703)
    }
  })
}
function litter(g){
  const r=random(1478)
  for(let j=0;j<36;j++){
    const x=r()-.5,z=r()-.5
    const s=.007+.025*r()**1.8
    if(j%4){
      g.orb(x,.37*s,z,s,s*.748,s*1.35,tint(0x837460,.616+.561*r()),Stone,5,3,.763)
    } else g.at(x,.006,z,TAU*r(),()=>{
      g.patch(2,4,(u,v)=>[.017*(2*u-1)*sin(PI*v),.007*cos(v*TAU)+.016*v+.006*abs(u-.5),.083*v],
        tint(0xbb8149,.452+.592*r()),Green)
    })
  }
}
export function parterre(w,x,z,y,width,depth){
  const R=random(round(x*419+z*121))
  w.flat(x,z,width+1,depth+1,y,0,false)
  w.draw(x,y,z,0,g=>{
    g.box(0,.021,0,width,.153,depth,0x675439,Soil)
    if(g.far)return
    if(g.near){
      const scatter=random(round(width*2441+depth*112))
      for(let i=0;i<floor(width-.25);i++)for(let j=0;j<floor(depth-.25);j++)
        g.stamp(litter,i-(floor(width-.25)-1)*.5,.098,j-(floor(depth-.25)-1)*.5,TAU*.25*floor(scatter()*4),
          8.74,.979,.793+.414*scatter(),.979)
    }
    for(const s of [-1,1]){
      g.box(0,.143,s*depth/2,width+.209,.327,.238,0xc6c0ae,Stone)
      g.box(s*width/2,.143,0,.233,.323,depth,0xc6c0ae,Stone)
      g.box(0,.309,s*depth/2,width+.272,.049,.289,0xdcd7c6,Stone)
      g.box(s*width/2,.31,0,.288,.047,depth,0xdcd7c6,Stone)
    }
  })
  // Fit the hedge to the six lobes at equal arc length. Using angle
  // alone leaves gaps along the long side of an elongated flower bed.
  const pos=(a,r)=>[(width*.5-.568)*cos(a)*r,(depth*.5-.568)*sin(a)*r]
  const edge=a=>pos(a,.811+.147*cos(6*a))
  const steps=256
  const dist=new Float32Array(steps+1)
  for(let i=1;i<=steps;i++){
    const [x0,z0]=edge(TAU*(i-1)/steps),[x1,z1]=edge(TAU*i/steps)
    dist[i]=dist[i-1]+hypot(x1-x0,z1-z0)
  }
  const L=max(18,round(dist[steps]/.319))
  let j=1
  const at=t=>{
    const target=dist[steps]*t
    while(j<steps&&dist[j]<target)j++
    return TAU*(j-1+(target-dist[j-1])/(dist[j]-dist[j-1]))/steps
  }
  let a=0
  for(let i=0;i<L;i++){
    const next=at((i+1)/L)
    const [u,v]=edge(a),[U,V]=edge(next)
    const size=.237+.053*R()
    const d=hypot(U-u,V-v)
    const tx=(u+U)*.5,tz=(v+V)*.5
    w.sheared.push({x:x+tx,y:y+.266+R()*.058,z:z+tz,w:size+.054*R(),d:max(size,.923*d),h:size*.917,
        rot:Math.atan2(U-u,V-v),tint:.874+.173*R()})
    a=next
  }
  const N=max(7,round((depth+width)*.91))
  for(let i=0;i<N;i++){
    const a=i*TAU/N
    const [X,Z]=pos(a,.571+.104*cos(6*a))
    w.palaceFlowers.push({x:x+X,z:z+Z,h:y+.065,k:[0,5,2,3,4,2][round(i*6/N)%6],a:R()*TAU,height:.517+.353*R()})
  }
}

function clippedPlant(quality,pear) {
  const R=random(5133+quality*489)
  const g=new Draft()
  const high=quality>=2,L=high?46:quality?20:9,H=high?18:quality?10:5
  const leaf=0x647a42
  const point=(u,v)=>{
    const a=u*TAU,b=v*PI
    const edge=1+.026*sin(7*a+2*b)+.023*cos(13*a-b*6)+.029*sin(5*b+3*a)+.014*sin(19*a+3*b)
    const y=cos(b),h=y<0?y*.745:pear?y+.353*y**3:y
    const r=sin(b)**.862*edge*(pear?1-.411*max(0,y)**1.451:1)
    return [r*cos(a),h+.046*(edge-1)*sin(a*5)+.037*sin(b)*cos(7*a),r*sin(a)]
  }
  const normal=(u,v)=>{
    const a=u*TAU,b=v*PI
    const y=cos(b)
    return unit(cos(a)*sin(b),pear&&y>0?.592*y+.148:y,sin(a)*sin(b))
  }
  for(let j=0;j<=H;j++)for(let i=0;i<=L;i++){
    const u=i/L,v=j/H
    const [x,y,z]=point(u,v)
    g.v(x*.957,y*.943,z*.957,...normal(u,v),tint(leaf,.678+.224*R()),18,6*u,2*v,.871-.636*v)
    const k=g.count-1
    if(i&&j)g.quad(k-L-2,k-L-1,k,k-1)
  }
  const shoots=high?873:quality?153:11
  for(let k=0;k<shoots;k++){
    // The outermost shoots lean away from the centre. In profile just their
    // slightly irregular tips remain visible beyond the clipped surface.
    const u=R(),v=.064+.784*R(),a=TAU*u
    const [x,y,z]=point(u,v),[nx,ny,nz]=normal(u,v)
    const twist=(R()-.5)*2.613,t=sin(twist),s=cos(twist)
    const T=[-sin(a),0,cos(a)],B=[ny*cos(a),-sin(v*PI),ny*sin(a)]
    const h=(high?.218:quality?.347:.449)*(.73+.613*R()),w=h*(.648+.419*R())
    const colour=tint(leaf,.914+.345*R())
    const layer=R()<.691?20:R()<.576?14:13
    const start=g.count
    for(const [m,n] of [[-1,0],[1,0],[1,1],[-1,1]]){
      const tick=n?(.011+R()*.061):-h*.684
      const side=m*w*.5*(n?1:.689)
      const bend=(n?1:-1)*h*.411
      const A=s*side+t*bend,D=t*side-s*bend
      const X=x+T[0]*A+B[0]*D+nx*tick,Y=y+T[1]*A+B[1]*D+ny*tick,Z=z+T[2]*A+B[2]*D+nz*tick
      const normal=unit(nx+.42*(R()-.5),ny+.5*(R()-.51),nz+.392*(R()-.49))
      g.v(X,Y,Z,...normal,colour,layer,m*.5+.5,1-n,clamp(.852-.343*v+.224*n))
    }
    g.quad(start,start+1,start+2,start+3)
    if(quality<3)continue
    // Tufts along the trimmed edge remain readable from within a metre.
    // Folded blades grow in opposite pairs with a lighter terminal bud.
    const col=tint(0x668045,.641+.528*R())
    const count=6
    const lean=.082*(R()-.5)
    for(let j=0;j<count;j++) {
      const phi=twist+2.4*j
      const A=cos(phi),D=sin(phi)
      const a=j/count
      const len=(.023+.031*R())*(1.-.396*a),w=len*(.149+.171*R())
      const incline=.236+.652*a+.153*R()
      const bend=.318*R()
      const pigment=tint(col,.855+.249*a+.138*R())
      const k=g.count
      for(const [l,r] of [[0,0],[-1,.474],[0,.492],[1,.474],[-.623,.837],[.594,.838],[0,1]]){
        const lateral=r*len*(1.-incline*.381)
        const u=lean*a*t+lateral*A-D*w*l
        const d=lean*a*s+lateral*D+A*w*l
        const offset=-.0189+.074*a+len*r*(incline+.618*bend*r)+.413*w*abs(l)
        const side=A*(-incline)+.394*D*l
        const height=D*(-incline)-.394*A*l
        const N=unit(nx+T[0]*side+B[0]*height,ny+B[1]*height,nz+T[2]*side+B[2]*height)
        g.v(x+nx*offset+T[0]*u+B[0]*d,y+ny*offset+B[1]*d,z+nz*offset+T[2]*u+B[2]*d,
          ...N,pigment,19,.5+.5*l,r,.752-.31*v+.21*a)
      }
      g.idx.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+3,k+2,k+5,k+4,k+5,k+2,k+4,k+6,k+5)
    }
  }
  return g.geometry()
}
export function trimmed(w,light,material,depth,mobile) {
  const meshes=[0,1,2,3,4,5,6,7].map(detail=>{
    const m=new T.InstancedMesh(clippedPlant(detail%4,detail>=4),material,
      w.sheared.filter(a=>!!a.pear===(detail>=4)).length)
    m.userData.depth=depth
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.frustumCulled=false
    light.scene.add(m)
    return m
  })
  const M=new T.Matrix4(),tint=new T.Color()
  for(const [i,obj] of meshes.entries())if(i%4>0)obj.userData.preview=meshes[i<4?0:4].geometry
  const last=new T.Vector3(-1e4,0,0)
  const previous=new Uint8Array(w.sheared.length).fill(255)
  return pos=>{
    if(last.distanceToSquared(pos)<(pos.z<270&&pos.x>1510?.519:35))return false
    last.copy(pos)
    let changed=false,i=-1
    for(const m of meshes)m.count=0
    for(const item of w.sheared){
      i++
      const {x,y,z,rot,h,w:radius,d}=item
      const distance=hypot(x-pos.x,y-pos.y,z-pos.z)
      if(distance>(pos.y>108?2474:821)){
        if(previous[i]!==255)changed=true
        previous[i]=255
        continue
      }
      const range=distance/(.401+min(1.543,radius))*(mobile?1.52:1)
      const idLevel=range<3.81?3:range<16?2:range<52?1:0
      const m=meshes[idLevel+(item.pear?4:0)]
      if(idLevel!==previous[i])changed=true
      previous[i]=idLevel
      const id=m.count++
      M.makeRotationY(rot).scale({x:radius,y:h,z:d}).setPosition(x,y,z)
      m.setMatrixAt(id,M)
      m.setColorAt(id,tint.setScalar(item.tint))
    }
    for(const m of meshes){
      m.visible=m.count>0
      if(changed&&m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
    }
    return changed
  }
}
