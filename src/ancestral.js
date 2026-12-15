import { PI, TAU, sin, cos } from './math.js'
import { canal } from './canals.js'
import { ground as Y } from './world.js'
import { SILL, MARBLE, rail } from './masonry.js'
import { YELLOW, JADE, GOLD, RED, roof } from './roof.js'
import { plaque } from './buildings.js'
import { paifang, pier, urns } from './gardens.js'
import * as S from './surfaces.js'

// The four carved pillars now stand in two different collections in Beijing.
// Their stone drums, cloud tablets, coiling reliefs and crouching finials
// form a single silhouette even at the second level of detail.
function huabiao(g) {
  const white = 0xf0eddf,
    grey = 0xc9c7bb
  const step = [
    [0, 1.16],
    [0.24, 1.16],
    [0.3, 1.092],
    [0.39, 1.082],
    [0.41, 1],
    [0.51, 0.957],
    [0.54, 0.796],
    [0.89, 0.796],
    [0.92, 0.927],
    [1.051, 1.078],
    [1.11, 1.076],
    [1.12, 1.15],
    [1.24, 1.15],
    [1.24, 0.563],
  ]
  g.lathe(0, 0, step, 0xe3dfcf, S.Stone, 8, 1, PI / 8)
  g.post(0, 1.237, 0, 0.506, 5.547, MARBLE, S.Stone, g.near ? 22 : 10, 0.426)
  g.lathe(
    0,
    0,
    [
      [6.6, 0.415],
      [6.67, 0.571],
      [6.77, 0.563],
      [6.91, 0.682],
      [6.98, 0.744],
      [7.12, 0.741],
      [7.16, 0.51],
      [7.16, 0],
    ],
    MARBLE,
    S.Stone,
    12,
  )
  for (let s of [-1, 1]) {
    for (let [u, v, r] of [
      [0.533, 6.084, 0.264],
      [0.85, 6.125, 0.318],
      [1.08, 6.243, 0.241],
      [1.26, 6.167, 0.154],
    ]) {
      g.orb(s * u, v, 0, r * 1.27, r, 0.133, white, S.Stone, g.near ? 10 : 6, 5)
      if (g.near) g.orb(s * u, v, 0.105, r * 0.77, r * 0.662, 0.061, SILL, S.Stone, 8)
    }
    if (g.near)
      g.pipe(
        [
          [s * 0.3, 5.68, 0],
          [s * 0.56, 5.924, 0],
          [s * 1.12, 6, 0],
        ],
        0.089,
        white,
        7,
        S.Stone,
      )
  }
  g.orb(0, 7.401, -0.087, 0.244, 0.288, 0.453, MARBLE, S.Stone)
  g.orb(0, 7.734, 0.209, 0.287, 0.28, 0.258, MARBLE, S.Stone)
  if (g.far) return
  g.orb(0, 7.706, 0.431, 0.167, 0.132, 0.146, SILL, S.Stone)
  g.pipe(
    [
      [0, 7.32, -0.4],
      [0, 7.554, -0.601],
      [0, 7.759, -0.55],
      [0, 7.747, -0.437],
    ],
    0.074,
    SILL,
    6,
    S.Stone,
  )
  for (let s of [-1, 1]) {
    g.rod([s * 0.126, 7.527, 0.212], [s * 0.173, 7.154, 0.397], 0.11, 0.079, MARBLE, 7, S.Stone)
    g.orb(s * 0.146, 7.783, 0.418, 0.038, 0.046, 0.038, 0x948f82, S.Stone, 6, 4)
    g.orb(s * 0.171, 7.963, 0.17, 0.061, 0.099, 0.074, MARBLE, S.Stone)
  }
  if (!g.near) return
  // Individual lotus petals around the octagonal pedestal and capital.
  for (let i = 0; i < 16; i++)
    g.at(0, 0, 0, (TAU * i) / 16, () => {
      g.orb(0, 1.36, 0.516, 0.113, 0.169, 0.118, white, S.Stone, 6, 4)
      g.orb(0, 6.929, 0.611, 0.115, 0.158, 0.111, white, S.Stone, 6, 4)
      if (i % 2 === 1) g.orb(0, 0.714, 0.762, 0.211, 0.16, 0.119, grey, S.Relief, 6, 4)
    })
  // Shallow ruyi-shaped curls above and below the dragon.
  for (let i = 0; i < 19; i++) {
    const h = 1.882 + i * 0.228,
      base = i * 2.28
    const r = 0.513 - (i / 19) * 0.081
    let scroll = []
    for (let j = 0; j <= 11; j++) {
      let u = j / 11,
        t = u * TAU * 1.28,
        R = 0.027 + 0.183 * u
      let angle = base + cos(t) * R * 2.11
      scroll.push([sin(angle) * r, h + sin(t) * R * 0.814, cos(angle) * r])
    }
    g.pipe(scroll, 0.025, white, 4, S.Stone)
  }
  // A helical body coils up the shaft through clouds. Taper toward the tail.
  const scale = (t) => {
    const u = t * TAU * 2.37 + 2.1,
      r = 0.498 - 0.061 * t
    return [r * sin(u), 1.543 + t * 4.073 + 0.122 * cos(u * 2.31), r * cos(u)]
  }
  for (let i = 0; i < 68; i++) {
    const t = i / 68,
      a = scale(t),
      b = scale(t + 1 / 68)
    const r = 0.048 + 0.082 * sin(t * 2.09)
    g.rod(a, b, r, r + 0.003, white, 6, S.Stone)
    g.orb(...a, r * 0.97, r * 1.184, r * 0.97, white, S.Stone, 6, 4)
    if (i % 5 === 0)
      g.at(0, a[1] + 0.381, 0, t * TAU * 2.37 + 2.67, () => {
        g.orb(0, 0, 0.436, 0.182, 0.098, 0.093, grey, S.Stone, 6, 4)
        g.orb(0.113, 0.068, 0.427, 0.104, 0.111, 0.119, MARBLE, S.Stone, 6, 4)
      })
  }
  g.at(0, 5.697, 0, TAU * 2.37 + 2.1, () => {
    g.orb(0, 0, 0.497, 0.202, 0.195, 0.205, white, S.Stone)
    g.orb(0.169, 0.044, 0.514, 0.18, 0.098, 0.112, SILL, S.Stone)
    for (let s of [-1, 1])
      g.rod(
        [-0.115, 0.086, 0.5 + s * 0.103],
        [-0.326, 0.267, 0.45 + s * 0.121],
        0.057,
        0.021,
        white,
        6,
        S.Stone,
      )
  })
}

