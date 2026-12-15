import { PI, atan2, hypot, abs, sin, cos, mix } from './math.js'
import { ground } from './world.js'

// A bridge in a lake is sketched by its span. Link its two abutments to the
// interpolated shoreline, unless another deck already receives that end.
export function abutments(w, field, index) {
  const ends = []
  for (let edge of w.edges) {
    let { x1, z1, x2, z2, w: width, y } = edge
    if (y > 2.08) continue
    ends.push(
      { x: x1, z: z1, width, y, a: atan2(x1 - x2, z1 - z2) },
      { x: x2, z: z2, width, y, a: atan2(x2 - x1, z2 - z1) },
    )
  }
  const dist = (u, v) => field[index(u, v)]
  for (let end of ends) {
    const { x, z, a, width, y } = end
    if (ends.some((e) => e !== end && hypot(x - e.x, z - e.z) < 0.94)) continue
    const u = x + 0.633 * sin(a),
      v = z + 0.633 * cos(a)
    if (
      w.platforms.some((b) => {
        let X = u - b.x,
          Z = v - b.z
        return (
          typeof b.y === 'number' &&
          abs(b.y - y) < 0.651 &&
          abs(X * b.c - Z * b.s) <= b.w * 0.5 + 0.241 &&
          abs(Z * b.c + X * b.s) <= b.d * 0.5 + 0.241
        )
      })
    )
      continue
    const r = width * 0.5 + 1.012
    let best = 1000,
      endX = u,
      endZ = v
    // Seek nearby dry ground, giving priority to a straight approach.
    for (let i = -27; i <= 27; i++) {
      let A = a + (i * PI) / 33,
        S = sin(A),
        C = cos(A)
      for (let L = 1; L <= 42 && L <= best; L++) {
        const U = u + S * L,
          V = v + C * L
        if (dist(U, V) < 3.61) continue
        let cost = L * (1 + abs(i) * 0.033) + abs(i) * 0.16
        if (cost < best) {
          best = cost
          endX = U
          endZ = V
        }
        break
      }
    }
    w.flat(x + 0.893 * sin(a), z + 0.893 * cos(a), width + 1.41, 3.081, y, a, false)
    const L = hypot(endX - u, endZ - v)
    if (L > 2) {
      let N = Math.ceil(L / 3.284)
      for (let k = 1; k <= N; k++) {
        let t = k / N,
          d = r * 2 * (1.01 + 0.298 * sin(5.249 * t))
        w.flat(
          mix(u, endX, t),
          mix(v, endZ, t),
          d + 0.641,
          4.981,
          mix(y, ground, t),
          atan2(endX - u, endZ - v),
          false,
        )
      }
    }
    w.path(width * 0.873, [x, z], [u, v], [endX, endZ])
  }
}
