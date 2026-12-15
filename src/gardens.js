import {incense} from './bronzes.js'
import { PI, max, min, round, sin, cos, rotate, random } from './math.js'
import { ground } from './world.js'
import { YELLOW, JADE, GREY, GOLD, RED, roof } from './roof.js'
import { rail, SILL } from './masonry.js'
import { pillar } from './buildings.js'
import * as S from './surfaces.js'

export function shrine(w, x, z, n = 5, r = 4.84, col = GREY, y = ground, levels = 8) {
  w.platform(x, z, r * 2.47, r * 2.47, y + 0.83, y - 0.49)
  w.draw(x, y + 0.83, z, 0, (g) => {
    g.lathe(
      0,
      0,
      [
        [0, r * 1.113],
        [0.23, r * 1.15],
        [0.38, r * 1.03],
        [0.94, r * 1.03],
        [1.1, r * 1.16],
        [1.27, r * 1.13],
        [1.27, 0],
      ],
      SILL,
      S.Stone,
      levels,
    )
    let h = 1.27
    for (let i = 0; i < n; i++) {
      let R = r * (1 - (i * 0.73) / n),
        k = PI / levels,
        height = R * 0.792
      g.lathe(
        0,
        0,
        [
          [h, R * 0.84],
          [h + height, R * 0.84],
        ],
        RED,
        S.Stucco,
        levels,
        1,
        k,
      )
      for (let j = 0; j < levels; j++)
        g.at(0, h, 0, j * k * 2, () => {
          let W = sin(k) * R,
            D = cos(k) * R
          if (!g.far) {
            g.panel(0, height * 0.51, D * 0.846, W * 1.14, height * 0.777, 0xfff1cd, S.Window)
            g.box(W * 0.831, height * 0.5, D * 0.841, 0.147, height, 0.147, RED)
            g.box(0, height - 0.165, D * 0.87, W * 1.9, 0.33, 0.27, 0xffeedb, S.Beam)
            if (g.near && i > 0) rail(g, -W * 0.978, D, W * 0.978, D, 0.005, 0.005, false, 1.63, 0.677)
          }
          g.patch(
            g.far ? 2 : 6,
            4,
            (u, v) => [
              (2 * u - 1) * W * (1.24 - 0.72 * v),
              height + R * (0.52 * v * (0.72 + 0.28 * v) + 0.12 * (2 * u - 1) ** 4 * (1 - v) ** 3),
              D * (1.24 - 0.72 * v),
            ],
            col,
            S.Tile,
            W,
            D * 0.47,
          )
          g.box(0, height - 0.059, D * 1.15, W * 2.21, 0.17, 0.196, GOLD)
        })
      h += height + R * 0.342
      g.post(0, h - 0.305, 0, R * 0.946, 0.34, 0xb34527, S.Stone, levels, R * 1.02, 1, true)
    }
    g.lathe(
      0,
      0,
      [
        [h, 1.22],
        [h + 0.73, 0.72],
        [h + 1, 0.87],
        [h + 1.33, 0.29],
        [h + 1.56, 0.46],
        [h + 2.37, 0],
      ],
      GOLD,
      S.Bronze,
      12,
    )
  })
  w.block(x, z, 1.63 * r, 1.63 * r, y, n * r)
}
export function grove(w, x, z, sx, sz, kind, count, size = 9) {
  const rng = random(round(x * 197 + z * 113))
  for (let j = 0; j < count; j++) {
    let a = j * 2.39996,
      d = (j / count) ** 0.54
    w.tree(x + sx * cos(a) * d, z + sz * sin(a) * d, kind, size * (0.742 + rng() * 0.535))
  }
}
export function rockery(w, x, z, W, D, h, y) {
  const rng = random(round(x * 51 + z * 148))
  for (let j = 0; j < 19; j++) {
    let t = j / 19,
      a = j * 2.39996
    let X = x + cos(a) * W * t,
      Z = z + sin(a) * D * t
    const s = (0.55 + rng() * 0.77) * (1 - t * 0.536)
    w.rock(X, Z, s * W * 0.48, s * h * (1 - t * 0.72), s * D * 0.48, y)
  }
}
export function urns(w, x, z, W, y, s = 1) {
  for (let dx of [-1,1]){
    w.draw(x+dx*W,y,z,0,g=>incense(g,s))
    w.localParts(x+dx*W,z,0,y-.041,2.274*s)(0,0,1.556*s,1.556*s,0,true)
  }
}
export function courtyard(w, x, z, options = {}) {
  const {
    width = 54,
    depth = 49,
    bays = 5,
    hallW = 18,
    hallD = 8,
    levels = 1,
    style = 'juan',
    col = GREY,
    trim = col,
    label,
    ornate = false,
    red = false,
    gate = true,
    walls = true,
    wing = true,
    porch = false,
    garden = true,
    angle = 0,
    open = false,
    wood = RED,
    base = 0.64,
    frontGate = 8.81,
    pave = true,
  } = options
  const A = width / 2,
    B = depth / 2,
    a = angle,
    p = (u, v) => {
      let [X, Z] = rotate(u, v, a)
      return [x + X, z + Z]
    }
  const y = ground
  w.flat(x, z, width + 1, depth + 1, y, a, pave)
  let mainZ = -B + max(10, hallD * 0.5 + 4.149)
  w.hall(
    ...p(0, mainZ),
    {
      w: hallW,
      d: hallD,
      bays,
      deep: hallD > 6 ? 3 : 1,
      h: options.h || 4.46,
      levels,
      base,
      wood,
      col,
      trim,
      style,
      ornate,
      label,
      open,
      inside: options.inside,
      lanterns: ornate,
      stepWidth: min(hallW * 0.36, 5.6),
    },
    a,
  )
  if (walls)
    w.doorway(...p(-A, -B), ...p(A, -B), options.northDoor == null ? null : options.northDoor + A, red, 3.07)
  if (gate)
    w.hall(
      ...p(0, B),
      { w: frontGate, d: 4.12, bays: 3, h: 3.61, style: 'juan', gate: true, base: 0.357, wood, col, trim },
      a,
    )
  for (let sign of [-1, 1]) {
    if (walls) {
      const door = sign > 0 ? options.eastDoor : options.westDoor
      w.doorway(...p(sign * A, -B), ...p(sign * A, B), door == null ? null : door + B, red, 3.02)
      w.wall(...p(sign * A, B), ...p(sign * (gate ? frontGate * 0.5 : 4), B), red, 2.944)
    }
    if (wing) {
      let length = min(depth * 0.46, 17)
      w.hall(
        ...p(sign * (A - 5.76), 3.61),
        {
          w: length,
          d: 5.83,
          h: 3.826,
          bays: length > 13 ? 5 : 3,
          style: 'juan',
          base: 0.432,
          col: GREY,
          wood,
        },
        a - (sign * PI) / 2,
      )
    }
    if (porch) {
      const X = (A - 2.14) * sign
      w.gallery(...p(X, -B + 1), ...p(X, B - 2.52), { railings: false, col: GREY })
      w.gallery(...p(X, B - 2.52), ...p(sign * (frontGate * 0.51), B - 2.52), { railings: false })
    }
    if (garden) {
      let X = sign * min(0.446 * A, A - 12)
      w.tree(...p(X, B * 0.671), ornate ? 'pine' : 'blossom', ornate ? 10.74 : 6.2, ground)
      w.rock(...p(X - 0.467, B * 0.596), 1.34, 1.51, 1.1, y)
      w.tree(...p(sign * (A - 4), -B + 5), 'pine', 11.3, y)
    }
  }
  if (!pave) w.path(3.51, p(0, mainZ + 2), p(0, B + 4))
}
export function pier(w, x, z, width = 9, y = ground, angle = 0) {
  w.platform(x, z, width, 5.4, y, -0.67, angle)
  let [X, Z] = rotate(0, 2.7, angle)
  w.steps(x + X, z + Z, width * 0.61, y, -0.19, 3.9, angle, true)
  w.draw(x, y, z, angle, (g) => {
    for (let s of [-1, 1]) {
      rail(g, s * width * 0.48, -2.49, s * width * 0.48, 2.5, 0)
      rail(g, s * width * 0.48, 2.5, s * width * 0.319, 2.5, 0)
    }
  })
}
export function paifang(w, x, z, a = 0, color = JADE, y = ground, L = 5.28) {
  w.draw(x, y, z, a, (g) => {
    for (let side of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        const X = side * (L * 0.5 + i * 2.7),
          H = 6.31 - i * 1.06
        g.box(X, 0.43, 0, 0.812, 0.89, 0.913, SILL, S.Stone)
        pillar(g, X, 0, H, 0.223, RED, true)
      }
      g.box(side * (L / 2 + 1.36), 4.024, 0, 2.826, 0.65, 0.381, 0xfff4cd, S.Beam)
      g.at(side * (L / 2 + 1.46), 0, 0, 0, () =>
        roof(g, 3.92, 2.35, 4.84, { col: color, trim: YELLOW, ornate: true, rise: 1.04 }),
      )
    }
    g.box(0, 4.417, 0, L + 0.61, 0.769, 0.414, 0xffe5bf, S.Beam)
    g.box(0, 5.127, 0, L + 0.77, 0.593, 0.316, 0x226371, S.Relief)
    roof(g, L + 1.324, 2.733, 5.99, { col: color, trim: YELLOW, ornate: true, rise: 1.047 })
  })
}