function glazedGate(w) {
  const x = 120,
    z = 392
  w.flat(x, z, 35.4, 24, Y, 0, false)
  w.path(7.56, [x, z + 18], [x, z], [x, z - 18])
  w.path(3.7, [x - 13, z], [x + 13, z])
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) {
      const u = x + s * 9.69,
        v = z + t * 6.12
      w.block(u, v, 1.991, 2.013, Y, 7.81)
      w.draw(u, Y, v, t < 0 ? PI : 0, huabiao)
      w.tree(x + s * 16.2, v, 'pine', 13.88 + (t + s) * 0.91)
    }
    w.block(x + s * 3.063, z, 1.13, 1.18, Y, 7.2)
    w.block(x + s * 8.29, z, 2.38, 1.19, Y, 6.3)
    w.block(x + s * 11.88, z, 5.29, 1.011, Y, 4.6)
  }
  w.draw(x, Y, z, 0, (g) => {
    for (let s of [-1, 1]) {
      // Three openings with a glazed screen wing on either side.
      for (let [offset, h] of [
        [3.063, 7.989],
        [7.662, 6.74],
        [14.504, 4.884],
      ]) {
        const u = offset * s
        g.box(u, 0.41, 0, 1.225, 0.82, 1.288, SILL, S.Stone)
        g.box(u, h * 0.5 + 0.259, 0, 0.859, h - 0.412, 0.879, RED, S.Coating)
        g.box(u, h - 0.16, 0, 0.916, 0.374, 0.928, JADE, S.Coating)
        g.lathe(
          u,
          0,
          [
            [h, 0.501],
            [h + 0.21, 0.531],
            [h + 0.381, 0.279],
            [h + 0.728, 0.157],
            [h + 0.798, 0],
          ],
          YELLOW,
          S.Coating,
          8,
        )
      }
      g.at(s * 5.37, 0, 0, 0, () => {
        g.box(0, 4.37, 0, 4.276, 1.326, 0.66, 0xfaffdf, S.Beam)
        g.box(0, 5.05, 0, 4.348, 0.229, 0.758, GOLD, S.Coating)
        roof(g, 5.477, 2.767, 5.29, { col: YELLOW, trim: JADE, rise: 1.036, ornate: true })
      })
      g.at(s * 11.03, 0, 0, 0, () => {
        g.box(0, 1.873, 0, 6.443, 3.74, 0.883, 0xa63821, S.Stucco)
        g.box(0, 0.366, 0, 6.811, 0.753, 1.183, SILL, S.Stone)
        g.box(0, 3.556, 0, 6.811, 0.376, 1.142, JADE, S.Coating)
        for (let a of [0, PI])
          g.at(0, 2.165, 0, a, () => {
            g.box(0, 0, 0.404, 5.16, 2.142, 0.24, 0xf4b849, S.Coating)
            g.box(0, 0, 0.471, 4.908, 1.879, 0.16, 0x237969, S.Relief)
            g.box(0, 0, 0.504, 4.531, 1.545, 0.131, 0xba4324, S.Stucco)
            g.orb(0, 0, 0.56, 0.741, 0.741, 0.097, JADE, S.Coating, 16, 6)
            if (!g.far)
              for (let i = 0; i < 13; i++) {
                const a = (i * TAU) / 13
                g.orb(0.451 * cos(a), 0.451 * sin(a), 0.627, 0.119, 0.115, 0.053, GOLD, S.Coating, 7, 4)
              }
            g.orb(0, 0, 0.64, 0.306, 0.306, 0.083, GOLD, S.Coating, 10, 5)
          })
        roof(g, 7.698, 2.02, 3.88, { style: 'wudian', col: YELLOW, trim: JADE, rise: 0.699 })
      })
    }
    g.box(0, 5.137, 0, 6.57, 1.728, 0.708, 0xf5f5dc, S.Beam)
    g.box(0, 6.233, 0, 6.924, 0.732, 0.808, JADE, S.Relief)
    for (let a of [0, PI])
      g.at(0, 0, 0, a, () => {
        g.box(0, 5.492, 0.35, 6, 0.878, 0.24, 0x186555, S.Relief)
        plaque(g, a ? '燕翼長詒' : '鴻慈永祜', 0, 5.409, 0.606, 3.926)
      })
    roof(g, 7.771, 3.6, 6.791, { col: YELLOW, trim: JADE, ornate: true, rise: 1.401 })
  })
}

