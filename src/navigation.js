import * as T from 'three'
import { PI, TAU, clamp, mix, max, min, abs, hypot, atan2, sin, cos, deltaAngle, rotate } from './math.js'

const EYE = 1.65,
  PITCH = PI * 0.497
const motionKeys = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'KeyQ',
  'KeyE',
  'KeyC',
  'Space',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
])
const limitX = (x) => clamp(x, -39, 2422),
  limitZ = (z) => clamp(z, -40, 1848)
const direction = (x, y, z, u, v, w) => [atan2(u - x, z - w), atan2(v - y, hypot(u - x, w - z))]

// Walkable decks and solids share the metric coordinates of the rendered
// models. A fixed spatial grid keeps small walking substeps inexpensive.
function index(list) {
    let cells = new Map()
    for (let b of list) {
      const W = (abs(b.c) * b.w + abs(b.s) * b.d) * 0.5 + 1,
        D = (abs(b.c) * b.d + abs(b.s) * b.w) * 0.5 + 1
      for (let j = Math.floor((b.z - D) / 24); j <= Math.floor((b.z + D) / 24); j++)
        for (let i = Math.floor((b.x - W) / 24); i <= Math.floor((b.x + W) / 24); i++) {
          const id = i + j * 256
          if (!cells.has(id)) cells.set(id, [])
          cells.get(id).push(b)
        }
    }
    const empty = []
    return (x, z) => cells.get(Math.floor(x / 24) + Math.floor(z / 24) * 256) || empty
  }
export function indexDecks(world) {
  world.decksAt = index(world.platforms)
}
export function indexGround(world) {
  world.solidsAt = index(world.blocks.concat(world.parts))
  if(!world.decksAt)indexDecks(world)
}

