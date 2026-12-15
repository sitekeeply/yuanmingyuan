import * as T from 'three'
import { TAU, sin, cos, hypot } from './math.js'
import { Draft } from './mesh.js'
import { rail } from './masonry.js'
import { ground as Y } from './world.js'
import { scholarStone } from './fishpond.js'
import * as S from './surfaces.js'

// Shuimu Mingse. The surviving text identifies a three-bay water-powered
// feather-fan room. These exposed shafts are a visual interpretation.
const wood = 0x8b502d,
  iron = 0x544033,
  brass = 0xe0af56
const ox = 611,
  oz = 407,
  deck = 2.043,
  waterY = 1.057,
  fanY = 4.062
const half = 4.593,
  rotorZ = 411.882

export function fanHouse(w) {
  w.flat(ox, 409, 46, 26, Y, 0, false)
  w.rectPools.push({ x: 611, z: 420, w: 18, d: 20 })
  // The channel feeds out into the existing river. The two side galleries
  // and approach bridge leave the wheels and water visible from the banks.
  w.platform(ox, oz, 15.773, 7.927, deck)
  w.hall(
    ox,
    oz,
    {
      w: 13.779,
      d: 6.44,
      h: 4.648,
      bays: 3,
      style: 'juan',
      label: '水木明瑟',
      open: true,
      lanterns: true,
      brackets: true,
      base: 0,
      wood: 0x893923,
      over: 1.427,
    },
    0,
    deck,
  )
  w.platform(ox, 415.94, 3.864, 10.028, deck)
  w.steps(ox, 420.941, 3.866, deck, Y, 1.712)
  w.platform(ox, 423.691, 4.56, 2.136, Y)
  w.platform(ox, 426.19, 8.714, 3.338, Y)
  w.steps(ox, 427.858, 5.681, Y, -0.078, 2.971, 0, true, 8)
  w.steps(ox, 403.054, 4.07, deck, Y, 1.911, Math.PI)
  w.path(3.616, [611, 405], [611, 396], [611, 384])
  w.gallery(611, 402, 611, 385, { w: 2.59, railings: false })
  for (const s of [-1, 1]) {
    w.platform(ox + s * 10.316, 416.5, 2.637, 15.571, Y)
    w.platform(ox + s * 6.51, 424.31, 9.21, 3.289, Y)
    w.bridge(ox + s * 1.789, 418.5, ox + s * 9.23, 418.5, 2.28, 0.248, 1, true, deck)
    // Each side deck descends to the level of the garden path.
    w.platform(ox + s * 10.33, 418.5, 2.478, 2.876, deck)
    w.steps(ox + s * 10.33, 417.064, 2.473, deck, Y, 1.321, Math.PI)
    w.steps(ox + s * 10.33, 419.934, 2.473, deck, Y, 1.321)
    w.tree(ox + s * 15.72, 412.74, s < 0 ? 'willow' : 'elm', s < 0 ? 9.9 : 10.46)
    w.tree(ox + s * 13.73, 414.98, 'shrub', 2.69)
    w.tree(ox + s * 13.671, 402.08, 'bamboo', 7.411)
    w.tree(ox + s * 11.669, 402.59, 'bamboo', 6.54)
    w.lotus(ox + s * 9.67, 430.67, 3.2, 3.34, 41)
    const u = half * s
    w.block(ox + u, oz + 1.982, 2.587, 0.864, deck, 3.59)
    w.block(ox + u, rotorZ, 2.87, 1.59, waterY, 4.7)
    w.draw(ox, 0, oz, 0, (g) => {
      const z = rotorZ - oz
      const postColor = 0x83412a
      for (let a of [-1, 1]) {
        const x = u + a * 1.664
        g.box(x, 2.168, z, 0.221, 5.314, 0.29, postColor, S.Wood)
        g.box(x, 0.256, z, 0.339, 1.036, 0.444, 0x898073, S.Blocks)
      }
      g.box(u, fanY + 0.572, z, 3.776, 0.199, 0.444, postColor, S.Wood)
      g.box(u, fanY + 0.32, z, 0.26, 0.562, 0.337, wood, S.Wood)
      g.rod([u, fanY, 1.6], [u, fanY, z + 0.269], 0.081, 0.081, iron, 10, S.Wood)
      if (!g.far) {
        for (let dir of [-1, 1]) {
          g.rod(
            [u + 0.31 * dir, waterY, z + 0.389],
            [u + 0.128 * dir, fanY, z + 0.389],
            0.032,
            0.032,
            0x75492d,
            7,
            S.Wood,
          )
          g.rod(
            [u + 1.65 * dir, fanY - 0.369, z],
            [u + 0.814 * dir, fanY + 0.541, z],
            0.079,
            0.081,
            wood,
            6,
            S.Wood,
          )
        }
        for (let [y, r] of [
          [waterY, 0.314],
          [fanY, 0.137],
        ]) {
          g.rod([u, y, z + 0.316], [u, y, z + 0.433], r, r, iron, 16, S.Wood)
          g.orb(u, y, z + 0.44, r * 0.54, r * 0.54, 0.055, brass, S.Bronze, 8, 5)
        }
      }
      rail(g, 1.91 * s, 4.074, 1.91 * s, 10.34, deck, deck, false)
      rail(g, 7.806 * s, 3.912, 7.806 * s, -3.95, deck, deck, false)
      rail(g, 7.776 * s, 3.759, 2.04 * s, 3.759, deck, deck, false)
      rail(g, 9.39 * s, 4.423, 9.39 * s, 9.787, Y, Y, true)
      if (!g.far) scholarStone(g, s * 12.73, Y, 6.937, 2.356, s + 237, s * 0.38)
    })
  }
}