export function ancestral(w) {
  // Northern sanctuary, two meridional courts and a southern processional way.
  w.flat(120, 230, 127, 142)
  w.wall(57, 159, 183, 159, true, 4, Y, YELLOW, 0.77)
  for (let s of [-1, 1]) {
    w.wall(120 + s * 63, 159, 120 + s * 63, 302, true, 4, Y, YELLOW, 0.77)
    w.wall(120 + s * 63, 302, 120 + s * 11, 302, true, 4, Y, YELLOW, 0.77)
    w.hall(
      120 + 42 * s,
      219,
      { w: 37.72, d: 9.61, h: 5.44, bays: 9, col: YELLOW, trim: JADE, base: 0.91 },
      (-s * PI) / 2,
    )
    w.hall(
      120 + 42 * s,
      270,
      { w: 23.14, d: 7.79, bays: 5, col: YELLOW, trim: JADE, style: 'juan' },
      (-s * PI) / 2,
    )
    for (let i of [0, 1, 2, 4]) w.tree(120 + s * 23, 224 + i * 15.97, 'cypress', 10.42 + i * 0.61)
    w.gallery(120 + s * 54, 175, 120 + s * 54, 279, { closed: true, col: YELLOW, railings: false })
    w.wall(120 + s * 13, 249, 120 + s * 52, 249, true, 3.6, Y, YELLOW, 0.67)
    w.tree(120 + s * 29.8, 189, 'pine', 14.34)
    w.tree(120 + s * 26.7, 209, 'cypress', 13.1)
  }
  w.platform(120, 192.3, 47.41, 28.184, Y + 1.983, Y - 0.34)
  w.hall(
    120,
    187,
    {
      w: 43.51,
      d: 16.381,
      bays: 9,
      h: 7.15,
      style: 'xieshan',
      double: true,
      col: YELLOW,
      base: 0,
      label: '安佑宮',
      brackets: true,
      ornate: true,
      over: 2.584,
      lanterns: true,
    },
    0,
    Y + 1.983,
  )
  for (let u of [-13.59, 0, 13.59])
    w.steps(120 + u, 206.391, u ? 4.872 : 7.76, Y + 1.983, Y, 4.687, 0, true, 11)
  w.draw(120, Y + 1.983, 192.3, 0, (g) => {
    for (let s of [-1, 1]) {
      rail(g, 23.47 * s, -13.86, 23.47 * s, 13.86, 0)
      rail(g, 23.47 * s, 13.86, 16.1 * s, 13.86, 0)
      rail(g, 11 * s, 13.86, 4.021 * s, 13.86, 0)
    }
    rail(g, -23.47, -13.86, 23.47, -13.86, 0)
  })
  w.hall(120, 249, {
    w: 25.96,
    d: 10.33,
    bays: 5,
    h: 5.37,
    style: 'xieshan',
    col: YELLOW,
    trim: JADE,
    base: 1.1,
    gate: true,
    stepWidth: 13.44,
  })
  w.hall(120, 302, {
    w: 22.614,
    d: 8.63,
    bays: 5,
    h: 4.95,
    col: YELLOW,
    gate: true,
    base: 0.71,
    stepWidth: 12.41,
  })
  urns(w, 120, 202.11, 7.386, Y + 1.983, 1.44)
  urns(w, 120, 215.77, 17.73, Y, 1.576)
  canal(w, 120, 275, {
    half: 31,
    width: 5.36,
    bend: 4.717,
    span: 12.7,
    offset: 7.227,
    side: 3.61,
    middle: 5.417,
    rise: 0.837,
  })
  w.flat(120, 312, 59.8, 25.5)
  for (let s of [-1, 1]) {
    w.bridge(120 + s * 9.24, 324, 120 + s * 9.24, 357, 4.686, 1.302)
    w.tree(120 + 24 * s, 315, 'pine', 12.93)
    w.tree(120 + 18.77 * s, 324, 'pine', 11.59)
    for (let u of [0, 1, 2, 3, 4]) {
      w.tree(120 + s * (12.92 + u * 1.87), 362 + u * 5.41, 'pine', 10.471 + u)
      w.tree(120 + s * (16.72 - u * 1.34), 409 + u * 7.16, 'pine', 11.41 + u)
    }
    w.hill(120 + 26 * s, 376, 17, 14, 6.33)
    w.hill(120 + 24 * s, 420, 14, 24, 5.07)
  }
  w.bridge(120, 324, 120, 357, 6.67, 1.751)
  for (let [u, v, a] of [
    [120, 320, 0],
    [104.15, 313.2, -PI / 2],
    [135.85, 313.2, PI / 2],
  ]) {
    paifang(w, u, v, a, YELLOW, Y, 6.77)
    const part = w.localParts(u, v, a, Y - 0.11, 6.19)
    for (let dx of [-6.085, -3.385, 3.385, 6.085]) part(dx, 0, 0.812, 0.913)
  }
  w.flat(120, 360, 31, 9, Y, 0, false)
  w.flat(120, 372, 9, 20, Y, 0, false)
  w.flat(120, 442, 13, 35, Y, 0, false)
  w.path(5.7, [120, 355], [122, 374], [120, 391], [120, 409], [115, 433], [120, 460])
  w.path(3.7, [120, 360], [152, 367], [181, 379], [181, 421], [173, 445])
  w.bridge(173, 447, 178, 495, 5.817, 2.391, 3)
  w.path(3.98, [178, 495], [184, 508], [143, 515])
  glazedGate(w)
  pier(w, 120, 459.46, 11.842)
}
