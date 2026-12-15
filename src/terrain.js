import {fixedGeometry} from './resident.js'
import * as T from 'three'
import {walkways} from './walkways.js'
import { abutments } from './abutments.js'
import { abs, min, max, round, floor, cos, sin, TAU, smooth, mix, clamp, n2, sqrt } from './math.js'
import { sheet } from './textures.js'
import { watercourses } from './lakes.js'
import { ground } from './world.js'
const W = 2560,
  H = 1984,
  P = 80,
  Q = W * H
const index = (x, z) => clamp(round(x) + P, 0, W - 1) + W * clamp(round(z) + P, 0, H - 1)

export function spline(ctx, points, loop) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  const len = points.length
  const p = (i) => points[loop ? (i + len) % len : clamp(i, 0, len - 1)]
  for (let i = 0; i < (loop ? len : len - 1); i++) {
    const [x0, y0] = p(i - 1),
      [x, y] = p(i),
      [X, Y] = p(i + 1),
      [x3, y3] = p(i + 2)
    ctx.bezierCurveTo(x + (X - x0) / 6, y + (Y - y0) / 6, X - (x3 - x) / 6, Y - (y3 - y) / 6, X, Y)
  }
  if (loop) ctx.closePath()
}
function path(ctx, ...coords) {
  const pts = []
  for (let j = 0; j < coords.length; j += 2) pts.push([coords[j], coords[j + 1]])
  return pts
}
export function shorePlan() {
  const ctx = sheet(W, H)
  ctx.translate(P, P)
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.strokeStyle = '#fff'
  const area = (color, coords) => {
    spline(ctx, path(ctx, ...coords), true)
    ctx.fillStyle = color
    ctx.fill()
  }
  watercourses({
    pond: (...coords) => area('#fff', coords),
    isle: (...coords) => area('#000', coords),
    stream: (l, ...coords) => {
      spline(ctx, path(ctx, ...coords), false)
      ctx.lineWidth = l
      ctx.stroke()
    },
    rect: (x, z, w, d, land = false) => {
      ctx.fillStyle = land ? '#000' : '#fff'
      ctx.fillRect(x - w / 2, z - d / 2, w, d)
    },
    oval: (x, z, w, d, land = false) => {
      ctx.fillStyle = land ? '#000' : '#fff'
      ctx.beginPath()
      ctx.ellipse(x, z, w, d, 0, 0, TAU)
      ctx.fill()
    },
  })
  return ctx
}
function box(b, { x, z, w, d, a }, pad = 0) {
  b.save()
  b.translate(x, z)
  b.rotate(-a)
  b.fillRect(-w / 2 - pad, -d / 2 - pad, w + pad * 2, d + pad * 2)
  b.restore()
}
function distanceField(data) {
  const d = new Float32Array(Q)
  for (let i = 0; i < Q; i++) d[i] = data[i * 4] > 127 ? -50 : 50
  const forward = (step) => {
    let start = step === 1 ? W + 1 : Q - W - 2
    for (let i = start; step === 1 ? i < Q - 1 : i > 0; i += step) {
      let a = i - step,
        b = i - W * step
      if (d[i] > 0)
        d[i] = min(
          d[i],
          max(0, d[a]) + 1,
          max(0, d[b]) + 1,
          max(0, d[b - step]) + 1.414,
          max(0, d[b + step]) + 1.414,
        )
      else
        d[i] = max(
          d[i],
          min(0, d[a]) - 1,
          min(0, d[b]) - 1,
          min(0, d[b - step]) - 1.414,
          min(0, d[b + step]) - 1.414,
        )
    }
  }
  forward(1)
  forward(-1)
  return d
}
export function landscape(garden) {
  let plan = shorePlan()
  plan.fillStyle = '#000'
  for (const pad of garden.pads) box(plan, pad, 1.6)
  abutments(garden, distanceField(plan.getImageData(0, 0, W, H).data), index)
  const ways = sheet(W, H)
  ways.translate(P, P)
  ways.lineCap = ways.lineJoin = 'round'
  ways.strokeStyle = '#f00'
  ways.fillStyle = '#fff'
  for (let { l, points } of garden.paths) {
    spline(ways, points, false)
    ways.lineWidth = l
    ways.stroke()
  }
  const alt = new Float32Array(Q)
  for (let { x, z, w, d, h } of garden.hills) {
    const a = max(-P, floor(x - w)),
      b = min(W - P, x + w),
      c = max(-P, floor(z - d)),
      e = min(H - P, z + d)
    for (let v = c; v < e; v++)
      for (let u = a; u < b; u++) {
        const q = ((u - x) / w) ** 2 + ((v - z) / d) ** 2
        if (q < 1) alt[index(u, v)] += h * (1 - q) ** 2
      }
  }
  plan.fillStyle = '#000'
  const flat = new Uint8Array(Q)
  for (let pad of garden.pads) {
    box(plan, pad, 1.6)
    if (pad.paved) box(ways, pad)
    const { x, z, w, d, h, a } = pad,
      c = cos(a),
      s = sin(a)
    const L = round((abs(c) * w) / 2 + (abs(s) * d) / 2 + 7),
      D = round((abs(s) * w) / 2 + (abs(c) * d) / 2 + 7)
    for (let j = round(z) - D; j <= z + D; j++)
      for (let i = round(x) - L; i <= x + L; i++) {
        const u = (i - x) * c - (j - z) * s,
          v = (i - x) * s + (j - z) * c
        const p = index(i, j),
          falloff = max(0, abs(u) - w / 2, abs(v) - d / 2)
        if (falloff <= 6) {
          const t = 1 - smooth(0.0, 6, falloff)
          alt[p] = mix(alt[p], h - ground, t)
          flat[p] = max(flat[p], t * 255)
        }
      }
  }
  // This stepped, masonry-lined pool has a flat floor below lake level and
  // sharp edges. Reopen it after rolling the flat embankments into the island.
  for (const { x, z, w, d } of garden.rectPools) {
    plan.fillStyle = '#fff'
    plan.fillRect(x - w / 2, z - d / 2, w, d)
    for (let j = z - d / 2; j <= z + d / 2; j++)
      for (let i = x - w / 2; i <= x + w / 2; i++) {
        let k = index(i, j)
        alt[k] = -1.514 - ground
        flat[k] = 255
      }
  }
  for (let { x, z, half, width, center } of garden.canals) {
    plan.fillStyle = '#fff'
    for (let i = -half; i <= half; i++) {
      const mid = z + center(i)
      plan.fillRect(x + i - 0.5, mid - width / 2, 1, width)
      for (let j = floor(mid - width / 2) - 1; j <= mid + width / 2 + 1; j++) {
        const k = index(x + i, j)
        flat[k] = 255
        alt[k] = -1.44 - ground
      }
    }
  }
  for (let { x, z, rx, rz, a } of garden.inlets) {
    const r = max(rx, rz) + 4,
      ca = cos(a),
      sa = sin(a)
    plan.fillStyle = '#fff'
    for (let j = floor(z - r); j < z + r; j++)
      for (let i = floor(x - r); i < x + r; i++) {
        const u = ((i - x) * ca - (j - z) * sa) / rx,
          v = ((i - x) * sa + (j - z) * ca) / rz
        const k = index(i, j)
        const dist = (1 - sqrt(u * u + v * v)) * min(rx, rz) + (n2(i * 0.27, j * 0.27) - 0.5) * 1.4
        if (dist < -2.31) continue
        if (dist > 0) plan.fillRect(i, j, 1, 1)
        const cut = -1.56 + 3.04 * smooth(-2.3, 2.3, dist)
        if (flat[k] === 0) alt[k] = 0
        alt[k] = min(alt[k], -ground - cut)
        flat[k] = 255
      }
  }
  const raster = plan.getImageData(0, 0, W, H).data
  const shore = distanceField(raster),
    pathData = ways.getImageData(0, 0, W, H).data
  ways.fillStyle = '#fff'
  for (let obj of garden.reserved) box(ways, obj, 1.38)
  const mask = ways.getImageData(0, 0, W, H).data
  const raw = new Uint8Array(Q * 4),
    free = new Uint8Array(Q)
  for (let z = 0, k = 0; z < H; z++)
    for (let x = 0; x < W; x++, k++) {
      let d = shore[k],
        j = k * 4,
        weight = flat[k] / 255
      const edge = smooth(0, 10, d)
      if (d < 6 && d > -6 && weight < 0.9) d += (n2(x / 3.4, z / 3.4) - 0.5) * 2.33
      const l = n2(x * 0.035, z * 0.035),
        m = n2(x * 0.162, z * 0.162)
      const t = alt[k]
      let upland = t * (0.86 + 0.245 * l + 0.168 * (m - 0.4)) + (l * 0.962 + m * 0.377 - 0.48) * edge
      let normal = ground + upland * (1 - pathData[j] * 0.0009)
      alt[k] = mix(d > 0 ? normal * smooth(-1.3, 4.73, d) : max(-3.55, d * 0.664), t + ground, weight)
      if (mask[j + 3] < 23 && d > 1) free[k] = 1
      raw[j] = pathData[j + 3]
      raw[j + 1] = 255
      raw[j + 2] = pathData[j+3] ? pathData[j+1] : 255 * clamp((t - 2) * 0.056) * smooth(0.39, 0.89, m)
      raw[j + 3] = 255 * smooth(-0.86, 8.7, -d)
    }
  for (const {x,z,r,above} of garden.grades||[]){
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
      const d=i*i+j*j
      if(d>r*r)continue
      const k=index(i+x,j+z)
      alt[k]=ground+above(i,j)
    }
  }
  const land = new T.DataTexture(raw, W, H)
  land.magFilter = T.LinearFilter
  land.minFilter = T.LinearMipmapLinearFilter
  land.generateMipmaps = true
  land.needsUpdate = true
  function height(x, z) {
    // Match the two triangles in the full-resolution terrain cell, including
    // its (NW, SE) diagonal. A bilinear lookup can float above a steep bank.
    const i = floor(x / 2) * 2,
      j = floor(z / 2) * 2,
      p = index(i, j)
    const u = (x - i) / 2,
      v = (z - j) / 2
    return v > u
      ? alt[p] * (1 - v) + alt[p + 2 * W] * (v - u) + alt[p + 2 * W + 2] * u
      : alt[p] * (1 - u) + alt[p + 2] * (u - v) + alt[p + 2 * W + 2] * v
  }
  function shade(x, z, r, strength = 0.57) {
    let m = round(r + 0.5)
    if (x < 0 || z < 0 || x > 2400 || z > 1810) return
    for (let j = -m; j <= m; j++)
      for (let i = -m; i <= m; i++) {
        let d = (j * j + i * i) / (r * r)
        if (d < 1) {
          let k = index(round(x) + i, round(z) + j) * 4 + 1
          raw[k] *= 1 - strength * (1 - d) ** 2
        }
      }
  }
  for (let { x, z, w, d, c, s } of garden.blocks) {
    const L = round((abs(c) * w) / 2 + (abs(s) * d) / 2 + 3),
      D = round((abs(s) * w) / 2 + (abs(c) * d) / 2 + 3)
    for (let j = -D; j <= D; j++)
      for (let i = -L; i <= L; i++) {
        const u = abs(i * c - j * s) - w / 2,
          v = abs(i * s + j * c) - d / 2,
          t = max(u, v)
        if (t < 3) raw[4 * index(round(x) + i, round(z) + j) + 1] *= 0.32 + 0.68 * smooth(-0.5, 3, t)
      }
  }
  const result = {
    height,
    plan: plan.canvas,
    land,
    shade,
    alt,
    index,
    open: (x, z) => free[index(x, z)],
    distance: (x, z) => shore[index(x, z)],
  }
  garden.terrain = result
  walkways(garden,result)
  return result
}

