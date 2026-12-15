import { field } from './rice.js'
import { fanHouse } from './fanhouse.js'
import { ancestral } from './ancestral.js'
import { theatre } from './theatre.js'
import { market } from './market.js'
import { library } from './library.js'
import { PI, rotate, random } from './math.js'
import { ground as Y } from './world.js'
import { GREY, DARK, YELLOW, JADE } from './roof.js'
import { rail } from './masonry.js'
import { shrine, grove, courtyard, rockery } from './gardens.js'

function wanfang(w) {
  // One central bay, four radial arms of three bays, and a five-bay return
  // at each end. 14 Qing chi per bay, using the construction chi of 0.32 m.
  const x = 328,
    z = 705,
    B = 4.48,
    H = 1.857,
    W = 7.04
  for (let a of [0, PI / 2]) {
    w.platform(x, z, B * 7 + 0.74, W + 0.87, H - 0.016 * a, -0.84, a)
    w.hall(
      x,
      z,
      {
        w: B * 7,
        d: W,
        h: 4.02,
        bays: 7,
        base: 0,
        style: 'juan',
        over: 0.995,
        porch: 1.26,
        col: GREY,
        paint: false,
        wood: 0x794332,
      },
      a,
      H + 0.02 * a,
    )
  }
  for (let i = 0; i < 4; i++) {
    let angle = (i * PI) / 2
    let [dx, dz] = rotate(2 * B, 4 * B, angle),
      X = x + dx,
      Z = z + dz
    w.platform(X, Z, 5 * B + 2.81, W + 1.81, H + 0.026, -0.67, angle)
    w.hall(
      X,
      Z,
      {
        w: 5 * B,
        d: W,
        bays: 5,
        h: 4.05,
        base: 0,
        porch: 1.281,
        style: 'juan',
        col: GREY,
        wood: 0x794332,
        paint: false,
        over: 1.04,
        label: i === 0 ? '萬方安和' : '',
        lanterns: true,
      },
      angle,
      H + 0.026,
    )
    w.draw(X, H + 0.026, Z, angle, (g) => {
      for (let s of [-1, 1]) {
        rail(g, -12.243, s * 4.16, -2.22, s * 4.16, 0, 0, false)
        rail(g, 2.22, s * 4.16, 12.24, s * 4.16, 0, 0, false)
        rail(g, s * 12.376, 4.116, s * 12.376, -4.11, 0, 0, false)
      }
    })
  }
  w.steps(336.96, 727.23, 4.3, H + 0.024, -0.3, 4.57, 0, true)
  w.bridge(319.04, 682.7, 318.84, 652, 2.837, 0.34, 1, true, H)
  w.bridge(350.22, 696, 389.46, 696, 3.152, 0.761, 1, true, H)
  w.bridge(305.78, 713.96, 271.21, 713.96, 2.88, 0.414, 1, true, H)
  w.lotus(341, 738, 16.51, 5.7, 114)
  w.lotus(309, 689, 7.57, 8.52, 94)
  w.lotus(359, 731, 4.8, 19.71, 116)
  w.lotus(304, 773, 16, 10, 121)
  w.pavilion(314, 850, { r: 4.513, n: 4, double: true, lanterns: true }, Y, PI / 4)
  w.platform(314, 850, 10, 10, Y)
  w.tree(299, 842, 'willow', 11.2)
  w.tree(350, 837, 'pine', 12.68)
  w.hill(280, 812, 13.23, 47, 11.71)
  w.hill(256, 705, 11.33, 18.63, 7.12)
  w.path(3.932, [309, 847], [289, 851], [263, 815], [272, 764], [271, 714])
  w.path(3.72, [387, 696], [391, 741], [388, 767], [380, 825], [357, 842], [314, 850])
}

