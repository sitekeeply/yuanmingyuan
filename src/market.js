import { PI, abs, sin, cos, random, tint } from './math.js'
import { ground } from './world.js'
import { GREY, DARK, OXBLOOD, roof } from './roof.js'
import { plaque, lamp, pillar } from './buildings.js'
import { rail } from './masonry.js'
import * as S from './surfaces.js'

const shops = ['茶莊', '綢緞', '古玩', '花鋪', '筆墨', '果品', '瓷器', '書肆', '茶樓', '點心', '南貨', '扇莊']
const dyes = [0x374e5d, 0xa03827, 0x56746a, 0xca9641, 0x5a373d, 0x335059, 0xbf8d56]
const wood = 0x712f1d,
  dark = 0x533223

function jar(g, x, y, z, k, type = 0) {
  const col = type === 0 ? 0xe7dfc5 : type === 1 ? 0x466858 : 0x6c4431
  g.lathe(
    x,
    z,
    [
      [0, 0.113],
      [0.052, 0.107],
      [0.165, 0.153],
      [0.258, 0.162],
      [0.312, 0.134],
      [0.354, 0.069],
      [0.409, 0.079],
      [0.415, 0],
    ].map(([a, b]) => [a * k + y, b * k]),
    col,
    type === 0 ? S.Porcelain : S.Bronze,
    10,
  )
  if (type !== 0) g.post(x, y + 0.404 * k, z, 0.085 * k, 0.033 * k, 0xd5b57e, S.Wood, 9, 0.093 * k, 1, true)
}

function counter(g, width, t, rng) {
  const W = width * 0.5
  g.box(0, 0.471, 0, width, 0.933, 0.881, wood, S.Wood)
  g.box(0, 0.941, 0, width + 0.129, 0.097, 0.995, 0x925837, S.Wood)
  g.box(0, 0.169, 0.426, width + 0.06, 0.182, 0.113, dark, S.Coating)
  if (g.far) return
  const bays = Math.max(3, Math.floor(width / 1.071))
  for (let i = 0; i < bays; i++) {
    let x = -W + (width * (i + 0.5)) / bays
    g.panel(x, 0.521, 0.445, width / bays - 0.153, 0.533, 0xa46c42, S.Relief, 0.5, 0.3)
    if (!g.near) continue
    let kind = t % 4
    if (kind === 1 && t !== 1) {
      const color = t === 5 ? (i % 2 ? 0xedaa35 : 0xcc512d) : t === 9 ? 0xe4b97b : 0x60973d
      g.lathe(
        x,
        0,
        [
          [0.983, 0.235],
          [1.166, 0.352],
          [1.205, 0.357],
          [1.213, 0.31],
          [1.161, 0],
        ],
        0xcb9252,
        S.Wood,
        10,
      )
      for (let j = 0; j < 20; j++) {
        let a = j * 2.399,
          r = Math.sqrt(j / 20) * 0.31
        g.orb(
          x + cos(a) * r,
          1.334 - 0.136 * (j / 20),
          sin(a) * r,
          0.071,
          0.069,
          0.067,
          tint(color, 0.81 + 0.37 * rng()),
          0,
          6,
          4,
        )
      }
    } else if (t === 1 || t === 7 || t === 4 || t === 11) {
      for (let j = 0; j < 3 + (i % 2); j++) {
        const silk = t === 1 || t === 11,
          c = silk ? dyes[(t + j + i) % dyes.length] : j % 2 ? 0x263b4b : 0xe4c98c
        g.box(x + j * 0.021, 1.031 + j * 0.078, 0, 0.65 - j * 0.029, 0.079, 0.582, c, silk ? S.Cloth : S.Wood)
        g.box(x + 0.164, 1.037 + j * 0.078, 0.293, 0.078, 0.077, 0.01, 0xdab885)
      }
    } else {
      for (let j of [-1, 1])
        jar(g, x + j * 0.215, 0.984, 0.084 * j, 0.671 + 0.531 * rng(), t === 6 ? 0 : (i + t) % 3)
    }
  }
}

