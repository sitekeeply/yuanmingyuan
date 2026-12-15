import { PI, sin, cos } from './math.js'
import { ground as Y } from './world.js'
import { GREY, JADE, GOLD, RED, TEAL, OXBLOOD, roof } from './roof.js'
import { pillar, plaque, lamp } from './buildings.js'
import { rail } from './masonry.js'
import * as S from './surfaces.js'

const pair = [-1, 1]
// Pleated silk drops and a curved valance. Each fold has real depth so it
// catches the slanting light from either edge of the stage.
function hangings(g, width, H) {
  const red = 0xae2020
  for (const s of pair) {
    const edge = (u, v) => {
      const twist = v * (1 - v) * 4
      const w = (0.18 + 1.847 * (1 - 0.899 * twist)) * (1 - v * 0.397)
      return [
        s * (width * 0.5 - u * w - 0.222 * twist),
        H * (1 - v) + 0.158 * v + 0.062 * cos(9 * u) * v,
        0.135 * cos(29 * u) * (1 - 0.637 * twist) + 0.212 * twist,
      ]
    }
    g.patch(29, 14, edge, red, S.Cloth, 1, 1, (u) => 0.861 + 0.124 * cos(29 * u))
    for (let u of [0.894, 0.984]) {
      g.pipe(
        Array.from({ length: 21 }, (_, i) => {
          let [x, y, z] = edge(u, i / 20)
          return [x, y, z + 0.033]
        }),
        0.026,
        0xffc65d,
        5,
        S.Bronze,
      )
    }
    g.orb(s * (width * 0.5 - 0.373), H * 0.493, 0.32, 0.154, 0.144, 0.114, GOLD, S.Bronze, 8, 6)
    g.post(s * (width * 0.5 - 0.373), H * 0.493 - 0.567, 0.39, 0.046, 0.481, 0xec9c3a, S.Cloth, 6, 0.027)
  }
  for (let i = 0; i < 3; i++) {
    const swathe = (t) => [
      ((i + t - 1.5) * width) / 3,
      H - 0.193 - 0.731 * sin(PI * t),
      0.239 + 0.063 * cos(t * 26),
    ]
    g.patch(
      23,
      3,
      (u, v) => {
        const [x, y, z] = swathe(u)
        return [x, y + v * (H - y), z]
      },
      0xb82728,
      S.Cloth,
    )
    g.pipe(
      Array.from({ length: 21 }, (_, j) => swathe(j / 20)),
      0.034,
      GOLD,
      6,
      S.Bronze,
    )
  }
}

