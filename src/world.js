import {archPassages} from './vaults.js'
import {sections} from './quarters.js'
import {closeWork} from './details.js'
import { furnish, roomCollision } from './interiors.js'
import * as T from 'three'
import { Draft } from './mesh.js'
import { PI, abs, max, min, clamp, hypot, atan2, sin, cos, mix, rotate, round, floor } from './math.js'
import { bridge, bridgeHeight, stairs, terrace, wall, moonGate } from './masonry.js'
import { hall, hallFrame, pavilion, gallery, setback } from './buildings.js'

export const ground = 1.48
// 1 world unit = approximately 1 m. The origin is the north-west corner.
export class Garden {
  constructor() {
    this.groups = new Map()
    this.parts = []
    this.platforms = []
    this.blocks = []
    this.reserved = []
    this.roofs = []
    this.ramps = []
    this.fields = []
    this.inlets = []
    this.rectPools = []
    this.canals = []
    this.paths = []
    this.plants = []
    this.pads = []
    this.lotuses = []
    this.hills = []
    this.rocks = []
    this.sheared=[]
    this.palaceFlowers=[]
    this.jets = []
    this.extras = []
    this.edges = []
    this.badges = []
  }
  draw(x, y, z, a, fun) {
    const tx = floor(x / 74),
      tz = floor(z / 74),
      id = tx * 100 + tz
    if (!this.groups.has(id))
      this.groups.set(id, { x: (tx + 0.5) * 74, z: (tz + 0.5) * 74, items: [], meshes: [], level: -1 })
    this.groups.get(id).items.push({ x, y, z, a, fun })
  }
  flat(x, z, w, d, h = ground, a = 0, paved = true) {
    this.pads.push({ x, z, w, d, h, a, paved })
    this.reserve(x, z, w, d, a)
  }
  reserve(x, z, w, d, a = 0) {
    this.reserved.push({ x, z, w, d, a })
  }
  path(l, ...points) {
    this.paths.push({ l, points })
  }
  walk(x, z, w, d, y, a = 0, suspended = false) {
    this.platforms.push({ x, z, w, d, y, suspended, c: cos(a), s: sin(a) })
    this.reserve(x, z, w + 1, d + 1, a)
  }
  block(x, z, w, d, y, h, a = 0) {
    this.blocks.push({ x, z, w, d, y, h, c: cos(a), s: sin(a) })
    this.reserve(x, z, w + 1, d + 1, a)
  }
  // Small obstacles have no extra planting buffer or baked ground shading.
  localParts(x, z, a, y, h) {
    return (u, v, w, d, b = 0, post = false) => {
      const [dx, dz] = rotate(u, v, a)
      this.parts.push({ x: x + dx, z: z + dz, w, d, y, h, c: cos(a + b), s: sin(a + b), post })
    }
  }
  platform(x, z, w, d, y, bottom = -0.7, a = 0, col) {
    this.walk(x, z, w, d, y, a)
    this.draw(x, 0, z, a, (g) => terrace(g, w, d, y, bottom, col))
  }
  steps(x, z, w, y, b, length, angle = 0, rails = false, n = 0) {
    const L = length || 2.25 * (y - b),
      [dx, dz] = rotate(0, L / 2, angle)
    this.walk(x + dx, z + dz, w, L, (t) => mix(y, b, t), angle)
    this.draw(x, 0, z, angle, (g) => stairs(g, w, y, b, L, rails, n))
  }
  hall(x, z, o = {}, a = 0, y = ground) {
    const w = o.w || 17,
      d = o.d || 8,
      base = o.base ?? 0.61,
      h = o.h || 4.56
    const W = w + (o.stepOut ?? 2.15),
      D = d + (o.stepOut ?? 2.15)
    if (base > 0) {
      this.platform(x, z, W, D, y + base, y <= ground + 0.09 ? -0.591 : y - 0.33, a, o.baseColor)
      if (!o.noStep) {
        for (let s of o.both || o.gate ? [1, -1] : [1]) {
          let [dx, dz] = rotate(0, (s * D) / 2, a)
          this.steps(
            x + dx,
            z + dz,
            o.stepWidth || min(w * 0.54, 5.9),
            y + base,
            y,
            0,
            a + (s === 1 ? 0 : PI),
          )
        }
      }
    }
    hallFrame(o, this.localParts(x, z, a, y + base - 0.14, h))
    if (o.inside) roomCollision(this, x, z, o, a, y + base)
    else if (!o.open && !o.gate) {
      const p = setback(o)
      this.block(x, z, w - 2 * p, d - 2 * p, y + base, (h + 1) * (o.levels || 1), a)
    }
    this.roofs.push({
      x,
      z,
      w: w + 2,
      d: d + 2,
      a,
      col: o.col,
      y: y + base,
      inside:o.inside&&o.inside!=='court'?
        [w*.5-setback(o),h-.512,d*.5-setback(o),w/(o.bays||5)]:null,
      lit: o.lanterns ? 0.94 : o.open ? 0.17 : 0.74,
    })
    this.reserve(x, z, w + 5, d + 5, a)
    this.draw(x, y + base, z, a, (g) => {
      hall(g, o)
      if (o.inside) furnish(g, o)
    })
  }
  pavilion(x, z, o = {}, y = ground, a = 0) {
    const r = o.r || 3.7
    if (y <= ground + 0.216 && !this.platforms.some((b) => Math.abs(b.x - x) + Math.abs(b.z - z) < 1.2)) {
      this.flat(x, z, 1.579 * r, 1.579 * r, y, a, false)
      this.platform(x, z, 1.742 * r, 1.742 * r, y + 0.089, y - 0.591, a)
    }
    const side = PI / (o.n || 6),
      part = this.localParts(x, z, a, y - 0.1, o.h || 3.83)
    for (let i = 0; i < (o.n || 6); i++) {
      const angle = (2 * i + 1) * side
      part(r * sin(angle), r * cos(angle), 0.312, 0.312, 0, true)
    }
    this.reserve(x, z, 2 * r + 2.5, 2 * r + 2.5)
    this.roofs.push({
      x,
      z,
      w: r * 2,
      d: r * 2,
      a,
      col: o.col,
      n: o.n || 6,
      y,
      lit: o.lanterns ? 0.784 : 0.138,
    })
    this.draw(x, y, z, a, (g) => pavilion(g, o))
  }
  bridge(x1, z1, x2, z2, w = 3.8, rise = 1.47, n = 1, wood = false, y = ground, rails = true, design='') {
    const x = (x1 + x2) / 2,
      z = (z1 + z2) / 2,
      a = atan2(x2 - x1, z2 - z1),
      L = hypot(x2 - x1, z2 - z1)
    const first=this.parts.length
    if (rails && L > 3.2) {
      const sides = this.localParts(x, z, a, y - 0.212, rise + 1.38)
      for (let sign of [-1, 1]) sides((w * sign) / 2, 0, wood ? 0.13 : 0.187, L - 2.846)
    }
    this.walk(x, z, w, L, (t) => bridgeHeight(t, y, rise, design), a)
    if(!wood&&y+rise>4.878){
      const apertures=archPassages(L,n,z=>bridgeHeight(.5+z/L,y,rise,design),design)
      if(apertures.length){
        this.platforms.at(-1).apertures=apertures
        for(let i=first;i<this.parts.length;i++)this.parts[i].overpass=true
      }
    }
    this.draw(x, 0, z, a, (g) => bridge(g, L, w, y, rise, n, wood, rails, design))
    this.edges.push({ x1, z1, x2, z2, w, wood, y })
  }
  gallery(x1, z1, x2, z2, o = {}, y = ground) {
    const x = (x1 + x2) / 2,
      z = (z1 + z2) / 2,
      a = atan2(z1 - z2, x2 - x1),
      L = hypot(x2 - x1, z2 - z1)
    const part = this.localParts(x, z, a, y - 0.098, o.h || 3.07)
    const bays = max(1, round(L / 3.32)),
      half = (o.w || 2.66) * 0.5
    for (let sign of [-1, 1]) {
      for (let j = 0; j <= bays; j++) part(L * (j / bays - 0.5), half * sign, 0.212, 0.212, 0, true)
    }
    if (o.closed) part(0, -half, L, 0.21)
    this.walk(x, z, L, o.w || 2.66, y, a)
    this.roofs.push({ x, z, w: L, d: (o.w || 2.66) + 1.24, a, col: o.col })
    this.draw(x, y, z, a, (g) => gallery(g, L, o))
  }
  wall(x1, z1, x2, z2, red = false, h = 3.02, y = ground, cap, wide) {
    const x = (x1 + x2) / 2,
      z = (z1 + z2) / 2,
      a = atan2(z1 - z2, x2 - x1),
      L = hypot(x2 - x1, z2 - z1)
    this.block(x, z, L, wide || 0.57, y, h, a)
    this.draw(x, y, z, a, (g) => wall(g, L, h, red, cap, wide))
  }
  doorway(x1, z1, x2, z2, along, red = false, h = 3.02, y = ground, cap, wide = 0.57) {
    if (along == null) {
      this.wall(x1, z1, x2, z2, red, h, y, cap, wide)
      return
    }
    const a = atan2(z1 - z2, x2 - x1),
      c = cos(a),
      s = sin(a)
    const x = x1 + along * c,
      z = z1 - along * s,
      L = 2.236
    this.wall(x1, z1, x - L * c, z + L * s, red, h, y, cap, wide)
    this.wall(x + L * c, z - L * s, x2, z2, red, h, y, cap, wide)
    for (const sign of [-1, 1]) {
      const offset = (sign * (L + 1.18)) / 2
      this.block(x + offset * c, z - offset * s, L - 1.18, wide, y, h, a)
    }
    this.flat(x, z, 2 * L, 3.6, y, a)
    this.draw(x, y, z, a, (g) => moonGate(g, h, red, cap, wide))
  }
  // Re-open a gently graded pool inside a flattened courtyard.
  inlet(x, z, rx, rz, a = 0) {
    this.inlets.push({ x, z, rx, rz, a })
    this.reserve(x, z, 2 * rx, 2 * rz, a)
  }
  hill(x, z, w, d, h) {
    this.hills.push({ x, z, w, d, h })
  }
  tree(x, z, kind, size = 10, y, pit=0) {
    this.plants.push({ x, z, kind, size, y, pit })
  }
  lotus(x, z, w, d, count = 80) {
    this.lotuses.push({ x, z, w, d, count })
  }
  rock(x, z, w, h, d, y) {
    this.rocks.push({ x, z, w, h, d, y })
  }
  // A swept platform may be flush with the soil, especially by a
  // landing. Use its footprint, independent of relative floor height.
  paved(x,z,margin=.12){
    const decks=this.decksAt?this.decksAt(x,z):this.platforms
    for(const p of decks){
      if(p.suspended)continue
      const dx=x-p.x,dz=z-p.z
      if(abs(dx*p.c-dz*p.s)<p.w*.5+margin&&abs(dx*p.s+dz*p.c)<p.d*.5+margin)return true
    }
    return false
  }
  // Walk surfaces are evaluated in each piece's local axes.
  floor(x, z, current = null) {
    let Y = this.terrain.height(x, z),
      deck = false
    const parts = this.decksAt ? this.decksAt(x, z) : this.platforms
    for (let i = 0; i < parts.length; i++) {
      const b = parts[i],
        X = x - b.x,
        Z = z - b.z
      if (Math.abs(X) + Math.abs(Z) > b.w + b.d + 1) continue
      const u = X * b.c - Z * b.s,
        v = Z * b.c + X * b.s
      if (Math.abs(u) > b.w / 2 + 0.078 || Math.abs(v) > b.d / 2 + 0.078) continue
      const h = typeof b.y === 'function' ? b.y(clamp(v / b.d + .5)) : b.y
      // Keep a lower corridor usable under an upper storey. A walker
      // can enter the latter from its own level or via a flight of steps.
      if(b.suspended&&(current===null||h>current+.444))continue
      Y=max(Y,h)
      deck = true
    }
    return !deck && Y < 0.39 ? null : Y
  }
  solid(x, z, y, r = 0.26) {
    const parts = this.solidsAt ? this.solidsAt(x, z) : this.blocks
    for (let i = 0; i < parts.length; i++) {
      const b = parts[i],
        X = x - b.x,
        Z = z - b.z
      if (y < b.y - 0.06 || y > b.y + b.h || Math.abs(X) + Math.abs(Z) > b.w + b.d + 2 * r) continue
      if (b.post) {
        if (X * X + Z * Z < (b.w / 2 + r) ** 2) return true
        continue
      }
      if (Math.abs(X * b.c - Z * b.s) < b.w / 2 + r && Math.abs(Z * b.c + X * b.s) < b.d / 2 + r) return true
    }
    return false
  }
}