function shop(g, W, D, t, seed, up, bays) {
  let rng = random(seed),
    A = W / 2,
    B = D / 2,
    bay = W / bays,
    h = 3.8 + rng() * 0.433
  const painted = t % 3 === 0,
    post = painted ? OXBLOOD : wood,
    choice = dyes[(t + seed) % dyes.length]
  const boards = seed % 3 === 0 ? 0x906247 : 0x734735,
    plaster = t % 2 ? 0xd9c5a5 : 0xd8c9b7
  const cap = up ? DARK : GREY
  g.box(0, h * 0.5, -B + 0.167, W, h, 0.318, plaster, S.Stucco)
  g.box(0, h - 0.138, 0, W, 0.21, D, dark, S.Wood)
  for (const s of [-1, 1]) {
    g.box(s * (A - 0.133), h * 0.5, 0, 0.271, h, D, plaster, S.Stucco)
    g.box(s * (A - 0.133), 0.278, 0, 0.301, 0.581, D, 0x827d70, S.Brick)
  }
  for (let i = 0; i <= bays; i++) {
    let x = bay * i - A
    pillar(g, x, B, h - 0.36, 0.13, post)
    if (i === bays) continue
    const mid = x + bay / 2
    if (g.far || (i === 0 && seed % 3 === 0) || (i === bays - 1 && seed % 4 === 1)) {
      g.box(mid, (h - 0.5) / 2, B - 0.166, bay, h - 0.5, 0.134, boards, S.Wood)
      if (!g.far) g.panel(mid, h * 0.534, B - 0.09, bay - 0.173, h * 0.53, 0xfce1b7, S.Window)
    } else {
      g.panel(mid, h * 0.532, -B + 0.341, bay - 0.24, h * 0.729, 0xffdb9a, S.Window, 1, 1, 0.72)
      g.box(mid, 0.356, -B + 0.624, bay - 0.084, 0.76, 0.51, dark, S.Wood)
      for (let j = 0; j < 3; j++)
        g.box(mid, 0.791 + j * 0.64, -B + 0.628, bay - 0.084, 0.106, 0.648, wood, S.Wood)
      if (g.near)
        for (let j = 0; j < 4; j++) {
          let X = mid + (0.25 * j - 0.37) * bay
          if (t % 3 === 1) {
            for (let k = 0; k < 3; k++)
              g.box(X, 1.58 + k * 0.13, -B + 0.642, 0.48, 0.111, 0.381, dyes[(k + j) % dyes.length], S.Cloth)
          } else jar(g, X, 1.481, -B + 0.66, 0.714 + 0.591 * rng(), (t + j) % 3)
        }
      g.box(mid, h - 0.953, B, bay, 0.427, 0.11, boards, S.Wood)
      g.panel(mid, h - 0.964, B + 0.061, bay - 0.197, 0.311, 0xefd8b4, S.Window, 1, 0.22)
      g.at(mid, 0, B - 0.654, 0, () => counter(g, bay - 0.388, t, rng))
    }
  }
  g.box(0, h - 0.49, B, W + 0.29, 0.638, 0.281, painted ? 0xf1dac7 : post, painted ? S.Beam : S.Wood)
  g.box(0, h - 0.838, B + 0.111, W + 0.25, 0.097, 0.241, 0xb68154, S.Coating)
  g.box(0, h - 0.196, B + 0.228, W + 0.362, 0.172, 0.45, post, S.Wood)
  if (up) {
    const H = 3.151
    g.box(0, h + H / 2, -0.558, W, H, D - 1.112, post, S.Wood)
    g.box(0, h - 0.064, B, W + 0.24, 0.233, 1.965, post, S.Wood)
    if (!g.far) {
      g.panel(0, h + H * 0.519, B - 1.101, W - 0.385, 2.129, 0xffe3b6, S.Window, bays)
      rail(g, -A, B + 0.894, A, B + 0.894, h + 0.053, h + 0.053, false)
      for (let i = 0; i <= bays; i++) g.post(i * bay - A, h, B + 0.837, 0.114, H, post, S.Coating, 8)
      g.box(0, h + 2.737, B + 0.846, W, 0.425, 0.291, 0xf8d297, S.Beam)
    }
    roof(g, W + 0.225, D + 2.372, h + H, { style: 'flat', col: cap, rise: 2.039, lift: 0.126 })
  } else
    roof(g, W + 0.232, D + 1.873, h, {
      style: seed % 4 === 0 ? 'juan' : 'flat',
      col: cap,
      rise: 1.937,
      lift: 0.129,
    })
  if (g.far) return
  plaque(g, shops[t], 0, h - 0.521, B + 0.774, Math.min(3.166, bay * 1.077))
  for (let s of [-1, 1]) lamp(g, s * (A - 0.613), h - 0.833, B + 0.328, 0.267)
  if (seed % 4 !== 1) {
    const reach = 1.48 + rng() * 0.967,
      K = W * 0.343,
      Y = h - 1.064
    g.face(
      [-K, Y, B + 0.231],
      [K, Y, B + 0.231],
      [K, Y - 0.612, B + reach],
      [-K, Y - 0.612, B + reach],
      choice,
      S.Cloth,
      W,
      0.62,
      1,
      [0, 0.9, 0.32],
    )
    for (const s of [-1, 1])
      g.rod([s * K, Y, B + 0.229], [s * K, Y - 0.612, B + reach], 0.046, 0.041, dark, 5)
    g.box(0, Y - 0.631, B + reach, 2 * K + 0.163, 0.108, 0.103, 0x644029, S.Wood)
    g.box(0, Y - 0.771, B + reach, 2 * K, 0.288, 0.044, choice, S.Cloth)
    g.box(0, Y - 0.882, B + reach, 2 * K + 0.005, 0.037, 0.051, 0xe1bb75, S.Cloth)
  }
  // A hanging sign turned square to the facade is legible along the lane.
  const side = seed % 2 ? 1 : -1
  g.at((A - 0.286) * side, 0, B, 0, () => {
    g.box(0, h - 0.263, 1.237, 0.124, 0.169, 2.667, dark, S.Wood)
    for (const j of [1.267, 2.221]) g.post(0, h - 0.812, j, 0.022, 0.636, dark, S.Bronze, 5)
    for (let s of [-1, 1]) g.at(0, h - 0.952, 1.742, (s * PI) / 2, () => plaque(g, shops[t], 0, 0, 0, 1.496))
    lamp(g, 0, h - 1.177, 1.79, 0.229)
  })
}

