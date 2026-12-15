// Stone mouldings and glazed roofs in the Xiyanglou engravings.
import {gable as pediment} from './frontispiece.js'
export {pediment}
import {pillar,vessel,gallery} from './orders.js'
export {pillar} from './orders.js'
import {windowPane} from './glass.js'
import { PI, TAU, max, min, round, cos, sin, abs, hypot, atan2, mix, tint } from './math.js'
import { Stone, Blocks, Relief, Western, Bronze, Tile, Coating, Stucco } from './surfaces.js'
import { roof, GOLD } from './roof.js'

export const milk = 0xfff2da,
  ivory = 0xe6d6b9,
  sand = 0xb9aa90,
  teal = 0x387778,
  crest = 0x50777a,
  sky = 0x355e71,
  brown = 0x764830,
  ochre = 0xaf7846
export const pair = [-1, 1]

// Rotated straight runs between two points.
export function run(g, x1, z1, x2, z2, draw) {
  g.at((x1 + x2) * 0.5, 0, (z1 + z2) * 0.5, atan2(z1 - z2, x2 - x1), () => draw(hypot(x2 - x1, z2 - z1)))
}
export function urn(g, x, y, z, h = 1, col = ivory) {
  vessel(g,x,y,z,h,col,col===GOLD||col===ochre)
}
export function balusters(g,x1,z1,x2,z2,y=0,b=y) {
  g.at(x1,y,z1,atan2(z1-z2,x2-x1),()=>gallery(g,hypot(x2-x1,z2-z1),b-y))
}
// The front band, soffit, and outside edge are all solid in a close view.
export function arch(g, x, y, z, r, h, band = 0.183, depth = 0.132, col = milk) {
  const N = g.near ? 16 : 8
  for (let s of pair) g.box(x + s * (r + band / 2), y + h * 0.5, z - depth / 2, band, h, depth, col, Stone)
  const p = (t, k, d = 0) => [x + (r + k) * cos(PI * t), y + h + (r + k) * sin(PI * t), z + d]
  g.patch(N, 1, (u, v) => p(1 - u, band * v), col, Stone, (r * PI) / 2, 0.13)
  if (!g.far) {
    for (let k of [0, band])
      g.patch(N, 1, (u, v) => p(u, k, -v * depth), ivory, Stone, (r * PI) / 2, 0.22, 1, k === band)
    g.box(x, y + h + r + 0.43 * band, z - 0.23 * depth, band * 1.929, band * 1.73, depth, milk, Stone)
  }
}
function facade(g, W, H, bays, front, omitted=0,lo = 0) {
  const B = W / bays,
    y = lo
  for (let i = 0; i < bays; i++) {
    const x = (i + 0.5) * B - W / 2
    if(Math.abs(i-(bays-1)*.5)<omitted*.5)continue
    const big = front && i * 2 === bays - 1
    const w = min(B * (big ? 0.539 : 0.426), H * 0.4)
    const s = H * (big ? 0.073 : 0.177)
    windowPane(g, x, y + s, 0, w, H * 0.832 - s, front)
    if (!g.far && g.near) {
      if (!big) g.panel(x, y + s * 0.483, 0.015, w, s * 0.69, sand, Relief, 1, 0.25)
      if (front) g.box(x, y + H * 0.862, 0.077, B * 0.63, 0.124, 0.305, milk, Stone)
    }
  }
  if (g.far) return
  for (let i = 0; i <= bays; i++) {
    if(Math.abs(i-bays*.5)<omitted*.5)continue
    const x = (i - bays / 2) * B
    if (front) pillar(g, x, y + 0.347, 0.253, H - 0.899, min(B * 0.067, 0.398))
    else g.box(x, y + H * 0.5, 0.085, 0.502, H - 0.232, 0.272, ivory, Stone)
  }
  g.box(0, y + 0.186, 0.109, W + 0.72, 0.34, 0.453, ivory, Stone)
  g.box(0, y + H - 0.553, 0.147, W + 0.91, 0.17, 0.551, milk, Stone)
  if (front && g.near) {
    for (let j = 0; j < bays * 6; j++)
      g.box(-W * 0.5 + ((j + 0.5) * B) / 6, y + H - 0.263, 0.309, 0.208, 0.246, 0.244, sand, Stone)
  }
}
// Rectangular palazzo, with a ground storey of rusticated masonry.
export function palazzo(g, W, D, H, bays, levels = 1, style = 'hip', banner = false, col = crest, sideN = 0, mask=null) {
  const h = H / levels
  for (let j = 0; j < levels; j++) {
    g.box(
      0,
      (j + 0.5) * h,
      0,
      W,
      h,
      D,
      j === 0 && levels > 1 ? 0xcbbfa8 : ivory,
      j === 0 && levels > 1 ? Blocks : Stone,
    )
    for (let i = 0; i < 4; i++) {
      if(mask?.sides?.includes(i))continue
      const front = i === 0,
        span = i % 2 ? D : W
      g.at(0, j * h, 0, i * PI * 0.5, () =>
        g.at(0, 0, (i % 2 ? W : D) * 0.5, 0, () => {
          facade(g, span, h, i % 2 ? sideN || max(2, round(D / 4.37)) : bays, front,front?mask?.front?.[j]||0:0)
        }),
      )
    }
    g.box(0, (j + 1) * h - 0.048, 0, W + 1.035, 0.315, D + 1.035, milk, Stone)
  }
  if (style !== 'flat') {
    const cap = style === 'peak'
    roof(g, W + 1.431, D + 1.431, H + 0.148, {
      col,
      trim: teal,
      style: cap ? 'zan' : 'wudian',
      rise: min(D * (cap ? 0.479 : 0.281), 6.21),
      lift: 0.269,
      edge: 0.112,
    })
  } else if (!g.far) {
    balusters(g, -W / 2, D / 2, W / 2, D / 2, H + 0.04)
    for (let s of pair) balusters(g, (s * W) / 2, -D / 2, (s * W) / 2, D / 2, H + 0.04)
  }
  if (banner) pediment(g, 0, H, D * 0.5 + 0.969, min(9.7, W * 0.976), min(3.98, H * 0.453))
  for (let s of pair) urn(g, (s * W) / 2, H + 0.13, D * 0.5 + 0.242, 1.202)
}
export function dome(g, x, y, z, r, col = crest) {
  const H = r * 0.86,
    N = g.near ? 24 : 12
  g.lathe(
    x,
    z,
    [
      [y - 0.17, r * 1.04],
      [y, r * 1.12],
      [y + H * 0.12, r * 1.065],
      [y + H * 0.43, r * 0.898],
      [y + H * 0.72, r * 0.61],
      [y + H * 0.907, r * 0.232],
      [y + H, 0],
    ],
    col,
    Tile,
    N,
  )
  if (g.far) return
  for (let j = 0; j < 8; j++) {
    const a = ((j + 0.5) * PI) / 4
    const p = (h, t) => [x + t * r * cos(a), y + h * H, z + t * r * sin(a)]
    g.pipe(
      [p(0.005, 1.121), p(0.133, 1.072), p(0.445, 0.906), p(0.745, 0.618), p(0.92, 0.231), p(1.03, 0)],
      0.087,
      ochre,
      5,
      Bronze,
    )
  }
  urn(g, x, y + H, z, 1.47, GOLD)
}
export function gazebo(g, r, h, n = 8, open = true, col = crest) {
  const B = 2 * r * sin(PI / n),
    R = r * cos(PI / n)
  if (!open) g.post(0, 0, 0, r, h, ivory, Stone, n, r, 1, true)
  for (let j = 0; j < n; j++)
    g.at(0, 0, 0, (j * TAU) / n, () => {
      if (!open) g.at(0, 0, R + 0.008, 0, () => facade(g, B, h, 1, false))
      pillar(g, B / 2, 0, R, h, r * 0.064)
      if (open && !g.far) {
        arch(g, 0, h - B * 0.65 - 0.26, R + 0.142, B * 0.413, 0.65, 0.211, 0.391)
        if (j % 2) balusters(g, -B * 0.5, R, B * 0.5, R, 0)
      }
    })
  g.lathe(
    0,
    0,
    [
      [h - 0.459, r],
      [h - 0.352, r * 1.072],
      [h, r * 1.134],
      [h, 0],
    ],
    milk,
    Stone,
    n,
  )
  dome(g, 0, h, 0, r * 1.042, col)
}
