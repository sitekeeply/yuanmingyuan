// Dry-set polychrome stone. Cut one full-size cartoon for each elevation.
// An edge may stop at another stone, continue across the next joint or
// turn slightly there. Preserve those joints across every arch strip.
import {random,abs,sin,cos,max,min,mix,hypot,tint} from './math.js'
import {Crackle} from './surfaces.js'

function cut(poly,plane){
  const result=[]
  let a=poly[poly.length-1],u=plane(a)
  for(const b of poly){
    const v=plane(b)
    if((u<0&&v>0)||(u>0&&v<0)){
      const t=u/(u-v)
      result.push(a.map((n,j)=>mix(n,b[j],t)))
    }
    if(v>=0)result.push(b)
    a=b
    u=v
  }
  return result
}

const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
function center(poly){
  let x=0,y=0
  for(const p of poly){x+=p[0];y+=p[1]}
  return [x/poly.length,y/poly.length]
}
function breakStones(rng){
  const pieces=[]
  function split(poly){
    let xx=0,yy=0,xy=0,area2=0
    const [x,y]=center(poly)
    let prev=poly.at(-1)
    for(const p of poly){
      const a=p[0]-x,b=p[1]-y
      xx+=a*a; yy+=b*b; xy+=a*b
      area2+=prev[0]*p[1]-prev[1]*p[0]
      prev=p
    }
    const r=rng()
    if(area2<.291+r*r*.987){
      pieces.push(poly)
      return
    }
    const theta=.5*Math.atan2(2*xy,xx-yy)+(rng()-.5)*1.2
    const nx=cos(theta),ny=sin(theta)
    const project=p=>p[0]*nx+p[1]*ny
    const t=poly.map(project)
    let k=mix(min(...t),max(...t),.302+.398*rng())
    for(const q of t)if(abs(q-k)<.063){k=q;break}
    const left=cut(poly,p=>project(p)-k),right=cut(poly,p=>k-project(p))
    if(left.length<3||right.length<3){pieces.push(poly);return}
    split(left);split(right)
  }
  split([[-41,-1.1],[41,-1.1],[41,10.6],[-41,10.6]])
  // Insert the terminating joints on the opposite face. Move the shared
  // junctions in unison. This preserves a tight fit without long saw cuts.
  const bins=new Map(),known=new Map()
  const bin=x=>Math.floor(x)
  function joint(p){
    const id=p[0].toFixed(6)+'/'+p[1].toFixed(6)
    if(!known.has(id)){
      known.set(id,p)
      p.others=new Set()
      const x=bin(p[0])
      if(!bins.has(x))bins.set(x,[])
      bins.get(x).push(p)
    }
    return known.get(id)
  }
  const rings=pieces.map(poly=>poly.map(joint)).map(poly=>{
    const edge=[]
    let a=poly.at(-1)
    for(const b of poly){
      const dx=b[0]-a[0],dy=b[1]-a[1]
      const extra=[]
      for(let i=bin(min(a[0],b[0]));i<=bin(max(a[0],b[0]));i++){
        for(const q of bins.get(i)||[]){
          if(q===a||q===b)continue
          const x=q[0]-a[0],y=q[1]-a[1]
          if(abs(dx*y-dy*x)>1e-7)continue
          const u=x*dx+y*dy
          if(u>0&&u<dx*dx+dy*dy)extra.push(q)
        }
      }
      if(extra.length)edge.push(...extra.sort((p,q)=>distance(p,a)-distance(q,a)))
      edge.push(b)
      a=b
    }
    let p=edge.at(-1)
    for(const q of edge){
      p.others.add(q);q.others.add(p);p=q
    }
    return edge
  })
  for(const p of known.values()){
    const v=[...p.others],mid=center(v)
    const f=min(.132,min(...v.map(q=>distance(p,q)))*.359)
    const t=f*(rng()*.67+.31)/max(.069,distance(p,mid))
    p.moved=[mix(p[0],mid[0],t),mix(p[1],mid[1],t)]
  }
  return rings.map(ring=>ring.map(p=>p.moved))
}

// Greys predominate. Intermix brown, russet and a few green figured
// slabs as in the small garden terraces at the Forbidden City.
const tones=[0xa09f97,0xa49f99,0xb0a9a0,0xc1b9a8,0xc0bcb2,0xbaada3,0xa19f9d,0x848789,
  0x898b83,0xada08c,0xb99d89,0xae9586,0x9e7e72,0x98827e,0x8b8687,0x8e9e99,0x787f80]

const courses=new Map()
function pattern(s){
  if(courses.has(s))return courses.get(s)
  const rng=random(s<0?623624:457521)
  const bins=new Map()
  for(const ring of breakStones(rng)){
    const z=ring.map(p=>p[0]),y=ring.map(p=>p[1])
    const slab={ring,c:center(ring),lo:min(...z),hi:max(...z),base:min(...y),top:max(...y),
      offset:.011+rng()*.0075,seed:rng(),tone:tint(tones[Math.floor(rng()*tones.length)],.919+rng()*.159)}
    for(let i=Math.floor(slab.lo);i<=Math.floor(slab.hi);i++){
      if(!bins.has(i))bins.set(i,[])
      bins.get(i).push(slab)
    }
  }
  courses.set(s,bins)
  return bins
}

export function inlay(g,points,s){
  const x=points[0][0]
  const [a,b,c,d]=points[0][2]<points[1][2]?points:[points[1],points[0],points[3],points[2]]
  const l=a[2],r=b[2],step=r-l
  if(step<1e-7)return
  const foot=min(a[1],b[1]),top=max(c[1],d[1])
  const planes=[v=>v[0]-l,v=>r-v[0],v=>(v[1]-a[1])*step-(v[0]-l)*(b[1]-a[1]),
    v=>(d[1]-v[1])*step+(v[0]-l)*(c[1]-d[1])]
  const grid=pattern(s)
  const first=Math.floor(l)
  for(let i=first;i<=Math.floor(r);i++){
    for(const stone of grid.get(i)||[]){
      if(i>first&&stone.lo<i)continue
      if(stone.lo>=r||stone.hi<=l||stone.base>=top||stone.top<=foot)continue
      const {offset,seed,tone,ring,c:origin}=stone
      const push=face=>{
        for(const test of planes){
          face=cut(face,test)
          if(face.length<3)return
        }
        const k=g.count
        for(const [z,y,h,edge] of face)g.v(x+s*h,y,z,s,0,0,tone,Crackle,edge,seed)
        for(let j=2;j<face.length;j++)g.idx.push(k,k+j-(s<0?1:0),k+j-(s<0?0:1))
      }
      const hub=[...origin,offset,.227]
      const bevel=.016+.021*seed
      const inner=p=>[mix(p[0],origin[0],bevel),mix(p[1],origin[1],bevel),offset,.227*bevel]
      let p=ring.at(-1)
      for(const q of ring){
        if(g.near){
          push([[...p,0,0],[...q,0,0],inner(q),inner(p)])
          push([inner(p),inner(q),hub])
        }else push([[...p,.003,0],[...q,.003,0],hub])
        p=q
      }
    }
  }
}