function stage(g) {
  const tiers = [
    [16.29, 13.792, 0, 6.179, '春臺宣豫'],
    [14.371, 12.209, 6.989, 5.31, '蓬閬咸韺'],
    [12.633, 10.641, 13.066, 5.452, '清音閣'],
  ]
  for (let [i, [w, d, y, h, title]] of tiers.entries()) {
    g.at(0, y, 0, 0, () => {
      const A = w * 0.5,
        B = d * 0.5
      g.box(0, -0.035, 0, w + 0.761, 0.149, d + 0.953, 0xa8623b, S.Wood)
      if (i) g.box(0, -0.676, 0, w - 0.36, 1.3, d - 0.39, OXBLOOD, S.Coating)
      g.box(0, h - 0.316, 0, w + 0.43, 0.345, d + 0.5, 0x613026, S.Wood)
      g.box(0, h * 0.5, -B, w, h, 0.278, RED, S.Coating)
      for (let k = 0; k < 4; k++)
        g.at(0, 0, 0, (k * PI) / 2, () => {
          let a = k % 2 ? B : A,
            b = k % 2 ? A : B
          g.box(0, h - 0.474, b, a * 2 + 0.339, 0.572, 0.496, 0xfff0d1, S.Beam)
          g.box(0, h - 0.824, b, 2 * a + 0.204, 0.143, 0.491, GOLD, S.Coating)
          g.box(0, h - 0.982, b, 2 * a, 0.214, 0.21, RED, S.Coating)
          for (let j = 0; j < 3; j++) {
            const x = a * ((2 * j) / 3 - 1)
            pillar(g, x, b, h - 0.27, 0.232, RED, true)
            if (!g.far) {
              g.box(x, h - 0.19, b + 0.165, 1.581, 0.272, 0.871, TEAL, S.Wood)
              g.box(x, h - 0.057, b + 0.372, 0.974, 0.144, 1.304, GOLD, S.Coating)
              if ((j !== 1 || k !== 0) && k !== 2) lamp(g, x + a / 3, h - 1.08, b + 0.014, 0.384)
            }
          }
          if (i || k === 2) rail(g, -a + 0.155, b, a - 0.155, b, 0.067, 0.067, false, 1.82)
        })
      plaque(g, title, 0, h - 0.948, B + 0.608, w * 0.267)
      // Each rear screen leaves two passages to the dressing rooms.
      const panelW = w * 0.523
      g.box(0, h * 0.446, -B * 0.551, panelW, h * 0.922, 0.34, OXBLOOD, S.Wood)
      if (!g.far) {
        g.panel(
          0,
          h * 0.458,
          -B * 0.551 + 0.176,
          panelW - 0.31,
          h * 0.73,
          0xfff0d2,
          i ? S.Brocade : S.Landscape,
        )
        for (let s of pair) {
          g.box(s * (panelW / 2 - 0.174), h * 0.442, -B * 0.551 + 0.264, 0.082, h * 0.801, 0.075, GOLD)
          g.box(0, h * (0.456 + s * 0.374), -B * 0.551 + 0.266, panelW - 0.29, 0.082, 0.065, GOLD)
          g.box(s * (A - 0.821), h * 0.471, -B * 0.551, 1.681, h * 0.958, 0.34, RED, S.Wood)
          g.panel(s * (A - 0.821), h * 0.455, -B * 0.551 + 0.195, 1.446, h * 0.787, 0xffdea3, S.Door, 0.5)
          g.panel(s * A * 0.514, h * 0.5, -B + 0.172, 2.496, h * 0.762, 0xf8deb9, S.Door)
        }
        g.at(0, 0, 1.473, 0, () => hangings(g, w - 0.472, h - 0.824))
      }
      if (!i) {
        g.face(
          [-3.1, 0.052, 3.496],
          [3.1, 0.052, 3.496],
          [3.1, 0.052, -0.192],
          [-3.1, 0.052, -0.192],
          0xffefd6,
          S.Rug,
        )
        for (const s of pair) {
          const x = s * 5.33
          // A pair of painted festival drums on wood stands.
          g.box(x, 0.171, 3.17, 1.6, 0.24, 1.293, OXBLOOD, S.Wood)
          for (let t of pair) g.post(x + t * 0.537, 0.21, 3.17, 0.091, 0.84, RED, S.Coating, 7)
          g.lathe(
            x,
            3.17,
            [
              [0.518, 0.561],
              [0.644, 0.644],
              [1.044, 0.696],
              [1.42, 0.629],
              [1.5, 0.553],
            ],
            0xb43526,
            S.Coating,
            18,
          )
          g.post(x, 1.42, 3.17, 0.625, 0.058, 0xe2b05f, S.Bronze, 18)
          g.post(x, 1.48, 3.17, 0.571, 0.043, 0xf9d6a2, S.Cloth, 18, 0.571, 1, true)
        }
      }
      const top = i === 2
      roof(g, w + 4.92, d + 4.75, h, {
        style: top ? 'xieshan' : 'wudian',
        col: GREY,
        trim: JADE,
        ornate: true,
        rise: top ? 4.984 : 4.382,
        stop: top ? 1 : 0.373,
      })
    })
  }
}