export function addTerrain({ alt, index }, light) {
  const tiles = []
  for (let z = -P; z < H - P; z += 128)
    for (let x = -P; x < W - P; x += 128) {
      const w = 128,
        d = min(128, H - P - z),
        N = w / 2 + 1,
        M = d / 2 + 1,
        count = N * M
      const p = new Float32Array(count * 3),
        n = new Int8Array(count * 3)
      const c = new Uint8Array(count * 4).fill(255),
        t = new Uint8Array(count * 3)
      const full = [],
        coarse = []
      let j = 0
      for (let b = 0; b < M; b++)
        for (let a = 0; a < N; a++, j++) {
          const X = x + a * 2,
            Z = z + b * 2
          const k = index(X, Z)
          p[j * 3] = X
          p[j * 3 + 1] = alt[k]
          p[j * 3 + 2] = Z
          let dx = (alt[k - 2] || 0) - (alt[k + 2] || 0),
            dz = (alt[k - 2 * W] || 0) - (alt[k + 2 * W] || 0)
          const l = 127 / sqrt(dx * dx + dz * dz + 16)
          n[j * 3] = dx * l
          n[j * 3 + 1] = 4 * l
          n[j * 3 + 2] = dz * l
          t[j * 3 + 2] = 20
          if (a && b && max(alt[k], alt[k - 2], alt[k - 2 * W], alt[k - W * 2 - 2]) > -0.33)
            full.push(j - N - 1, j - 1, j, j - N - 1, j, j - N)
          if (a && b && a % 2 === 0 && b % 2 === 0)
            coarse.push(j - 2 * N - 2, j - 2, j, j - 2 * N - 2, j, j - 2 * N)
        }
      if (!full.length) continue
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.BufferAttribute(p, 3))
      geo.setAttribute('normal', new T.BufferAttribute(n, 3, true))
      geo.setAttribute('pigment', new T.BufferAttribute(c, 4, true))
      geo.setAttribute('skin', new T.BufferAttribute(t, 3))
      geo.setIndex(full.concat(coarse))
      geo.setDrawRange(0, full.length)
      const mesh = new T.Mesh(fixedGeometry(geo), light.ground)
      light.scene.add(mesh)
      tiles.push({ mesh, x: x + 64, z: z + 64, l0: full.length, l1: coarse.length })
    }
  return (camera) => {
    for (let { mesh, x, z, l0, l1 } of tiles) {
      let d = (x - camera.x) ** 2 + (z - camera.z) ** 2
      mesh.visible = d < 1740000 || camera.y > 126
      if (d > 200000 || camera.y > 230) mesh.geometry.setDrawRange(l0, l1)
      else mesh.geometry.setDrawRange(0, l0)
    }
  }
}
