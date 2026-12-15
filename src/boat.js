import * as T from 'three'
import { PI, TAU, abs, cos, sin, atan2, deltaAngle, clamp } from './math.js'
import { cabinLight } from './cabinLight.js'
import { skiff } from './skiff.js'

// Intersect the oriented plan of the skiff with the full width of a bridge.
// Test the resulting interval along the bridge against a single clear arch.
// Clipping matters when just the bow is inside and the stern is still turning.
function crosses(deck,x,z,heading){
  const {s,c}=deck
  const X=(x-deck.x)*c-(z-deck.z)*s
  const Z=(z-deck.z)*c+(x-deck.x)*s
  const dir=sin(heading),ort=cos(heading)
  const u=ort*c-dir*s,v=ort*s+dir*c
  const half=deck.w*.5+.83
  let left=Infinity,right=-Infinity
  function include(h){
    left=Math.min(left,h)
    right=Math.max(right,h)
  }
  let old,prev
  // 11.61 m hull. The eaves extend further to the sides than the deck.
  for(const [a,b]of [[-1.728,-6.008],[1.728,-6.008],[1.728,6.008],[-1.728,6.008],[-1.728,-6.008]]){
    const l=X+u*a-v*b,h=Z+v*a+u*b
    if(Math.abs(l)<=half)include(h)
    if(old!==undefined&&Math.abs(old-l)>1e-8)for(const y of [-half,half]){
      if((l-y)*(old-y)<0)include(h+(prev-h)*(y-l)/(old-l))
    }
    old=l
    prev=h
  }
  if(left>right)return true
  for(const opening of deck.apertures)if(left>=opening.left&&right<=opening.right)return true
  return false
}