function village(w, x, z, n) {
  let rng = random(x + z)
  for (let i = 0; i < n; i++) {
    const a = x + (i - (n - 1) * 0.5) * 20.89,
      b = z + (i % 2 === 1 ? -7 : 5)
    w.flat(a, b, 21, 15, Y, 0, false)
    w.hall(
      a,
      b,
      {
        w: 12 + rng() * 4,
        d: 5.2 + rng() * 1.69,
        h: 3.014 + rng() * 0.38,
        bays: 3,
        deep: 1,
        style: 'flat',
        col: i % 3 === 0 ? 0xba9248 : DARK,
        plain:i%2===1,cottage:true,
        paint: false,
        wood: 0x744029,
        base: 0.262,
      },
      (rng() - 0.5) * 0.1,
    )
    if (i % 2 === 0) {
      w.wall(a + 9, b - 6, a + 9, b + 9, false, 1.94)
      w.tree(a - 6, b + 7, 'elm', 7.51)
    }
  }
}

export function north(w) {
  wanfang(w)
  const hills = [
    [253, 349, 37, 21, 11],
    [315, 355, 22, 33, 8],
    [271, 519, 32, 44, 14],
    [339, 489, 21, 21, 12],
    [284, 589, 19, 49, 11],
    [395, 562, 16, 27, 7],
    [331, 635, 37, 16, 6],
    [440, 599, 30, 12, 5.71],
    [259, 888, 19, 47, 9],
    [320, 1023, 35, 77, 14],
    [313, 943, 29, 59, 8],
    [140, 966, 50, 23, 7],
    [200, 844, 55, 31, 5],
    [165, 379, 28, 28, 4.2],
    [233, 450, 28, 19, 9],
    [127, 481, 21, 37, 7],
    [295, 240, 27, 44, 9],
    [341, 302, 19, 41, 11],
    [532, 287, 26, 74, 19],
    [494, 213, 37, 12, 7],
    [492, 343, 24, 19, 7],
    [344, 383, 14, 23, 5],
    [545, 427, 22, 17, 6],
    [699, 380, 24, 42, 7],
    [676, 568, 61, 19, 8],
    [877, 239, 24, 29, 8],
    [865, 408, 24, 29, 6],
    [944, 423, 22, 44, 10],
    [707, 490, 22, 45, 6],
    [751, 493, 27, 19, 5],
    [873, 601, 27, 18, 5],
    [461, 59, 58, 17, 7],
    [137, 42, 83, 15, 6],
    [591, 28, 68, 21, 8],
    [808, 51, 21, 19, 4],
    [909, 25, 61, 15, 5],
  ]
  hills.forEach((p) => w.hill(...p))
  // Two clusters on either side of a peach-lined creek.
  courtyard(w, 360, 528, {
    width: 47,
    depth: 66,
    hallW: 16.35,
    bays: 5,
    wing: false,
    label: '武陵春色',
    style: 'juan',
    porch: true,
    pave: false,
    gate: false,
  })
  w.hall(361, 538, { w: 15.24, d: 7.71, h: 3.99, bays: 3, style: 'juan', levels: 2 }, PI)
  courtyard(w, 370, 484, { width: 54, depth: 33, hallW: 16.27, wing: false, pave: false, gate: false })
  w.pavilion(339, 585, { r: 3.67, n: 6 })
  w.flat(335, 587, 36, 32, Y, 0, false)
  grove(w, 326, 522, 15.44, 38.96, 'blossom', 27, 6.31)
  grove(w, 383, 579, 9.44, 22.21, 'blossom', 17, 7.03)
  w.bridge(321, 602, 321, 653, 3.42, 1.47, 1, true)
  w.path(3.42, [317, 656], [321, 648], [321, 608], [359, 580], [361, 537], [362, 494], [378, 470])
  w.bridge(371, 464, 378, 412, 3.84, 1.697, 3, true)
  w.lotus(460, 524, 16, 37, 125)

  // West garden. Shangaoshuichang faces an open grassy ground.
  w.reserve(199, 974, 147, 197)
  w.flat(228, 945, 37, 185, Y, 0, false)
  w.hall(
    238,
    911,
    {
      w: 30.86,
      d: 11.16,
      bays: 7,
      h: 5.39,
      levels: 2,
      style: 'juan',
      label: '山高水長',
      lanterns: true,
      base: 1.19,
    },
    -PI / 2,
  )
  w.hall(238, 970, { w: 29.41, d: 6.939, bays: 7, h: 3.77, style: 'flat' }, -PI / 2)
  w.gallery(239, 927, 239, 954, { railings: false })
  for (let i = 0; i < 4; i++)
    w.hall(238, 1005 + 27 * i, { w: 26.92, d: 6.91, h: 3.667, bays: 7, style: 'flat', base: 0.233 }, -PI / 2)
  w.pavilion(119, 891, { r: 4.59, n: 8 })
  w.path(5, [227, 1112], [214, 961], [211, 910], [225, 863], [264, 816])
  for (let s of [-1, 1]) w.tree(216, 911 + s * 23.7, 'pine', 12.88)
  courtyard(w, 141, 554, {
    width: 81,
    depth: 74,
    hallW: 22.9,
    hallD: 11,
    label: '月地雲居',
    col: GREY,
    trim: JADE,
    red: true,
    ornate: true,
  })
  w.hall(140, 556, { w: 13.54, d: 7.98, bays: 3, h: 4.361, ornate: true, trim: JADE })
  w.flat(205, 566, 38, 33, Y, 0, false)
  w.hall(207, 563, { w: 13.57, d: 6.72, bays: 3, style: 'juan' })
  w.bridge(187, 589, 193, 616, 3.91, 1.514)
  w.bridge(236, 569, 270, 544, 4.492, 2.23, 3)
  w.path(4.3, [141, 596], [181, 610], [236, 604], [238, 568])
  ancestral(w)
  courtyard(w, 306, 174, {
    label: '匯芳書院',
    width: 45,
    depth: 42,
    wing: false,
    porch: true,
    style: 'juan',
    pave: false,
  })
  w.bridge(306, 210, 351, 213, 3.9, 1.66)
  w.path(3.77, [318, 193], [306, 209], [358, 213], [368, 188])
  courtyard(w, 275, 388, {
    width: 83,
    depth: 56,
    label: '日天琳宇',
    red: true,
    col: JADE,
    trim: YELLOW,
    style: 'xieshan',
    hallW: 23.63,
    ornate: true,
  })
  w.pavilion(258, 341, { r: 3.81, n: 8, col: JADE, double: true }, Y)
  w.bridge(293, 354, 274, 321, 3.4, 1.81)
  w.bridge(275, 421, 280, 439, 3.87, 1.469, 1, true)

  // Agricultural gardens. Danbo Ningjing has a field-character footprint.
  const X = 641,
    Z = 499
  w.flat(X, Z, 49, 48, Y, 0, false)
  for (let i of [-1, 0, 1]) {
    w.hall(X, Z + i * 16.13, {
      w: 34.811,
      d: 5.39,
      bays: 9,
      h: 3.59,
      style: 'juan',
      col: DARK,
      base: 0.434,
      paint: false,
      wood: 0x66412a,
      label: i === 1 ? '澹泊寧靜' : '',
      noStep: i !== 1,
    })
    w.hall(
      X + i * 15.87,
      Z,
      {
        w: 29.65,
        d: 5.254,
        bays: 7,
        h: 3.59,
        style: 'flat',
        col: DARK,
        base: 0.431,
        paint: false,
        wood: 0x66412a,
        noStep: true,
      },
      PI / 2,
    )
  }
  field(w, 582, 490, 45, 57)
  field(w, 687, 487, 31, 61)
  w.hall(535, 482, { w: 15.21, d: 7.21, h: 4.13, bays: 5, style: 'juan', label: '映水蘭香' })
  w.flat(535, 483, 38, 37, Y, 0, false)
  w.hall(522, 497, { w: 12.78, d: 5.19, bays: 3, h: 3.82, style: 'flat', open: true }, 0.189)
  w.gallery(544, 465, 544, 492, { railings: false })
  grove(w, 536, 510, 10.56, 6.926, 'bamboo', 11, 5.9)
  w.path(3.85, [542, 494], [570, 520], [627, 524], [655, 522], [696, 530], [747, 512])
  w.bridge(552, 516, 555, 569, 4.08, 1.52, 3)
  w.bridge(557, 425, 560, 462, 3.194, 1.272, 1, true)
  fanHouse(w)
  w.hall(626, 380, { w: 17.92, d: 6.35, h: 4, style: 'flat', base: 0.33 })
  w.pavilion(649, 415, { r: 3.76, n: 6 })
  rockery(w, 634, 405, 4.77, 5.917, 4.82)
  grove(w, 612, 368, 24.26, 6.438, 'bamboo', 16, 6.64)
  w.bridge(580, 397, 551, 399, 3.7, 1.64)
  w.path(3.47, [552, 401], [594, 392], [610, 400], [632, 411], [652, 418], [681, 415])

  courtyard(w, 425, 288, {
    width: 71,
    depth: 54,
    style: 'juan',
    hallW: 21.41,
    porch: false,
    label: '濂溪樂處',
    red: false,
    wing: true,
    gate: false,
    pave: false,
  })
  w.hall(432, 293, { w: 13.38, d: 6.94, h: 3.87, bays: 3, style: 'juan', base: 0.483 })
  w.pavilion(401, 330, { n: 6, r: 3.17 })
  w.bridge(401, 334, 390, 386, 3.19, 1.81, 3, true)
  w.bridge(402, 249, 392, 192, 3.82, 2.11, 3, true)
  w.bridge(389, 126, 393, 165, 3.211, 1.446, 1, true)
  w.path(3.45, [389, 119], [392, 195], [402, 249], [412, 255])
  for (let z of [238, 340]) w.lotus(428, z, 53.167, 11.461, 311)
  w.lotus(365, 302, 6.34, 25, 185)
  w.lotus(501, 307, 8.78, 23.22, 172)
  shrine(w, 350, 341, 3, 2.421, JADE, Y, 6)

  // From the northern fields to Beiyuan Shancun.
  field(w, 550, 56, 118, 34)
  field(w, 632, 201, 116, 51)
  w.flat(530, 104, 31, 24, Y, 0, false)
  w.hall(530, 104, {
    w: 14.23,
    d: 6.38,
    bays: 3,
    label: '多稼如雲',
    cottage:true,wood:0x74402e,
    style: 'juan',
    base: 0.34,
    paint: false,
  })
  w.path(2.627,[530,108.78],[530,113.72],[530,119.76])
  w.rock(521.122,111.63,1.257,1.204,.916)
  w.rock(520.763,112.48,.688,.724,.732)
  w.rock(538.643,109.352,1.086,1.254,.75)
  w.bridge(471, 84, 461, 121, 3.52, 1.42)
  w.path(3.627, [390, 128], [464, 123], [530, 119], [602, 129], [699, 133], [804, 112])
  w.flat(811, 98, 31, 39, Y, 0, false)
  w.hall(811, 96, {
    w: 16.414,
    d: 9.23,
    levels: 2,
    bays: 5,
    h: 4.56,
    label: '魚躍鳶飛',
    style: 'xieshan',
    base: 0.54,
  })
  w.bridge(816, 116, 826, 155, 4.163, 1.481)
  w.bridge(779, 90, 800, 93, 3.2, 1.196, 1, true)
  w.pavilion(794, 71, { r: 3.43, n: 6, double: true })
  village(w, 957, 132, 5)
  w.flat(957, 137, 123, 28, Y, 0, false)
  w.hall(946, 153, {
    w: 16.398,
    d: 6.67,
    h: 3.76,
    bays: 5,
    style: 'juan',
    label: '北遠山村',
    cottage:true,wood:0x74402e,
    base: 0.34,
    paint: false,
  })
  w.flat(946, 153, 28, 18, Y, 0, false)
  w.bridge(961, 114, 963, 82, 3.327, 1.34, 1, true)
  w.bridge(884, 149, 897, 182, 3.45, 1.743, 1, true)
  w.path(3.14, [823, 138], [866, 124], [918, 151], [962, 144], [1017, 129], [1090, 124], [1146, 96])
  w.hall(1013, 55, { w: 13.5, d: 6.5, h: 4.32, bays: 3, style: 'juan', base: 0.352, open: true, levels: 2 })
  w.platform(1013, 55, 16.74, 10.8, Y)
  w.bridge(994, 59, 1005, 56, 2.73, 1.14, 1, true)

  courtyard(w, 840, 209, {
    label: '西峰秀色',
    inside: 'tea',
    width: 73,
    depth: 41,
    hallW: 19.21,
    style: 'juan',
    pave: false,
  })
  grove(w, 831, 181, 25.4, 7, 'pine', 7, 9.52)
  rockery(w, 805, 194, 7.93, 5.56, 5.197)
  courtyard(w, 1096, 133, {
    width: 59,
    depth: 42,
    label: '四宜書屋',
    inside: 'study',
    style: 'juan',
    wing: false,
    porch: true,
    gate: false,
    pave: false,
  })
  w.pavilion(1138, 124, { r: 3.2, n: 4 }, Y, PI / 4)
  w.bridge(1096, 157, 1106, 183, 3.93, 1.74)
  w.path(3.76, [1051, 122], [1097, 156], [1106, 183], [1092, 226], [1072, 262])
  // Sheweicheng and the compound around the winding stream (Zuoshilinliu).
  w.flat(832, 330, 91, 136)
  for (let s of [-1, 1]) {
    w.wall(832 + s * 46, 262, 832 + s * 46, 399, true, 5.12, Y, JADE, 1.17)
    w.wall(832 + s * 46, 399, 832 + s * 10, 399, true, 5.12, Y, JADE, 1.17)
    for (let z of [291, 331, 370])
      w.hall(832 + s * 34, z, { w: 28.4, d: 8.62, bays: 7, h: 4.32, col: GREY, trim: JADE }, (-s * PI) / 2)
  }
  w.wall(786, 262, 878, 262, true, 5.12, Y, JADE, 1.16)
  w.hall(832, 277, { w: 25.88, d: 10.43, bays: 5, h: 5.13, col: YELLOW, trim: JADE, ornate: true })
  w.hall(832, 318, { w: 22.66, d: 13.41, h: 6.37, col: JADE, trim: YELLOW, double: true, ornate: true })
  w.hall(832, 358, {
    w: 18.83,
    d: 11.63,
    bays: 5,
    h: 4.891,
    col: YELLOW,
    trim: JADE,
    ornate: true,
    base: 1.14,
  })
  w.hall(832, 399, {
    w: 19.6,
    d: 7.92,
    h: 5.437,
    col: JADE,
    trim: YELLOW,
    ornate: true,
    bays: 5,
    gate: true,
    base: 0.751,
    label: '舍衛城',
  })
  library(w)
  field(w, 678, 289, 51, 58)
  w.path(4.81, [832, 398], [832, 407], [832, 421])
  market(w)
  theatre(w)
  // West of the market, the quieter waterside study and small garden.
  w.flat(777, 450, 43.2, 32, Y, 0, false)
  w.hall(777, 444, {
    w: 18.771,
    d: 7.924,
    style: 'juan',
    inside: 'tea',
    base: 0.52,
    label: '坐石臨流',
    trim: JADE,
  })
  w.pavilion(762.5, 456, { n: 6, r: 3.443 })
  w.gallery(786, 447, 791.6, 459.48, { railings: false })
  w.hill(752, 437, 14, 11, 6.183)
  rockery(w, 763.31, 448, 5.661, 4.039, 4.675)
  w.path(3.451, [777, 448], [778, 455], [799, 464], [801, 445], [801, 417])
  w.tree(772, 462, 'willow', 9.81)
  w.tree(791, 443, 'blossom', 6.83)
  w.pavilion(791, 544, { n: 6, r: 3.972 })
  w.flat(782, 565, 51, 48, Y, 0, false)
  w.hall(781, 561, { w: 17.56, d: 6.62, bays: 5, h: 4.01, style: 'juan' }, 0.13)
  rockery(w, 806, 534, 7.84, 6.493, 4.82)
}
