import {fixedGeometry} from './resident.js'
import * as T from 'three'
import { sin, cos, min, max, round, PI, TAU, hypot, unit, cross, sub, clamp } from './math.js'
import { spacing } from './surfaces.js'

const absDot=(a,b)=>Math.abs(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])
// Local X is across the facade, Y is up, Z faces the viewer from the south.
// The transform stack only needs rotations around the vertical axis.
export class Draft {
  constructor(lod = 0) {
    this.lod = lod
    this.lights = []
    this.attachments = []
    this.p = []
    this.n = []
    this.c = []
    this.uv = []
    this.idx = []
    this.edgeFaces = []
    this.x = this.y = this.z = this.rot = this.s = 0
    this.k = 1
  }
  get near() {
    return this.lod === 0
  }
  get far() {
    return this.lod === 2
  }
  get count() {
    return this.p.length / 3
  }
  at(x, y, z, rot, draw) {
    const a = this.x,
      b = this.y,
      c = this.z,
      r = this.rot,
      k = this.k,
      s = this.s
    this.x += k * x + s * z
    this.y += y
    this.z += k * z - s * x
    this.rot += rot
    this.k = cos(this.rot)
    this.s = sin(this.rot)
    draw()
    this.x = a
    this.y = b
    this.z = c
    this.rot = r
    this.k = k
    this.s = s
  }
  v(x, y, z, nx, ny, nz, col, tex = 0, u = 0, v = 0, ao = 1) {
    const { k, s } = this
    this.p.push(this.x + k * x + s * z, this.y + y, this.z + k * z - s * x)
    this.n.push(round((k * nx + s * nz) * 127), round(ny * 127), round((k * nz - s * nx) * 127))
    this.c.push((col >> 16) & 255, (col >> 8) & 255, col & 255, round(clamp(ao) * 255))
    this.uv.push(u, v, tex)
  }
  detail(build,x,y,z,a,range,radius=0,repeat=false,w=1,h=w,d=w,color=0xffffff) {
    if (!this.near) return
    this.attachments.push({
      build,repeat,range,radius,x:this.x+this.k*x+this.s*z,
      y:this.y+y,z:this.z+this.k*z-this.s*x,a:this.rot+a,w,h,d,color,visible:false
    })
  }
  stamp(build,x,y,z,rotation,range,width,height=width,depth=width,color=0xffffff,slope=0){
    if(!this.near)return
    this.detail(build,x,y,z,rotation,range,0,true,width,height,depth,color)
    if(slope)this.attachments.at(-1).slope=slope
  }
  flare(x, y, z, r) {
    this.lights.push(this.x + this.k * x + this.s * z, this.y + y, this.z + this.k * z - this.s * x, r)
  }
  quad(a, b, c, d) {
    this.idx.push(a, b, c, a, c, d)
  }
  face(a, b, c, d, col, tex = 0, w = 1, h = 1, ao = 1, norm) {
    let n = norm || unit(...cross(sub(b, a), sub(c, a))),
      i = this.count
    this.v(...a, ...n, col, tex, 0, h, ao)
    this.v(...b, ...n, col, tex, w, h, ao)
    this.v(...c, ...n, col, tex, w, 0, ao)
    if (d) {
      this.v(...d, ...n, col, tex, 0, 0, ao)
      this.quad(i, i + 1, i + 2, i + 3)
    } else this.idx.push(i, i + 1, i + 2)
  }
  box(x, y, z, w, h, d, c, t = 0, ao = 1, cover = false) {
    // A normalized pair of coordinates per face lets the shader resolve
    // millimetre-wide worn edges without subdividing every beam or sill.
    if(this.near&&Math.min(w,h,d)>.022)this.edgeFaces.push(2*this.count+(this.y+y-h*.5>-.512?1:0))
    const a = x - w * 0.5,
      b = x + w * 0.5,
      f = y - h * 0.5,
      g = y + h * 0.5,
      l = z - d * 0.5,
      m = z + d * 0.5
    if(t===73&&h>1.24*Math.max(d,w))t=198
    const frieze=t===10||t===56||t===57
    const size = spacing[t] || 1,
      U = cover ? 1 : frieze?max(1,round(w/4.35)):w / size,
      V = cover||frieze ? 1 : h / size,
      W = cover ? 1 : frieze?max(1,round(d/4.35)):d / size
    this.face([a, f, m], [b, f, m], [b, g, m], [a, g, m], c, t, U, V, ao, [0, 0, 1])
    this.face([b, f, l], [a, f, l], [a, g, l], [b, g, l], c, t, U, V, ao, [0, 0, -1])
    this.face([b, f, m], [b, f, l], [b, g, l], [b, g, m], c, t, W, V, ao, [1, 0, 0])
    this.face([a, f, l], [a, f, m], [a, g, m], [a, g, l], c, t, W, V, ao, [-1, 0, 0])
    this.face([a, g, m], [b, g, m], [b, g, l], [a, g, l], c, t, U, W, ao, [0, 1, 0])
    if (this.y+f > -.512) this.face([a, f, l], [b, f, l], [b, f, m], [a, f, m], c, t, U, W, ao, [0, -1, 0])
  }
  panel(x, y, z, w, h, c, t = 0, u = 1, v = 1, ao = 1) {
    let a = x - w * 0.5,
      b = x + w * 0.5,
      f = y - h * 0.5,
      g = y + h * 0.5
    this.face([a, f, z], [b, f, z], [b, g, z], [a, g, z], c, t, u, v, ao, [0, 0, 1])
  }
  // A smooth taper with optional end caps. 'profile' uses absolute heights.
  lathe(x, z, profile, col, t = 0, N = 12, ao = 1, phase = 0) {
    const l = profile.length,
      st = TAU / N
    let j = this.count
    for (let p = 0; p < l; p++) {
      const [y, r] = profile[p],
        [y0, r0] = profile[max(0, p - 1)],
        [y1, r1] = profile[min(l - 1, p + 1)]
      const a = Math.atan2(r0 - r1, y1 - y0),
        ny = sin(a),
        mul = cos(a)
      for (let i = 0; i <= N; i++) {
        let k = cos(phase + i * st),
          s = sin(phase + i * st)
        this.v(
          x + r * k,
          y,
          z + r * s,
          k * mul,
          ny,
          s * mul,
          col,
          t,
          i / N,
          (profile[l - 1][0] - y) / (spacing[t] || 1),
          ao,
        )
        if (i && p) this.quad(j - N - 2, j - 1, j, j - N - 1)
        j++
      }
    }
  }
  post(x, y, z, r, h, col, t = 0, N = 10, r2 = r, ao = 1, cap = false) {
    this.lathe(
      x,
      z,
      cap
        ? [
            [y, 0],
            [y, r],
            [y + h, r2],
            [y + h, 0],
          ]
        : [
            [y, r],
            [y + h, r2],
          ],
      col,
      t,
      N,
      ao,
    )
  }
  rod(a, b, r, R, col, N = 6, t = 0, ao = 1) {
    let d = sub(b, a),
      L = hypot(...d)
    if (L < 1e-6) return
    d = d.map((v) => v / L)
    const u = unit(...cross(d, Math.abs(d[1]) > 0.96 ? [0, 0, 1] : [0, 1, 0])),
      v = cross(d, u)
    let j = this.count
    for (let k = 0; k <= N; k++) {
      const l = (TAU * k) / N,
        C = cos(l),
        S = sin(l),
        f = C * u[0] + S * v[0],
        g = C * u[1] + S * v[1],
        h = C * u[2] + S * v[2]
      this.v(a[0] + f * r, a[1] + g * r, a[2] + h * r, f, g, h, col, t, k / N, L / (spacing[t] || 1), ao)
      this.v(b[0] + f * R, b[1] + g * R, b[2] + h * R, f, g, h, col, t, k / N, 0, ao)
      if (k) this.quad(j - 2, j, j + 1, j - 1)
      j += 2
    }
  }
  // Transport a single local frame along the spine. Adjacent parts share
  // one mitred ring, including turns in the openwork of the censer lids.
  pipe(points, r, c, N = 6, t = 0, ao = 1) {
    if(points.length<2)return
    const path=[points[0]],total=[0]
    for(let j=1;j<points.length;j++){
      const d=hypot(...sub(points[j],path.at(-1)))
      if(d<1e-6)continue
      path.push(points[j])
      total.push(total.at(-1)+d)
    }
    const last=path.length-1
    if(!last)return
    if(last===1)return this.rod(path[0],path[1],r,r,c,N,t,ao)
    const base=this.count
    let U
    for(let j=0;j<=last;j++){
      const p=path[j]
      const next=j<last?unit(...sub(path[j+1],p)):null
      const prev=j>0?unit(...sub(p,path[j-1])):next
      let axis=prev
      if(next){
        const sum=unit(next[0]+prev[0],next[1]+prev[1],next[2]+prev[2])
        if(hypot(...sum)>.9)axis=sum
      }
      if(!U||absDot(axis,U)>.996)U=unit(...cross(axis,Math.abs(axis[1])>.87?[0,0,1]:[0,1,0]))
      const V=unit(...cross(axis,U))
      U=cross(V,axis)
      for(let i=0;i<=N;i++){
        const a=i*TAU/N,C=cos(a),S=sin(a)
        const x=C*U[0]+S*V[0],y=C*U[1]+S*V[1],z=C*U[2]+S*V[2]
        const q=x*prev[0]+y*prev[1]+z*prev[2]
        const width=r/Math.sqrt(max(.517,1.-q*q))
        this.v(p[0]+x*width,p[1]+y*width,p[2]+z*width,x,y,z,c,t,i/N,(total[last]-total[j])/(spacing[t]||1),ao)
        const k=base+j*(N+1)+i
        if(j&&i)this.quad(k-N-2,k-N-1,k,k-1)
      }
    }
  }
  orb(x, y, z, w, h, d, col, t = 0, N = 10, M = 6, ao = 1) {
    let j = this.count
    for (let i = 0; i <= M; i++) {
      let a = PI * (i / M - 0.5),
        U = cos(a),
        V = sin(a)
      for (let k = 0; k <= N; k++) {
        let X = cos((TAU * k) / N) * U,
          Z = sin((TAU * k) / N) * U
        this.v(x + w * X, y + h * V, z + d * Z, ...unit(X / w, V / h, Z / d), col, t, k / N, 1 - i / M, ao)
        if (i && k) this.quad(j - N - 2, j - 1, j, j - N - 1)
        j++
      }
    }
  }
  // Gridded patch. f(u,v) returns [x,y,z]. Surface normal follows U cross V.
  patch(nx, ny, f, col, t = 0, U = 1, V = 1, ao = 1, reverse = false) {
    const j = this.count,
      S = nx + 1,
      points = []
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) points.push(f(x / nx, y / ny))
    let i = 0
    for (let y = 0; y <= ny; y++)
      for (let x = 0; x <= nx; x++, i++) {
        let a = sub(points[x < nx ? i + 1 : i], points[x > 0 ? i - 1 : i]),
          b = sub(points[y < ny ? i + S : i], points[y > 0 ? i - S : i])
        // At a fan apex the angular derivative vanishes. Use the tangent in
        // the first ring with a finite radius for this side of the seam.
        if (a[0]*a[0]+a[1]*a[1]+a[2]*a[2]<1e-18) {
          const h=i+(y*2<ny?S:-S)
          a = sub(points[x<nx?h+1:h],points[x? h-1:h])
        }
        if (b[0]*b[0]+b[1]*b[1]+b[2]*b[2]<1e-18) {
          const h=i+(x*2<nx?1:-1)
          b=sub(points[y<ny?h+S:h],points[y?h-S:h])
        }
        const n = unit(...(reverse ? cross(b, a) : cross(a, b)))
        if(!n[0]&&!n[1]&&!n[2])n[1]=1
        this.v(
          ...points[i],
          ...n,
          col,
          t,
          (x / nx) * U,
          (1 - y / ny) * V,
          typeof ao === 'function' ? ao(x / nx, y / ny) : ao,
        )
        const k = j + i
        if (x && y) reverse ? this.quad(k - S - 1, k - 1, k, k - S) : this.quad(k - S - 1, k - S, k, k - 1)
      }
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3))
    g.setAttribute('normal', new T.Int8BufferAttribute(this.n, 3, true))
    g.setAttribute('pigment', new T.Uint8BufferAttribute(this.c, 4, true))
    g.setAttribute('skin', new T.Float32BufferAttribute(this.uv, 3))
    if(this.edgeFaces.length) {
      const corners=new Uint8Array(this.count*2)
      const units=Uint8Array.of(0,0,255,0,255,255,0,255)
      for(let index of this.edgeFaces){
        const offset=index>>1
        for(let f=0;f<5+(index&1);f++)corners.set(units,2*offset+f*8)
      }
      g.setAttribute('edgeUV',new T.BufferAttribute(corners,2,true))
    }
    g.setIndex(this.idx)
    g.computeBoundingSphere()
    return fixedGeometry(g)
  }
}