// Detailed geometry is built on demand per district. Only active cells are drawn.
export function scenery(garden, light, mobile) {
  const groups = [...garden.groups.values()]
  const trim = closeWork(light,mobile)
  const make = (cell, lod) => {
    const solid=new Draft(lod),ribbon=new Draft(lod)
    for (const o of cell.items) {
      const g=o.fun.paving?ribbon:solid
      g.at(o.x,o.y,o.z,o.a,()=>o.fun(g))
    }
    if (!lod) {cell.attachments=solid.attachments;cell.panes=solid.panes}
    if (!solid.count&&!ribbon.count) return
    const mesh=new T.Group()
    if(solid.count)sections(solid.geometry(),light.surface,mesh)
    if(ribbon.count)sections(ribbon.geometry(),light.ground,mesh)
    if(solid.lights.length)mesh.add(light.halos(solid.lights))
    solid.p=solid.n=solid.uv=solid.idx=solid.c=null
    cell.meshes[lod] = mesh
    mesh.visible=false
    if(lod===0){
      if(!cell.meshes[1])make(cell,1)
      mesh.userData.coarse=cell.meshes[1]
    }
    light.scene.add(mesh)
  }
  function update(cam, urgent = false, fov=43) {
    let far = cam.y > 130 ? 4620 : 1240
    const radius=(mobile?99:115)*Math.min(1.53,Math.max(1,.334/Math.tan(fov*Math.PI/360)))
    const queue = []
    let dirty = false
    for (let c of groups) {
      let dist = hypot(c.x - cam.x, c.z - cam.z, cam.y * 0.88)
      if(c.meshes[0])c.meshes[0].userData.distance=dist
      let lod = dist < radius ? 0 : dist < (mobile ? 282 : 394) ? 1 : dist < far ? 2 : 3
      if (c.level === 0 && dist < radius+13) lod = 0
      if (c.level === 1 && lod > 1 && dist < (mobile ? 321 : 439)) lod = 1
      if (lod === c.level) continue
      c.dist = dist
      c.wanted = lod
      queue.push(c)
    }
    queue.sort((a, b) => a.dist - b.dist)
    const start = performance.now()
    for (let c of queue) {
      const i = c.wanted
      if (i < 3 && !c.meshes[i]) {
        if (!urgent && performance.now() - start > 7) continue
        make(c, i)
      }
      if (c.level >= 0 && c.meshes[c.level]) c.meshes[c.level].visible = false
      if (c.meshes[i]) c.meshes[i].visible = true
      if(!i&&c.meshes[i])c.meshes[i].userData.distance=c.dist
      if (i >= 2 && c.meshes[0]) {
        light.scene.remove(c.meshes[0])
        c.meshes[0].traverse((obj) => obj.geometry?.dispose())
        c.meshes[0] = null
        c.attachments=null
        c.panes=null
      }
      c.level = i
      dirty = true
    }
    return trim(cam,groups,dirty,urgent)||dirty
  }
  return update
}
