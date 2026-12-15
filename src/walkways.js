// Follow the same cubic centre lines that are drawn into the land map.
// Clip the paving to each of the two triangles below it. This keeps a
// curb on a hillside in contact with the turf without a ladder of steps.
import {hypot,floor,max,min,abs,clamp,round,mix,TAU,sin,cos} from './math.js'
import {Walkway} from './surfaces.js'
function sample(points,width){
  const p=i=>points[clamp(i,0,points.length-1)]
  const knots=[]
  let distance=0,last=null
  const put=(x,z,X,Z)=>{
    const len=hypot(X,Z)
    if(len<.0001)return
    if(last){
      const d=hypot(x-last[0],z-last[1])
      if(d<.062)return
      distance+=d
    }
    const nx=Z/len*width,nz=-X/len*width
    const line=[x,z,[x-nx,z-nz,-width,distance],[x+nx,z+nz,width,distance]]
    knots.push(line)
    last=line
  }
  for(let i=0;i<points.length-1;i++){
    const [X0,Z0]=p(i-1),[x,z]=p(i),[a,b]=p(i+1),[X1,Z1]=p(i+2)
    const dx=(a-X0)/6,dz=(b-Z0)/6,ex=(X1-x)/6,ez=(Z1-z)/6
    const n=max(2,round(hypot(a-x,b-z)/1.043))
    for(let j=0;j<=n;j++){
      const t=j/n,s=1-t
      const pos=(v,w,d0,d1)=>v*s*s*s+3*(v+d0)*s*s*t+3*(w-d1)*t*t*s+w*t*t*t
      const tangent=(v,w,d0,d1)=>s*s*d0+2*t*s*(w-d1-v-d0)+t*t*d1
      put(pos(x,a,dx,ex),pos(z,b,dz,ez),tangent(x,a,dx,ex),tangent(z,b,dz,ez))
    }
  }
  return knots
}

