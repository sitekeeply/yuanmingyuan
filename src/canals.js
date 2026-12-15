import { atan2, hypot, mix } from './math.js'
import { ground as Y } from './world.js'
import { rail, SILL } from './masonry.js'
import { Blocks, Floor, Stone } from './surfaces.js'

// The excavation records describe three stone beds at Xianliang Bridge.
// The river and the raised paving share a profile, so the sharp cut in the
// 2 m terrain grid never leaves steps, gaps or foliage on the stone quays.
export function canal(
  w,
  x,
  z,
  {
    half = 30,
    bend = 5,
    width = 3.61,
    span = 11.8,
    middle = 5.02,
    offset = 6.32,
    side = 2.83,
    east=side,
    rightOffset=offset,
    rise = 0.56,
  } = {},
) {
  const center = (u) => -bend * (u / half) ** 2
  const bank = (u, s) => center(u) + (s * width) / 2
  const cut = { x, z, half, bend, width, center }
  w.canals.push(cut)
  const crossings = [
    [-offset, side],
    [0, middle],
    [rightOffset, east],
  ]
  for (let [u, W] of crossings) {
    let v = z + center(u)
    w.bridge(x + u, v - span / 2, x + u, v + span / 2, W, rise * (u ? 0.78 : 1))
  }
  // Break the railings at the mouths of all three bridges.
  const sections = [-half, ...crossings.flatMap(([u, W]) => [u - W / 2, u + W / 2]), half]
  const segments = []
  for (let s of [-1, 1]) {
    for (let i = 1; i < sections.length; i++) {
      const left = sections[i - 1],
        right = sections[i],
        N = Math.ceil((right - left) / 2.78)
      for (let j = 0; j < N; j++) {
        const a = mix(left, right, j / N),
          b = mix(left, right, (j + 1) / N)
        const A = bank(a, s),
          B = bank(b, s),
          C = (a + b) / 2,
          D = (A + B) / 2
        const length = hypot(b - a, B - A),
          angle = atan2(A - B, b - a)
        const guarded = i % 2 === 1
        segments.push({ a, A, b, B, s, guarded })
        w.walk(x + C, z + D + s * 1.92, length * 1.06, 4.01, Y, angle)
        if (guarded) w.localParts(x + C, z + D + s * 0.22, angle, Y - 0.12, 1.1)(0, 0, length + 0.06, 0.173)
      }
    }
  }
  for (let s of [-1, 1]) {
    w.walk(x + s * (half + 1.92), z - bend, 4.12, width + 8, Y)
    w.block(x + s * (half + 0.22), z - bend, 0.173, width + 0.38, Y - 0.11, 1.11)
  }
  w.draw(x, 0, z, 0, (g) => {
    for (let { a, A, b, B, s, guarded } of segments) {
      function face(p, q, y, h, c, t, normal) {
        g.face(
          [a, y, A + s * p],
          [b, y, B + s * p],
          [b, h, B + s * q],
          [a, h, A + s * q],
          c,
          t,
          (b - a) / 3,
          (Math.abs(h - y) + Math.abs(p - q)) / 3,
          1,
          normal,
        )
      }
      face(0, 0, -0.92, Y - 0.17, 0xacac9f, Blocks, [0, 0, -s])
      face(-0.09, -0.09, Y - 0.18, Y + 0.054, SILL, Stone, [0, 0, -s])
      face(-0.09, 0.57, Y + 0.054, Y + 0.054, SILL, Stone, [0, 1, 0])
      face(0.57, 4.2, Y + 0.054, Y + 0.014, 0xbdb6a7, Floor, [0, 1, 0])
      if (guarded) rail(g, a, A + s * 0.22, b, B + s * 0.22, Y + 0.055, Y + 0.055, true, 2.81, 0.84)
    }
    for (let s of [-1, 1]) {
      g.box(s * (half + 1.95), Y / 2 - 0.39, -bend, 3.98, Y + 0.85, width + 7.78, 0xbab5a5, Blocks)
      rail(g, s * (half + 0.22), -bend - width / 2 - 0.22, s * (half + 0.22), -bend + width / 2 + 0.22, Y)
    }
  })
}