function wheel() {
  const g = new Draft(),
    N = 16
  for (let i = 0; i < N; i++) {
    const a = (i * TAU) / N,
      b = ((i + 1) * TAU) / N
    const point = (r, t, z) => [r * cos(t), r * sin(t), z]
    for (let s of [-1, 1]) {
      for (let r of [1.084, 1.296]) {
        g.rod(point(r, a, s * 0.282), point(r, b, s * 0.282), 0.052, 0.052, wood, 5, S.Wood)
      }
      if (i % 2 === 0)
        g.rod(point(0.112, a, 0.274 * s), point(1.31, a, 0.274 * s), 0.052, 0.076, wood, 6, S.Wood)
      g.orb(...point(1.282, a, s * 0.316), 0.039, 0.039, 0.034, brass, S.Bronze, 5, 4)
    }
    const p = (t) => [point(1.081, a - 0.111, t), point(1.371, a, t)]
    g.face(...p(0.331), ...p(-0.331).reverse(), 0xae6a37, S.Wood, 0.21, 0.62)
    g.rod(point(1.365, a, -0.314), point(1.365, a, 0.314), 0.022, 0.022, 0xad6b3a, 5, S.Wood)
  }
  g.rod([0, 0, -0.436], [0, 0, 0.375], 0.19, 0.183, iron, 14, S.Wood)
  return g.geometry()
}
function fan() {
  const g = new Draft()
  for (let i = 0; i < 7; i++) {
    let a = (i * TAU) / 7
    for (let j of [-1, 0, 1]) {
      const angle = a + 0.128 * j,
        r = j === 0 ? 1.222 : 1.144
      const pos = (s, t) => {
        const d = 0.213 + r * t,
          w = 0.159 * s * Math.pow(Math.max(0, sin(t * Math.PI)), 0.643)
        return [
          d * cos(angle) - w * sin(angle),
          d * sin(angle) + w * cos(angle),
          0.036 * sin(t * 2.68) + w * 0.676 + 0.018 * j,
        ]
      }
      g.patch(4, 10, (u, v) => pos(u * 2 - 1, v), j === 0 ? 0xf0dfb6 : 0xe1c594, 0)
      for (let k = 1; k <= 6; k++) g.rod(pos(0, (k - 1) / 6), pos(0, k / 6), 0.012, 0.01, 0xbc8242, 5, S.Wood)
      if (j === 0) {
        let [x, y, z] = pos(0, 0.782)
        g.orb(x, y, z + 0.009, 0.117, 0.117, 0.044, 0x407a67, 0, 10, 5)
        g.orb(x, y, z + 0.043, 0.059, 0.059, 0.019, 0x17535b, 0, 8, 4)
      }
    }
    g.rod([0, 0, 0], [0.573 * cos(a), 0.573 * sin(a), 0], 0.029, 0.02, wood, 6, S.Wood)
  }
  g.orb(0, 0, 0, 0.297, 0.297, 0.14, 0x763915, S.Coating)
  g.orb(0, 0, 0.09, 0.207, 0.207, 0.089, brass, S.Bronze)
  return g.geometry()
}

export function waterFans(light) {
  const parts = []
  for (let [geometry, height, z, speed] of [
    [wheel(), waterY, rotorZ, 0.616],
    [fan(), fanY, 408.97, 1.441],
  ]) {
    for (let s of [-1, 1]) {
      const m = new T.Mesh(geometry, light.surface)
      m.position.set(ox + s * half, height, z)
      m.layers.set(2)
      light.scene.add(m)
      parts.push({ m, speed, offset: 0.41 * s })
    }
  }
  return (p, t) => {
    const visible = hypot(p.x - ox, p.y, p.z - oz) < 174
    for (let { m, speed, offset } of parts) {
      m.visible = visible
      if (visible) m.rotation.z = t * speed + offset
    }
  }
}
