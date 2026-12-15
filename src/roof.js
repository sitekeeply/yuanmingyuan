import {pitch} from './tiles.js'
import {corner,ends} from './ridge.js'
import { PI, TAU, cos, sin, min, max, mix, clamp, abs, round } from './math.js'
import { Tile, TileEnd, Wood, Bronze, Coating, Beam, Kiln } from './surfaces.js'

export const YELLOW = 0xe7a038,
  JADE = 0x239377,
  BLUE = 0x237591,
  GREY = 0x59626a,
  DARK = 0x454e56
export const GOLD = 0xefba61,
  RED = 0xad3525,
  OXBLOOD = 0x72251e,
  TEAL = 0x216960,
  INDIGO = 0x1f484f
const tip = (g, x, y, z, col, s) => {
  const k = g.near ? 8 : 5
  g.lathe(
    x,
    z,
    [
      [y - 0.04, 0],
      [y, s * 0.49],
      [y + 0.19 * s, s * 0.39],
      [y + 0.28 * s, s * 0.17],
      [y + 0.4 * s, s * 0.26],
      [y + 0.62 * s, s * 0.09],
      [y + 0.78 * s, 0],
    ],
    col,
    Bronze,
    k,
  )
}

// A rolled or ridged roof. The gable sits above the shortened hip.
// Opposite pitches share exactly the same curved corner line.
export function roof(g, w, d, y, options = {}) {
  const {
    style = 'xieshan',
    col = GREY,
    trim = col,
    rise = d * 0.306,
    stop = 1,
    lift = min(1.03, d * 0.089),
    ornate = false,
    edge = 0.16,
    accents = col !== GREY && col !== DARK,
  } = options
  const A = w / 2,
    B = d / 2,
    rolled = style === 'juan' || style === 'flat',
    hip = style === 'wudian' || style === 'zan',
    gable = style === 'flat',
    cut = gable ? 0 : hip ? 1 : min(0.38, (A / B) * 0.52),
    hipLength = min(A * 0.84, B) * cut,
    end = style === 'zan' ? 0 : A - hipLength
  const width = (t) => (style === 'zan' ? A * (1 - t) : A - (cut ? hipLength * min(1, t / cut) : 0))
  const height = (t) => y + rise * (rolled ? t * (0.52 + 0.8 * t) - 0.32 * t ** 6 : t * (0.54 + 0.46 * t))
  const up = (a, t) => lift * a ** 6 * (1 - t) ** 3.1
  const front = (u, t) => [(2 * u - 1) * width(t), height(t) + up(abs(u * 2 - 1), t), B * (1 - t)]
  const side = (u, t) => [(2 * u - 1) * B * (1 - t), height(t) + up(abs(u * 2 - 1), t), width(t)]
  const N = g.near ? min(30, max(10, round(w / 1.05))) : g.far ? 5 : 10
  const M = g.near ? 14 : g.far ? 3 : 6
  for (let k = 0; k < 4; k++)
    g.at(0, 0, 0, (k * PI) / 2, () => {
      const isEnd = k % 2 === 1,
        span = isEnd ? d : w,
        f = isEnd ? side : front,
        H = isEnd ? min(stop, cut) : stop
      if (H > 0.001) {
        const m = max(1, round(M * H)),
          n = isEnd ? min(N, 14) : N
        pitch(g,f,H,span,m,n,col,trim,ornate,edge,options.projection,1,options.marquetry)
      }
      // The exposed triangular tympanum above the short hip.
      if (isEnd && !hip && stop > cut + 0.01) {
        let atT = (t) => [B * (1 - t), height(t) + up(1, t), end - 0.11]
        const [b, h, a] = atT(cut)
        g.patch(
          4,
          g.near ? 8 : 3,
          (u, v) => {
            let [x, z, H] = atT(mix(cut, stop, v))
            return [x * (2 * u - 1), z - .01 - (1-v)*(up(1,cut)+.095), H]
          },
          options.marquetry?0x946842:accents ? OXBLOOD : 0x764136,
          Wood,
          3,
          1,
          0.75,
        )
        if (!g.far) {
          const bottom=height(cut)-.083
          if(stop===1&&b>.19) {
            g.box(0,bottom+.128,a+.024,2*b,.225,.173,accents?0xe2d4af:0x98624e,accents?Beam:Wood,.78)
            g.box(0,bottom+.246,a+.012,2*b,.033,.137,accents?GOLD:RED,Coating)
            g.box(0,bottom+.42,a+.02,2*b*.77,.214,.063,accents?0xe7d0ab:0xb46f42,accents?Beam:Wood,.812)
          }
          for (let sign of [-1, 1]) {
            const knots = []
            for (let j = 0; j <= 5; j++) {
              let [x, h1] = atT(mix(cut, stop, j / 5))
              knots.push([x * sign, h1 - 0.14, end - 0.01])
            }
            g.pipe(knots, 0.153, options.marquetry?0x835834:accents ? TEAL : OXBLOOD, 5, Wood)
            g.pipe(
              knots.map(([x, y, z]) => [x, y + 0.2, z + 0.033]),
              0.104,
              trim,
              7,Kiln,
            )
          }
          if (g.near && stop === 1) {
            for (let j = -3; j <= 3; j++) {
              let x = (b * j) / 5,
                H = height(1 - abs(x) / B) - h
              if (H > 0.24) g.box(x, h + H / 2 - 0.09, end - 0.049, 0.072, H, 0.085, OXBLOOD)
            }
          }
        }
      }
      if (isEnd || !cut || g.far) return
      for (let sign of [-1, 1]) {
        const T = min(cut, stop),
          line = [],
          n = g.near ? 9 : 4
        for (let i = 0; i <= n; i++) {
          let [x, h, z] = front(sign === 1 ? 1 : 0, (i / n) * T)
          line.push([x, h + 0.092, z])
        }
        corner(g,line,sign,trim,ornate,clamp(d/10,.681,1.14))
      }
    })
  if (stop === 1 && !rolled && style !== 'zan') ends(g,d,max(.08,end),y+rise,trim,ornate)
  if (stop === 1 && style === 'zan') {
    const h = height(1)
    if (!g.far)
      g.lathe(
        0,
        0,
        [
          [h - 0.21, 0.11],
          [h + 0.14, 0.46],
          [h + 0.26, 0.23],
          [h + 0.42, 0.36],
          [h + 0.74, 0.15],
          [h + 0.98, 0.03],
        ],
        GOLD,
        Bronze,
        12,
      )
    else g.post(0, h, 0, 0.25, 0.92, GOLD, 0, 4, 0.02)
  }
}

export function pointedRoof(g, r, y, n, rise, col = GREY, trim = col, stop = 1) {
  const da = TAU / n,
    k = PI / n,
    A = r * sin(k),
    B = r * cos(k)
  for (let i = 0; i < n; i++)
    g.at(0, 0, 0, i * da, () => {
      const p = (u, t) => [
        (u * 2 - 1) * A * (1 - t),
        y + rise * t * (0.48 + 0.52 * t) + 0.13 * r * (u * 2 - 1) ** 4 * (1 - t) ** 3,
        B * (1 - t),
      ]
      const N = g.near ? 8 : 4
      pitch(g,p,stop,2*A,N,N,col,trim,false,.136,.921,A/B)
      if(!g.far) {
        const line = Array.from({ length: N + 1 }, (_, j) => {
          const [x, h, z] = p(1, (stop * j) / N)
          return [x, h + 0.076, z]
        })
        g.pipe(line, 0.104, trim, 5)
        tip(g, A, line[0][1] - 0.09, B, trim, 0.56)
        g.box(0, y - 0.22, B - 0.69, A * 1.85, 0.31, 0.4, TEAL, Beam, 1, true)
      }
    })
  if (stop === 1) tip(g, 0, y + rise, 0, GOLD, 1.4)
}