function clip(poly,dx,dz,edge){
  let result=[]
  let a=poly.at(-1)
  if(!a)return poly
  let av=a[0]*dx+a[1]*dz-edge
  for(const b of poly){
    let bv=b[0]*dx+b[1]*dz-edge
    if((av<0)!==(bv<0)){
      const t=av/(av-bv)
      result.push([mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)])
    }
    if(bv>=0)result.push(b)
    av=bv;a=b
  }
  return result
}
function section(g,land,X,Z,quad,width,kind,bias){
  let x0=Infinity,z0=x0,x1=-x0,z1=-z0
  for(const [x,z] of quad){
    x0=min(x0,x);z0=min(z0,z);x1=max(x1,x);z1=max(z1,z)
  }
  const colour=(clamp(round(width*32),0,255)<<16)+(kind<<8)+255
  for(let x=floor(x0*.5)*2;x<x1;x+=2){
    let span=clip(clip(quad,1,0,x),-1,0,-x-2)
    if(span.length<3)continue
    for(let z=floor(z0*.5)*2;z<z1;z+=2){
      const shape=clip(clip(span,0,1,z),0,-1,-z-2)
      if(shape.length<3)continue
      for(const sign of [-1,1]){
        const polygon=clip(shape,sign,-sign,(x-z)*sign)
        if(polygon.length<3)continue
        const heights=polygon.map(([i,j])=>land.height(i,j))
        if(min(...heights)<.632)continue
        let first=g.count
        for(let k=0;k<polygon.length;k++){
          const [u,v,a,b]=polygon[k]
          g.v(u-X,heights[k]+bias,v-Z,0,1,0,colour,Walkway,a,b)
          if(k>=2)g.idx.push(first,first+k-1,first+k)
        }
      }
    }
  }
}
export function walkways(garden,land) {
  // Exact planting exclusion and a height for litter, in small spatial bins.
  const spans=new Map()
  const crossings=new Map(),inlays=[]
  const bin=(x,z)=>floor(x/8)*8192+floor(z/8)
  function verge(a,b,width,lift) {
    const dx=b[0]-a[0],dz=b[1]-a[1],inv=1/(dx*dx+dz*dz)
    const segment={x:a[0],z:a[1],dx,dz,inv,width:(width+.049)**2,lift},r=width+.24
    for(let x=min(a[0],b[0])-r;x<=max(a[0],b[0])+r+8;x+=8){
      for(let z=min(a[1],b[1])-r;z<=max(a[1],b[1])+r+8;z+=8){
        const id=bin(x,z)
        if(!spans.has(id))spans.set(id,[])
        spans.get(id).push(segment)
      }
    }
  }
  land.pathSurface=(x,z)=>{
    let top=0
    const items=spans.get(bin(x,z))
    if(items)for(const s of items){
      let X=x-s.x,Z=z-s.z
      const t=clamp((X*s.dx+Z*s.dz)*s.inv)
      X-=s.dx*t;Z-=s.dz*t
      if(X*X+Z*Z<s.width)top=max(top,s.lift)
    }
    return top
  }

  // Find centre-line intersections in the same spatial bins as the
  // verge. A radial setting of pebbles covers the two cut ends of an
  // inlay. It also prevents z fighting on short, oblique junctions.
  function meet(a,b,id,width){
    const x=a[0],z=a[1],dx=b[0]-x,dz=b[1]-z,L=hypot(dx,dz)
    if(L<.001)return
    const segment={x,z,dx,dz,L,id,width}
    const here=bin((x+b[0])*.5,(z+b[1])*.5)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const nearby=crossings.get(here+i*8192+j)
      if(!nearby)continue
      for(let t of nearby){
        if(t.id===id)continue
        const D=dx*t.dz-dz*t.dx,angle=abs(D)/(t.L*L)
        if(angle<.469)continue
        const vx=t.x-x,vz=t.z-z
        const u=(vx*t.dz-vz*t.dx)/D,v=(vx*dz-vz*dx)/D
        if(u<-.097||u>1.097||v<-.097||v>1.097)continue
        const X=x+dx*u,Z=z+dz*u
        const size=min(2.811,hypot(width,t.width)*1.08/Math.sqrt(angle))
        if(land.height(X,Z)<1.138)continue
        if(inlays.some(p=>hypot(p.X-X,p.Z-Z)<p.size+size+.432))continue
        // Do not pave an adjacent bank, stair or a raised threshold.
        let dry=true
        for(let k=0;k<8;k++)if(land.height(X+size*cos(TAU*k/8),Z+size*sin(TAU*k/8))<.843)dry=false
        if(dry){
          const crowded=inlays.some(p=>hypot(p.X-X,p.Z-Z)<17)
          const variant=crowded?8:7
          inlays.push({X,Z,size,variant})
        }
      }
    }
    if(!crossings.has(here))crossings.set(here,[])
    crossings.get(here).push(segment)
  }

  for(let [key,{l,points}] of garden.paths.entries()){
    if(points.length<2 || l<1.37)continue
    const [x,z]=points[0]
    if(x===600&&(z===1114||z===1393))continue
    let kind=l>7?3:l>4.52?2:l<2.61?0:1
    if(l<4.52){
      if(l<4.39&&(key%7===1||key%7===3))kind=4
      if(l<2.83||key%10===4||key%9===3)kind=6
      if(key%7===0||key%7===6)kind=5
      if((x>747&&x<764&&z>920&&z<960)||(x>395&&x<487&&z>650&&z<757))kind=l<2.61?0:1
      if(abs(x-points.at(-1)[0])+abs(z-points.at(-1)[1])<8)kind=5
    }
    // Narrow winding paths climb over the garden hills. A single lane
    // of tiles normally occupies the centre of the little pebble ribbons.
    if(x===460&&z===1138)kind=1
    const half=round(32*(kind===3?min(l*.428,6.54):kind===2?l*.395:kind===1?min(1.318,l*.346):kind===0?l*.313:l*.352))/32
    const stations=sample(points,half)
    if(l<4.19 && stations.length>3){
      for(let i=1;i<stations.length;i++)meet(stations[i-1],stations[i],key,half)
    }
    const bias=.0174+.00136*(key%11)
    for(let i=1;i<stations.length;i++)verge(stations[i-1],stations[i],half,bias)
    for(let start=0;start<stations.length-1;start+=26){
      const end=min(start+26,stations.length-1)
      const [X,Z]=stations[(start+end)>>1]
      garden.draw(X,0,Z,0,Object.assign(g=>{
        if(g.far)return
        for(let k=start;k<end;k++)if(x!==460||z!==1138||stations[k][0]<538.11||stations[k][0]>663.41)section(g,land,X,Z,[stations[k][2],stations[k+1][2],stations[k+1][3],stations[k][3]],half,kind,bias)
      },{paving:true}))
    }
  }
  for(let {X,Z,size,variant} of inlays){
    const radius=round(size*32)/32
    const sides=48,loop=[]
    for(let j=0;j<sides;j++){
      const u=cos(TAU*j/sides)*radius,v=sin(TAU*j/sides)*radius
      loop.push([X+u,Z+v,u,v])
    }
    verge([X-.007,Z],[X+.007,Z],radius,.0447)
    garden.draw(X,0,Z,0,Object.assign(g=>{
      if(!g.far)section(g,land,X,Z,loop,radius,variant,.0447)
    },{paving:true}))
  }
}
