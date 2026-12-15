// Draw architectural profiles along curves in the plane of a façade. Each
// sharp return has its own normals so the moving highlight follows the edge.
import {ShapeUtils,Vector2} from 'three'
import {sin,cos,min,max,unit,hypot,TAU,PI,mix,abs,clamp} from './math.js'
import {Stone,Marble} from './surfaces.js'

export const white=0xe5decc, shadow=0xbbb29f, bone=0xd8d0be
export function curve(nodes,n=5){
  const points=[]
  for(let j=0;j<nodes.length-1;j++){
    const A=nodes[max(0,j-1)],B=nodes[j],C=nodes[j+1],D=nodes[min(nodes.length-1,j+2)]
    const step=hypot(C[0]-B[0],C[1]-B[1])
    const left=step/(step+hypot(A[0]-B[0],A[1]-B[1])||1)
    const right=step/(step+hypot(D[0]-C[0],D[1]-C[1])||1)
    for(let i=0;i<n;i++){
      const t=i/n,s=1-t
      points.push(B.map((b,k)=>b*s*s*(1+2*t)+C[k]*t*t*(1+2*s)+
        left*(C[k]-A[k])*t*s*s-right*(D[k]-b)*t*t*s))
    }
  }
  points.push(nodes.at(-1))
  return points
}

function pathFrames(points){
  let D=0
  return points.map(([x,y],i)=>{
    const [a,b]=points[max(0,i-1)],[c,d]=points[min(points.length-1,i+1)]
    const [dx,dy]=unit(c-a,d-b,0)
    D+=hypot(x-a,y-b)
    return {x,y,u:-dy,v:dx,length:D}
  })
}
export function border(points,offset) {
  return pathFrames(points).map(({x,y,u,v})=>[x+u*offset,y+v*offset])
}
// U runs along the centreline. The cross-section is a sequence of
// [perpendicular offset, forward projection, accessibility] samples.
export function profile(g,path,section,color=bone,material=Stone) {
  if(path.length<2)return
  const guide=pathFrames(path)
  let height=0
  for(let row=1;row<section.length;row++){
    const [u0,z0]=section[row-1],[u1,z1]=section[row]
    const [front,slope]=unit(u1-u0,z0-z1,0)
    const h=hypot(u1-u0,z1-z0)
    let k=g.count
    const start=k
    for(const {x,y,u,v,length} of guide){
      for(let j=0;j<2;j++){
        const [d,z,ao=1]=section[row-1+j]
        g.v(x+d*u,y+d*v,z,slope*u,slope*v,front,color,material,
          length*.392,height+j*h*.392,ao)
      }
      if(k===start) {k+=2;continue}
      g.quad(k-2,k,k+1,k-1)
      k+=2
    }
    height+=h*.392
  }
}

// A solid slab cut to an arbitrary silhouette. The cap geometry is shared
// by every stepped reveal, even in the concave haunches of an arch.
export function slab(g,polygon,z,depth,col=bone,mat=Stone,occlusion=1,front=true){
  const xy=polygon.map(([x,y])=>new Vector2(x,y))
  if(ShapeUtils.isClockWise(xy))xy.reverse()
  const faces=ShapeUtils.triangulateShape(xy,[])
  const n=xy.length
  for(let s of front?[1,-1]:[-1]){
    const base=g.count
    for(let {x,y} of xy)g.v(x,y,s>0?z:z-depth,0,0,s,col,mat,x*.42,-y*.42,occlusion)
    for(let [i,j,k] of faces)g.idx.push(base+i,base+(s>0?j:k),base+(s>0?k:j))
  }
  for(let i=0;i<n;i++){
    const {x,y}=xy[i],a=xy[(i+1)%n]
    const d=hypot(x-a.x,y-a.y)
    if(d>.0001)g.face([x,y,z],[x,y,z-depth],[a.x,a.y,z-depth],[a.x,a.y,z],col,mat,depth*.416,d*.416,occlusion)
  }
}
export function fillet(g,points,z,r,col=white) {
  if(!g.near)return
  g.pipe(points.map(([x,y])=>[x,y,z]),r,col,8,Stone)
}
// Flat-sided volute. The rib tapers to its eye and finishes in a bead.
// Projection into the wall prevents exposed backs if the wall is raked.
export function volute(g,x,y,z,r,angle=0,turn=1,color=white,thickness=1) {
  const count=g.near?59:21
  const path=[]
  const point=(t,a)=>{
    const q=angle+turn*t*TAU*1.223
    const radius=r*(1-t*.933)*(1+a*.081)
    return [x+radius*cos(q),y+radius*sin(q)]
  }
  for(let j=0;j<=count;j++)path.push(point(j/count,0))
  const mass=path.slice(0,Math.round(count*.831)+1)
  slab(g,mass,z-.078*r,.421*r*thickness,bone,Stone,.958)
  const h=r*.119
  profile(g,path,g.near?[
    [-h,z-.116*r,.646],[-h,z+.023*r,.891],[-h*.779,z+.051*r,.965],
    [-h*.437,z+.051*r],[-h*.406,z+.019*r,.927],[.197*h,z+.012*r,.792],
    [.236*h,z+.078*r],[.684*h,z+.088*r],[h,z+.062*r],[h,z-.127*r,.65]
  ]:[[-h,z-.136*r],[0,z+.087*r],[h,z-.133*r]],color)
  if(g.near){
    const last=path.at(-1)
    g.orb(last[0],last[1],z+.051*r,.154*r,.151*r,.103*r,color,Stone,13,8)
  }
  return path[0]
}
