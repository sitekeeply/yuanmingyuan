import * as T from 'three'
import { Draft } from './mesh.js'
import { ground as Y } from './world.js'
import { sin, cos, hypot, TAU, n2, round, random, tint } from './math.js'
import { Grass, Rock } from './surfaces.js'

// Raised bunds separate the cultivated plots. The base layer still reads as
// an agricultural pattern from an aerial view when blades are culled.
export function field(w, x, z, width, depth) {
  w.flat(x, z, width, depth, Y, 0, false)
  const count = Math.max(2, round(width / 15)),
    size = width / count
  w.fields.push({ x, z, width, depth, count, size })
  w.draw(x, Y + 0.018, z, 0, (g) => {
    for (let i = 0; i < count; i++) {
      const c = -width / 2 + (i + 0.5) * size
      g.box(c, -0.039, 0, size - 0.481, 0.103, depth, i % 2 ? 0xa6a040 : 0xb2a241, Grass)
      g.box(c - size / 2, 0.039, 0, 0.502, 0.151, depth, 0x907d4c, Rock)
      if (!g.far)
        for (let k = 0; k < 16; k++) {
          const row = c + size * ((k + 0.5) / 16 - 0.5)
          g.box(row, 0.167, 0, size * 0.056, 0.321, depth - 0.51, i % 2 ? 0x9b9d38 : 0xb4ad3d, Grass)
        }
    }
    g.box(width / 2, 0.039, 0, 0.502, 0.151, depth, 0x907d4c, Rock)
    for (let s of [-1, 1]) g.box(0, 0.04, (s * depth) / 2, width + 0.477, 0.177, 0.54, 0x8d784c, Rock)
  })
}

function stalks(near) {
  const g = new Draft(),
    rng = random(863)
  for (let i = 0; i < (near ? 13 : 6); i++) {
    const a = i * 2.39996,
      bend = 0.12 + rng() * 0.191,
      height = 0.419 + rng() * 0.524
    const width = near ? 0.024 + rng() * 0.027 : 0.089
    const leaf = tint(i % 3 ? 0xacaf3d : 0x76902d, 0.762 + 0.354 * rng())
    g.at(0.097 * cos(a), 0, 0.097 * sin(a), a, () => {
      g.patch(
        1,
        near ? 4 : 2,
        (u, v) => [(u - 0.5) * width * (1 - v ** 3), v * height - 0.21 * v ** 5, v ** 2 * bend],
        leaf,
        0,
        1,
        1,
        (_u, v) => 0.572 + 0.418 * v,
      )
    })
  }
  for (let j = 0; j < (near ? 4 : 2); j++) {
    const d = rng() * 0.2 - 0.1,
      h = 0.806 + rng() * 0.246
    const point = (t) => [
      d + 0.035 * t + 0.328 * t * t,
      h * (t - 0.27 * t ** 5),
      0.137 * j - 0.18 + t * t * 0.076,
    ]
    g.rod(point(0), point(0.7), 0.012, 0.009, 0x91a333, 4)
    for (let k = 0; k < (near ? 5 : 2); k++) {
      const t = 0.7 + (k * 0.3) / (near ? 5 : 2),
        u = t + 0.3 / (near ? 5 : 2)
      g.rod(point(t), point(u), near ? 0.014 : 0.029, near ? 0.011 : 0.023, 0xd9bb49, 4)
      if (near) {
        const [x, y, z] = point(t)
        for (let s of [-1, 1])
          g.rod([x, y + 0.011, z], [x + 0.013, y - 0.057, z + 0.021 * s], 0.012, 0.004, 0xe2b455, 4)
      }
    }
  }
  return g.geometry()
}

export function rice(w, light, mobile) {
  const rng = random(6139)
  const rows = w.fields.map(({ x, z, width, depth, size, count }) => {
    const crop = []
    for (let i = 0; i < count; i++)
      for (let u = 0.44; u < size - 0.24; u += 0.436) {
        for (let v = 0.398; v < depth - 0.27; v += 0.395) {
          const px = x - width / 2 + i * size + u + 0.09 * (rng() - 0.5),
            pz = z - depth / 2 + v + 0.1 * (rng() - 0.5)
          const h = 0.786 + rng() * 0.212 + 0.224 * n2(px * 0.22, pz * 0.23)
          crop.push({ px, pz, h, a: rng() * TAU })
        }
      }
    return { x, z, r: hypot(width, depth) * 0.5, crop }
  })
  const shader = new T.ShaderMaterial({
    uniforms: light.uniforms,
    side: T.DoubleSide,
    defines: { PADDY: 1 },
    vertexShader: light.surface.vertexShader,
    fragmentShader: light.surface.fragmentShader,
  })
  const meshes = [true, false].map((near) => {
    const item = new T.InstancedMesh(stalks(near), shader, near ? 2600 : 5300)
    item.name = '御稻'
    item.layers.set(2)
    item.instanceMatrix.setUsage(T.DynamicDrawUsage)
    item.frustumCulled = false
    light.scene.add(item)
    return item
  })
  const last = new T.Vector3(-1000, 0, 0),
    model = new T.Object3D()
  const limit = mobile ? 8 : 11,
    max = mobile ? 44 : 55
  return (p) => {
    if (last.distanceToSquared(p) < 1.22) return
    last.copy(p)
    for (let mesh of meshes) mesh.count = 0
    for (let { x, z, r, crop } of rows) {
      if (hypot(x - p.x, p.y - Y, z - p.z) > r + max) continue
      for (let { px, pz, h, a } of crop) {
        let d2 = (px - p.x) ** 2 + (pz - p.z) ** 2 + (p.y - Y) ** 2
        if (d2 > max * max) continue
        const near = d2 < limit * limit
        if (!near && a > 1.281) continue
        const item = meshes[near ? 0 : 1]
        if (item.count >= item.instanceMatrix.count) continue
        model.position.set(px, Y + 0.014, pz)
        model.rotation.y = a
        model.scale.set(near ? 1 : 2.661, h, near ? 1 : 2.613)
        model.updateMatrix()
        item.setMatrixAt(item.count++, model.matrix)
      }
    }
    for (let mesh of meshes) {
      mesh.visible = mesh.count > 0
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true
    }
  }
}
