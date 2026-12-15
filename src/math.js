export const { abs, min, max, sin, cos, sqrt, floor, round, hypot, exp, PI, atan2 } = Math
export const TAU = 2 * PI
export const clamp = (x, lo = 0, hi = 1) => min(hi, max(lo, x))
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, t) => ((t = clamp((t - a) / (b - a))), t * t * (3 - 2 * t))
export const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10)
export const deltaAngle = (a) => atan2(sin(a), cos(a))
export const rotate = (x, z, a) => [x * cos(a) + z * sin(a), z * cos(a) - x * sin(a)]
export const random = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const rng = random(45581),
  noise = new Float32Array(512 * 512).map(() => rng())
export function n2(x, z) {
  const i = floor(x),
    j = floor(z),
    s = smooth(0, 1, x - i),
    t = smooth(0, 1, z - j)
  const a = i & 511,
    b = (i + 1) & 511,
    u = (j & 511) * 512,
    v = ((j + 1) & 511) * 512
  return mix(mix(noise[u + a], noise[u + b], s), mix(noise[v + a], noise[v + b], s), t)
}
export function tint(hex, k) {
  return (
    (clamp(round((hex >> 16) * k), 0, 255) << 16) |
    (clamp(round(((hex >> 8) & 255) * k), 0, 255) << 8) |
    clamp(round((hex & 255) * k), 0, 255)
  )
}
export const unit = (x, y, z) => {
  const d = hypot(x, y, z) || 1
  return [x / d, y / d, z / d]
}
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const distance = (x, z, a, b) => hypot(x - a, z - b)
export const pointSegment = (x, z, [a, b], [c, d]) => {
  const t = clamp(((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))
  return hypot(x - mix(a, c, t), z - mix(b, d, t))
}