function fronts(w, x, z, a, width, seed, bays = 3) {
  const k = seed % shops.length,
    up = seed % 5 === 0 || k === 8
  const D = 6.388
  w.platform(x, z, width, D + 0.541, ground + 0.181, -0.7, a)
  // Position the plinth in the same coordinates as the shop.
  w.roofs.push({ x, z, w: width, d: D + 2, a, col: GREY, y: ground + 0.181, lit: 0.72 })
  const part = w.localParts(x, z, a, ground, up ? 7.4 : 4.129)
  part(0, -0.38, width - 0.15, D - 0.269)
  for (let s of [-1, 1]) part(s * (width / 2 - 0.15), D * 0.43, 0.263, 0.913)
  w.reserve(x, z, abs(cos(a)) * width + abs(sin(a)) * D + 3, abs(sin(a)) * width + abs(cos(a)) * D + 3)
  w.draw(x, ground + 0.191, z, a, (g) => shop(g, width, D, k, seed, up, bays))
}

export function market(w) {
  const X = 832
  w.flat(X, 441.3, 34, 71.32)
  w.flat(X, 416.8, 98.8, 21.16)
  w.flat(X, 556.67, 34, 104.47)
  w.path(5.38, [X, 406], [X, 475], [X, 505], [X, 621])
  w.path(4.38, [772, 420], [803, 416.8], [876.5, 416.8], [922, 444])
  // Wood-decked twin bridges divide the long north and south streets.
  for (let s of [-1, 1]) {
    const side = s === 1 ? -PI / 2 : PI / 2
    w.bridge(X + s * 3.059, 476.2, X + s * 3.059, 505, 4.614, 0.584, 2, true)
    for (let j = 0; j < 4; j++) {
      let y = 432.7 + 11.897 * j
      fronts(w, X + s * 10.26, y, side, 11.76, 67 + s * 5 + j)
    }
    for (let j = 0; j < 8; j++) {
      if ((j === 3 && s === 1) || (j === 5 && s === -1)) continue
      let y = 512.22 + 12.188 * j
      fronts(w, X + s * 10.31, y, side, 12.033, 50 + s * 8 + j)
    }
    for (let i = 0; i < 3; i++) {
      let U = X + s * (17.832 + 12.33 * i)
      fronts(w, U, 408.098, 0, 12.08, 81 + s * 3 + i)
      if (i) fronts(w, U, 425.06, PI, 12.08, 33 + s * 3 + i)
      else fronts(w, X + s * 18.14, 425.06, PI, 11.21, 77 + i)
    }
    w.tree(X + s * 16.1, 474, 'willow', 10.43)
    w.tree(X + s * 16.1, 506.13, 'willow', 10.22)
    w.tree(X + s * 48.84, 416.5, 'elm', 11.826)
    w.hall(X + s * 25.9, 448.2, { w: 22.39, d: 6.68, bays: 5, base: 0.345, style: 'juan' }, -side)
    w.hall(X + s * 25.41, 468.1, { w: 15.92, d: 6.06, bays: 5, base: 0.341, h: 3.77, style: 'flat' }, -side)
  }
  w.path(3.754, [802, 573], [815, 573], [830, 573])
  w.path(4.35, [832, 551], [846, 549], [864, 549])
  w.path(4.507, [832, 597], [832, 610], [864, 610], [867, 654], [867, 666.423])
  w.bridge(864, 609, 867, 654, 5.31, 1.71, 3)
}
export function eastStreet(w) {
  const x = 2014.72
  w.flat(x + 2.31, 607, 13.672, 139.69)
  for (let j = 0; j < 8; j++) fronts(w, x, 547.65 + j * 16.953, PI / 2, 16.732, 8 + j, 5)
  w.path(4.315, [2019.03, 529], [2019.03, 675], [2013.4, 692], [2006, 695])
}
