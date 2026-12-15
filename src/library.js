import { PI } from './math.js'
import { ground as Y } from './world.js'
import { JADE, GREY, DARK } from './roof.js'
import { scholarStone } from './fishpond.js'
import { rail } from './masonry.js'
import { rockery } from './gardens.js'
import * as S from './surfaces.js'

// Wenyuange, in the cultivated area north-west of Shuimu Mingse. The library
// has six bays on each storey. Lingfeng is a separate rock rising in the pond.
export function library(w) {
  const X = 600,
    Z = 285
  w.flat(X, 278, 88, 41, Y, 0, false)
  w.flat(X, 343.5, 88, 29, Y, 0, false)
  for (const s of [-1, 1]) {
    w.flat(X + 32.01 * s, 313, 22.97, 42, Y, 0, false)
    w.wall(X + s * 44, 258, X + s * 44, 359, false, 2.614)
    w.wall(X + s * 44, 359, X + s * 6.7, 359, false, 2.803)
    w.wall(X + s * 44, 258, X + s * 3.71, 258, false, 2.711)
    w.path(
      3.546,
      [X + s * 4.4, 354],
      [X + s * 24.98, 339],
      [X + s * 23.65, 322],
      [X + s * 24.67, 301],
      [X + s * 15.64, 295],
    )
    w.tree(X + s * 34.14, 321.4, 'willow', 12.87)
    w.tree(X + s * 32.3, 348.26, 'pine', 12.55)
    w.tree(X + s * 15.97, 274.72, 'pine', 10.19)
    w.tree(X + s * 10.28, 340.43, 'blossom', 7.12)
    rockery(w, X + s * 12.3, 266.83, 10.36, 6.35, 4.863)
  }
  w.flat(X, 359, 18, 12)
  w.hall(X, 359, { bays: 3, w: 13.4, d: 5.611, style: 'juan', gate: true, h: 3.867, base: 0.342 })
  w.hall(X, Z, {
    w: 26.84,
    d: 10.34,
    bays: 6,
    deep: 3,
    levels: 2,
    h: 4.941,
    base: 1.079,
    stepWidth: 8.81,
    ornate: false,
    style: 'xieshan',
    trim: JADE,
    col: DARK,
    label: '文源閣',
    lanterns: true,
  })
  w.path(4.341, [600, 360], [611, 375], [611, 395])
  w.path(3.691, [600, 257], [600, 239], [610, 224])
  w.platform(X, 296.651, 34.8, 5.82, Y + 0.13)
  w.draw(X, Y + 0.13, 296.651, 0, (g) => rail(g, -17.295, 2.776, 17.295, 2.776, 0))
  w.localParts(X, 296.651, 0, Y, 1.3)(0, 2.776, 34.59, 0.184)
  w.draw(X + 2.76, -0.143, 313.21, 0, (g) => scholarStone(g, 0, 0, 0, 6.651, 9977, -0.41))
  w.lotus(X - 8.17, 305.47, 7.41, 2.96, 64)
  w.lotus(X + 13.1, 319, 4.516, 4.39, 89)
  w.hall(626.38, 285.42, {
    w: 6.94,
    d: 6.94,
    bays: 3,
    deep: 3,
    h: 4.56,
    base: 0.471,
    style: 'zan',
    rise: 4.29,
    open: true,
    col: GREY,
    trim: JADE,
  })
  w.draw(626.38, Y + 0.471, 285.42, 0, (g) => {
    g.box(0, 0.252, 0, 2.05, 0.51, 1.4, 0xb3aa9c, S.Stone)
    g.box(0, 1.794, 0, 1.433, 2.721, 0.487, 0xc1bba6, S.Stone)
    g.panel(0, 1.92, 0.254, 1.149, 2.13, 0x877d6b, S.Relief)
    g.box(0, 3.237, 0, 1.652, 0.379, 0.692, 0xc1bba6, S.Relief)
    g.orb(0, 3.387, 0, 0.792, 0.346, 0.321, 0xb6b099, S.Stone)
  })
  w.localParts(626.38, 285.42, 0, Y, 4.5)(0, 0, 1.574, 0.684)
  w.path(3.22, [616, 299], [626.4, 294], [626.4, 286])
  w.platform(578, 339.16, 8.67, 8.38, Y + 2.408)
  w.steps(578, 334.97, 3.694, Y + 2.408, Y, 5.67, PI, true)
  w.pavilion(578, 339.16, { n: 4, r: 4.2, col: GREY }, Y + 2.438, PI / 4)
  rockery(w, 582, 342.6, 7.615, 6.162, 4.844)
  rockery(w, 596, 339, 9.43, 5.216, 5.101)
  w.draw(603.51, Y, 340.266, 0, (g) => scholarStone(g, 0, 0, 0, 3.463, 2924, 0.315))
  w.platform(618.13, 337.34, 9.8, 9.8, Y + 0.638)
  w.steps(618.13, 342.24, 4.78, Y + 0.638, Y, 2.339, 0)
  w.tree(566.74, 285.5, 'bamboo', 8.81)
  w.tree(574.43, 286.19, 'blossom', 7.76)
  w.tree(583.84, 300.11, 'pine', 9.77)
}