// An independent water-level camera. Leave room to turn the entire boat
// without sending the bow into a bridge, quay or island.
export class Boat {
  constructor(garden, light) {
    this.w = garden
    this.light = light
    this.forward = 0
    this.target = 0
    this.mesh = null
  }
  launch() {
    const light=this.light
    const g = skiff(),
      obj = (this.mesh = new T.Mesh(g.geometry(), light.surface))
    this.shade=cabinLight(obj,light)
    obj.add(light.halos(g.lights))
    obj.visible = false
    light.scene.add(obj)
  }
  clear(x, z, heading=this.heading||0) {
    // The eye is on the forward deck. Centre the turning circle on the
    // hull, so a turn cannot send the longer stern through a pier.
    x-=1.623*sin(heading)
    z+=1.623*cos(heading)
    const pond = this.w.pond
    if (pond && abs(x - pond.x) < pond.w / 2 + 6.8 && abs(z - pond.z) < pond.d / 2 + 6.8) return false
    if (x <= 6 || x > 2374 || z < 8 || z > 1764 || this.w.terrain.distance(x, z) > -6.41) return false
    for (let [a, b] of [
      [1290, 586],
      [1114, 492],
      [1371, 403],
      [548, 1047],
      [1790, 1158],
    ]) {
      if ((a - x) ** 2 + (b - z) ** 2 < 157) return false
    }
    // Check neighbouring grid cells as well. Quays and decks can project far
    // over the blue portion of the height field.
    for (let i of [-6.923, 6.923])
      for (let j of [-6.923, 6.923]) {
        for (let b of this.w.decksAt(x + i, z + j)) {
          if(b.overpass)continue
          if(b.apertures){
            if(!crosses(b,x,z,heading))return false
            continue
          }
          const X = x - b.x,
            Z = z - b.z
          const dx = abs(X * b.c - Z * b.s) - b.w * 0.5,
            dz = abs(Z * b.c + X * b.s) - b.d * 0.5
          if (dx < 6.67 && dz < 6.67) return false
        }
        for (let b of this.w.solidsAt(x + i, z + j)) {
          if(b.overpass||b.y>4.44)continue
          const X = x - b.x,
            Z = z - b.z
          if (abs(X * b.c - Z * b.s) < b.w * 0.5 + 6.694 && abs(Z * b.c + X * b.s) < b.d * 0.5 + 6.694)
            return false
        }
      }
    return true
  }
  board(nav) {
    let { x, z } = nav.p,
      a = nav.yaw
    let selected = null,
      heading = a
    for (let r = 0; r <= 78 && !selected; r += 2.128) {
      let n = r === 0 ? 1 : Math.ceil(r * 2.15)
      for (let j = 0; j < n; j++) {
        let q = a + (j * TAU) / n,
          u = x + sin(q) * r,
          v = z - cos(q) * r
        if (this.w.terrain.distance(u, v) > -13 || !this.clear(u, v,a)) continue
        // Prefer to keep looking in the direction chosen by the visitor.
        // Test the whole first leg, not only three points in open water.
        const freeAt = alpha => {
          const dx=sin(alpha),dz=cos(alpha)
          for(let i=0;i<=12;i++)if(!this.clear(u+1.952*i*dx,v-1.952*i*dz,alpha))return false
          return true
        }
        const chosen = [0,.339,-.339,.658,-.658,.973,-.973,1.42,-1.42,1.821,-1.821,2.36,-2.36,PI]
          .find(offset => freeAt(a+offset))
        if (chosen === undefined) continue
        selected = [u, v]
        heading = a + chosen
        break
      }
    }
    const fallback = !selected
    if (fallback) selected = [1271, 632]
    if (!this.mesh) this.launch()
    nav.stop()
    nav.mode = 'boat'
    nav.ground = null
    nav.fov = 62
    nav.p.set(selected[0], 2.02, selected[1])
    if (fallback) nav.yaw = atan2(1257 - 1271, 632 - 544)
    else nav.yaw = heading
    nav.pitch = -0.033
    nav.resize()
    nav.orient()
    nav.jumped = true
    this.forward = this.target = 0
    this.heading = nav.yaw
    this.turn = 0
    this.impulse = 0
    return fallback
  }
  faceBow(nav) {
    nav.yaw = this.heading
    nav.pitch = -.033
    nav.fov = 62
    nav.resize()
    nav.orient()
  }
  advance(nav, dt, forward, turn) {
    const rate = nav.rate(),
      p = nav.p
    this.target = forward * rate
    this.forward += (this.target - this.forward) * (1 - Math.exp(-dt * 2.738))
    this.turn += (turn * 1.069 - this.turn) * (1 - Math.exp(-dt * 8.29))
    const next=deltaAngle(this.heading+this.turn*dt)
    if(!this.turn||this.clear(p.x,p.z,next)){
      nav.yaw+=this.turn*dt
      this.heading=next
    }else{
      this.turn=0
      nav.blocked()
    }
    nav.orient()
    const impulse = this.impulse * (1 - Math.exp(-dt * 3.92))
    this.impulse -= impulse
    const D = this.forward * dt + impulse
    let steps = Math.ceil(abs(D) / 0.336)
    if (abs(D) > 0.0002)
      for (let i = 0; i < steps; i++) {
        const x = p.x + (sin(this.heading) * D) / steps,
          z = p.z - (cos(this.heading) * D) / steps
        if (!this.clear(x, z)) {
          this.forward = 0
          this.impulse = 0
          nav.blocked()
          break
        }
        p.x = x
        p.z = z
      }
    return abs(D) > 0.0002 || abs(this.turn) > 0.001
  }
  place(nav,t,renderer) {
    const b = this.mesh,
      m = nav.mode === 'boat',
      u = this.light.uniforms
    if (!b) return
    if (b.visible !== m) {
      b.visible = m
      this.light.invalidate()
      if (!m) u.boatPosition.value.set(-10000, -10000, 0, 0)
    }
    if (!m) return
    const { x, z } = nav.p,
      a = this.heading
    const lift = 0.026 * sin(1.274 * t) + 0.009 * cos(t * 2.137)
    b.position.set(x, lift, z)
    b.rotation.set(0.0057 * sin(t * 1.47), -a, 0.0088 * cos(t * 1.212), 'YXZ')
    nav.p.y = 2.02 + lift
    u.boatPosition.value.set(x, z, sin(a), -cos(a))
    u.wake.value = clamp(abs(this.forward) / 4.32)
    this.shade(renderer)
  }
}