export class Navigation {
  constructor(camera, world, canvas) {
    this.camera = camera
    this.w = world
    this.canvas = canvas
    this.p = camera.position
    this.mode = 'fly'
    this.yaw = this.pitch = 0
    this.fov = 43
    this.speed = 1
    this.keys = new Set()
    this.pointers = new Map()
    this.stick = { x: 0, y: 0 }
    this.lift = 0
    this.velocity = new T.Vector3()
    this.toss = new T.Vector3()
    this.active = true
    this.updated = true
    this.jumped = true
    this.ground = null
    this.descend = () => {}
    this.gesture = () => {}
    this.blocked = () => {}
    this.hotkey = () => false
    this.bind()
  }
  resize() {
    // Preserve the vertical composition in landscape. In portrait widen the
    // view enough to include the centre and its foreground.
    const a = this.camera.aspect
    this.camera.fov = clamp(this.fov * clamp(Math.pow(1.29 / a, 0.51), 0.926, 1.633), 7.5, 78)
    this.camera.updateProjectionMatrix()
    this.updated = true
  }
  lens(factor) {
    this.gesture('look')
    this.fov = factor ? clamp(this.fov*factor,8.1,78) : this.mode==='walk'?60:this.mode==='boat'?62:45
    this.resize()
  }
  orient() {
    this.pitch = clamp(this.pitch, -PITCH, PITCH)
    this.yaw = deltaAngle(this.yaw)
    this.camera.rotation.set(this.pitch, -this.yaw, 0, 'YXZ')
    this.updated = true
  }
  pose(x, y, z, u, v, w, fov = 43) {
    this.stop()
    this.p.set(x, y, z)
    ;[this.yaw, this.pitch] = direction(x, y, z, u, v, w)
    this.mode = 'fly'
    this.fov = fov
    this.ground = null
    this.resize()
    this.orient()
    this.jumped = true
  }
  // Masked cuts between scenic views keep metres of travel independent of
  // frame rate. The optional guide moves only within each selected view.
  drift(p, t) {
    let [x, y, z, u, v, w] = p
    let turn = (t - 0.5) * 0.074,
      dx = x - u,
      dz = z - w
    let [ox, oz] = rotate(dx, dz, turn),
      scale = 1 - t * 0.039
    this.p.set(u + ox * scale, y + (t - 0.5) * 0.63, w + oz * scale)
    ;[this.yaw, this.pitch] = direction(...this.p.toArray(), u, v, w)
    this.orient()
  }
  stop() {
    this.keys.clear()
    this.stick.x = this.stick.y = this.lift = 0
    this.velocity.set(0, 0, 0)
    this.toss.set(0, 0, 0)
    this.pointers.clear()
    this.canvas.classList.remove('drag')
    if (this.boat) this.boat.impulse = this.boat.forward = this.boat.turn = 0
    this.onrelease?.()
  }
  foot(x, z, reference=null) {
    let y = this.w.floor(x, z, reference)
    return y === null || y < 0.21 || this.w.solid(x, z, y + 0.816, 0.282) ? null : y
  }
  // Find an even landing patch. Avoid placing the eye inside a trunk or
  // underneath the surface of a raised fountain.
  landing(x, z, radius = 16, reference=null) {
    for (let r = 0; r <= radius; r += r < 4 ? 0.59 : r < 15 ? 1.49 : 3.04) {
      const n = r ? min(68, Math.ceil((r * TAU) / 0.814)) : 1
      for (let i = 0; i < n; i++) {
        let a = this.yaw + (TAU * i) / n,
          u = limitX(x + r * sin(a)),
          v = limitZ(z - r * cos(a)),
          y = this.foot(u, v, reference)
        if (y === null) continue
        if (this.w.pools.some((p) => hypot(p.x - u, p.z - v) < 16 && insidePool(p, u, v))) continue
        let valid = 0
        for (let k = 0; k < 4; k++) {
          let h = this.foot(u + 0.578 * sin((k * PI) / 2), v + 0.578 * cos((k * PI) / 2), y)
          if (h !== null && abs(h - y) < 0.43) valid++
        }
        if (valid >= 3) return [u, y, v]
      }
    }
    return null
  }
  walk(site, preferSite = false) {
    let { x, z } = this.p
    let a = preferSite ? null : this.landing(x, z, 2.49, this.p.y-EYE),
      retarget = false
    if (!a && site && (preferSite || hypot(x - site.walk[0], z - site.walk[1]) < 76)) {
      a = this.landing(site.walk[0], site.walk[1], 15.8)
      retarget = !!a
    }
    if (!a) a = this.landing(x, z, 119)
    if (!a && site) {
      a = this.landing(site.walk[0], site.walk[1], 46)
      retarget = !!a
    }
    if (!a) return false
    this.stop()
    this.ground = a[1]
    this.mode = 'walk'
    this.p.set(a[0], a[1] + EYE, a[2])
    if (retarget) {
      const [u, v, w] = site.walk.length > 2 ? site.walk.slice(2) : site.eye.slice(3, 6)
      ;[this.yaw, this.pitch] = direction(...this.p.toArray(), u, v, w)
      this.pitch = clamp(this.pitch, -0.13, 0.21)
    } else this.pitch = clamp(this.pitch, -0.36, 0.32)
    this.fov = 60
    this.resize()
    this.orient()
    this.jumped = true
    return true
  }
  fly() {
    this.stop()
    this.mode = 'fly'
    this.ground = null
    this.fov = 51
    this.resize()
    this.orient()
  }
  step(x, z) {
    x = limitX(x)
    z = limitZ(z)
    let h = this.foot(x, z, this.ground)
    if (h === null || h - this.ground > 0.444 || this.ground - h > 0.536) return false
    this.ground = h
    this.p.x = x
    this.p.z = z
    return true
  }
  translate(dx, dy, dz, dt) {
    const p = this.p
    if (this.mode === 'walk') {
      let n = Math.ceil(hypot(dx, dz) / 0.156)
      if (n > 0) {
        dx /= n
        dz /= n
        let x = p.x,
          z = p.z
        for (let i = 0; i < n; i++) {
          if (this.step(p.x + dx, p.z + dz)) continue
          // Slide along a wall when the combined step is blocked.
          if (abs(dx) > 0.00002) this.step(p.x + dx, p.z)
          if (abs(dz) > 0.00002) this.step(p.x, p.z + dz)
        }
        if (hypot(x - p.x, z - p.z) < 0.003 && hypot(dx, dz) > 0.014) this.blocked()
      }
      p.y = mix(p.y, this.ground + EYE, 1 - Math.exp(-dt * 19))
    } else {
      p.x = limitX(p.x + dx)
      p.z = limitZ(p.z + dz)
      let floor = this.w.terrain.height(p.x, p.z)
      const raised = this.w.pools.some((b) => hypot(b.x - p.x, b.z - p.z) < 16 && insidePool(b, p.x, p.z))
      p.y = clamp(p.y + dy, max(raised ? 2.71 : 1.09, floor + 0.813), 3380)
    }
  }
  rate() {
    const sprint = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')
    if (this.mode === 'boat') return this.speed * (sprint ? 8.34 : 4.389)
    return (
      this.speed *
      (this.mode === 'walk'
        ? sprint
          ? 7.7
          : 3.52
        : (10.681 + min(122, max(0, this.p.y - 5) * 0.391) + max(0, this.p.y - 340) * 0.113) *
          (sprint ? 3.1 : 1))
    )
  }
  update(dt) {
    const was = this.updated
    this.updated = false
    if (!this.active) return was
    let k = this.keys,
      s = this.stick
    const key = (a, b, c) => (k.has(a) || k.has(b) || k.has(c) ? 1 : 0)
    const forward = key('KeyW', 'ArrowUp') - key('KeyS', 'ArrowDown') - s.y,
      side = key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft') + s.x,
      vertical = this.mode === 'walk' ? 0 : key('KeyE', 'Space') - key('KeyQ', 'KeyC') + this.lift
    if (this.mode === 'boat') return this.boat.advance(this, dt, forward, side) || was
    let v = this.velocity,
      d = this.toss
    if (
      !forward &&
      !side &&
      !vertical &&
      v.lengthSq() + d.lengthSq() < 0.00014 &&
      (this.mode === 'fly' || abs(this.p.y - this.ground - EYE) < 0.002)
    )
      return was
    let speed = this.rate() / max(1, hypot(forward, side, vertical))
    const a = this.yaw,
      b = this.mode === 'walk' ? 0 : this.pitch,
      C = cos(a),
      S = sin(a),
      f = cos(b) * forward
    let response = 1 - Math.exp(-dt * (this.mode === 'walk' ? 24 : 13))
    v.x = mix(v.x, speed * (side * C + S * f), response)
    v.z = mix(v.z, speed * (side * S - C * f), response)
    v.y = mix(v.y, speed * (vertical + sin(b) * forward), response)
    let alpha = 1 - Math.exp(-dt * 12.5)
    this.translate(v.x * dt + d.x * alpha, v.y * dt + d.y * alpha, v.z * dt + d.z * alpha, dt)
    d.multiplyScalar(1 - alpha)
    return true
  }
  ray(x, y) {
    this.camera.updateMatrixWorld()
    return new T.Vector3((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, 0.3)
      .unproject(this.camera)
      .sub(this.p)
      .normalize()
  }
  approach(x, y) {
    if (this.mode === 'fly' && this.p.y > 205) {
      const dir = this.ray(x, y)
      if (dir.y < -0.06) {
        const point = dir.multiplyScalar(-this.p.y / dir.y).add(this.p)
        if (point.x > -39 && point.x < 2422 && point.z > -40 && point.z < 1848) {
          this.descend(point.x, point.z)
          return
        }
      }
    }
    this.push(1.276, x, y)
  }
  push(amount, x = innerWidth / 2, y = innerHeight / 2) {
    if (this.mode === 'boat') {
      this.boat.impulse = clamp(this.boat.impulse + amount * this.rate(), -12, 12)
      return
    }
    const dir = this.ray(x, y)
    if (this.mode === 'walk') dir.y = 0
    const rate = this.rate()
    this.toss.addScaledVector(dir.normalize(), amount * rate)
    this.toss.clampLength(0, rate * 1.67)
  }
  bind() {
    const c = this.canvas,
      p = this.pointers
    const distance = () => {
      const [a, b] = [...p.values()]
      return hypot(a.x - b.x, a.y - b.y)
    }
    let lastTap = null
    c.addEventListener('pointerdown', (e) => {
      if (!this.active) return
      e.preventDefault()
      c.setPointerCapture(e.pointerId)
      c.classList.add('drag')
      p.set(e.pointerId, { x: e.clientX, y: e.clientY, pan: e.button > 0, start: e.timeStamp, drift: 0 })
      if (p.size > 1) for (let o of p.values()) o.drift = 100
      this.gesture('look')
    })
    c.addEventListener('pointermove', (e) => {
      const a = p.get(e.pointerId)
      if (!a || !this.active) return
      const pinch = p.size === 2 ? distance() : 0
      let dx = e.clientX - a.x,
        dy = e.clientY - a.y
      a.drift += hypot(dx, dy)
      a.x = e.clientX
      a.y = e.clientY
      if (pinch > 0) {
        this.push((distance() - pinch) * 0.0105)
      } else if (a.pan && this.mode !== 'boat') {
        let scale = min(0.021, 1.75 / innerHeight) * this.rate()
        this.translate(-cos(this.yaw) * dx * scale, dy * scale, -sin(this.yaw) * dx * scale, 0.035)
        this.updated = true
      } else {
        const r = clamp(
          ((this.camera.fov * PI) / 180 / innerHeight) * (e.pointerType === 'touch' ? 1.79 : 1.477),
          0.000118,
          0.0064,
        )
        this.yaw -= dx * r
        this.pitch += dy * r
        this.orient()
      }
    })
    const release = (e) => {
      const a = p.get(e.pointerId)
      if (a && !a.pan && e.type === 'pointerup' && a.drift < 9 && e.timeStamp - a.start < 333) {
        if (lastTap && e.timeStamp - lastTap.t < 342 && hypot(a.x - lastTap.x, a.y - lastTap.y) < 26) {
          this.approach(a.x, a.y)
          lastTap = null
        } else lastTap = { x: a.x, y: a.y, t: e.timeStamp }
      }
      p.delete(e.pointerId)
      if (!p.size) c.classList.remove('drag')
    }
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(name, release)
    c.addEventListener('contextmenu', (e) => e.preventDefault())
    c.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        if (!this.active) return
        this.gesture('move')
        if(e.altKey){
          this.lens(Math.exp(clamp(e.deltaY * (e.deltaMode ? .064 : .0028),-.327,.327)))
          return
        }
        this.push(
          -clamp(
            e.deltaY * (e.ctrlKey ? 0.023 : e.deltaMode === 1 ? 0.054 : e.deltaMode === 2 ? 0.514 : 0.0033),
            -0.679,
            0.679,
          ),
        )
      },
      { passive: false },
    )
    addEventListener('blur', () => this.stop())
    document.addEventListener('visibilitychange', () => this.stop())
    addEventListener('keyup', (e) => this.keys.delete(e.code))
    addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return
      if ((e.code === 'Space' || e.code === 'Enter') && document.activeElement?.tagName === 'BUTTON') return
      if (!e.repeat && this.hotkey(e)) {
        e.preventDefault()
        return
      }
      if (!this.active || !motionKeys.has(e.code)) return
      e.preventDefault()
      if (!e.repeat) this.gesture('move')
      this.keys.add(e.code)
    })
  }
}
function insidePool(p, x, z) {
  let hit = false,
    a = p.points.at(-1)
  for (let b of p.points) {
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit
    a = b
  }
  return hit
}