export function theatre(w) {
  // The theatre faces north. The five-bay audience hall links to a second
  // building via a covered passage, with two long side galleries.
  const x = 880,
    z = 571,
    Ystage = Y + 1.29
  w.flat(x, 558, 62.8, 86.2)
  w.platform(x, z, 18.73, 15.218, Ystage)
  w.draw(x, Ystage, z, PI, stage)
  w.roofs.push({ x, z, w: 20.64, d: 17.87, a: PI, y: Ystage, col: GREY, lit: 0.673 })
  const part = w.localParts(x, z, PI, Ystage - 0.21, 6.494)
  part(0, -6.875, 16.56, 0.386)
  part(0, -3.82, 8.596, 0.447)
  for (let s of pair) {
    part(5.33 * s, 3.17, 1.6, 1.296)
    part(s * 7.345, -3.82, 1.681, 0.446)
    for (let j = 0; j < 4; j++) {
      part(s * 8.145, (j / 3 - 0.5) * 13.792, 0.464, 0.464, 0, true)
      part((j / 3 - 0.5) * 16.29, s * 6.896, 0.464, 0.464, 0, true)
    }
    w.steps(x + s * 9.365, z - 4.193, 3.376, Ystage, Y, 3.563, (s * PI) / 2)
    for (const [v, width, bays] of [
      [543.05, 6.018, 2],
      [565.49, 26.331, 9],
    ]) {
      w.hall(
        x + s * 22.497,
        v,
        {
          w: width,
          d: 6.218,
          bays,
          deep: 3,
          levels: 2,
          h: 3.64,
          style: 'juan',
          base: 0.339,
          trim: JADE,
          lanterns: true,
        },
        (-s * PI) / 2,
      )
    }
    w.hall(
      x + s * 22.497,
      549.075,
      { w: 5.793, d: 6.218, bays: 1, deep: 3, h: 3.733, base: 0, open: true, style: 'flat' },
      (-s * PI) / 2,
    )
    w.hall(x + s * 16.041, 535.81, {
      w: 11.26,
      d: 5.126,
      bays: 3,
      levels: 2,
      h: 3.633,
      base: 0.33,
      trim: JADE,
      style: 'juan',
      open: true,
    })
    w.hall(x + s * 18.51, 589.82, { w: 7.23, d: 4.282, bays: 3, h: 3.656, style: 'flat', base: 0.314 }, PI)
    w.tree(x + s * 25.87, 528.59, 'pine', 12.8)
    w.tree(x + s * 16.26, 574.6, 'cypress', 9.62)
    w.tree(x + s * 15.9, 544.23, 'cypress', 8.17)
    w.wall(x + 31.16 * s, 514.84, x + 31.16 * s, 546.19, true, 3.28)
    w.wall(x + 31.16 * s, 551.247, x + 31.16 * s, 601.15, true, 3.28)
    w.wall(x + 31.16 * s, 601.15, x + 4.37 * s, 601.15, true)
  }
  // Side aisles permit access between the street and the central court.
  w.wall(848.84, 514.84, 911.16, 514.84, true, 3.236)
  w.hall(x, 534.24, {
    w: 18.45,
    d: 7.68,
    bays: 5,
    levels: 2,
    h: 4.12,
    base: 0.35,
    label: '同樂園',
    inside: 'tea',
    lanterns: true,
    ornate: true,
    style: 'juan',
    trim: JADE,
  })
  w.hall(
    x,
    519.94,
    { w: 18.45, d: 7.68, bays: 5, levels: 2, h: 4.121, base: 0.35, style: 'juan', trim: JADE },
    PI,
  )
  w.hall(x, 527.11, { w: 10.61, d: 4.09, bays: 3, levels: 2, h: 4.032, style: 'flat', base: 0.35 }, PI / 2)
  w.hall(
    x,
    583.418,
    { w: 22.21, d: 8.716, bays: 5, levels: 2, h: 4.294, style: 'juan', trim: JADE, base: 0.381 },
    PI,
  )
  w.hall(x, 595.89, { w: 31.98, d: 6.703, bays: 9, levels: 2, h: 3.422, style: 'flat', base: 0.42 }, PI)
}
