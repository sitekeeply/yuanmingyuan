import {threePools} from './santan.js'
import {easternShore} from './easternShore.js'
import {quyuanCourt} from './quyuan.js'
import {lotusSpan} from './lotusSpan.js'
import { PI, TAU, abs, random } from './math.js'
import { ground as Y } from './world.js'
import { YELLOW, GREY, JADE, GOLD } from './roof.js'
import { rail, perimeter, SILL, MARBLE } from './masonry.js'
import { hall } from './buildings.js'
import { pier, rockery } from './gardens.js'
import * as S from './surfaces.js'

// A covered pleasure boat. Curved sides and rails follow the sheer of the hull.
export function barge(g, size = 1, stone = false) {
  const L = 7.93 * size,
    W = 1.74 * size
  const side = (u, v, s) => {
    const t = u * 2 - 1
    return [
      L * t,
      W * (0.41 * v + 0.276 * t ** 6) - 0.13,
      s * W * (0.783 + 0.21 * v) * (1 - 0.49 * abs(t) ** 4),
    ]
  }
  for (let s of [-1, 1]) {
    g.patch(
      20,
      3,
      (u, v) => side(u, v, s),
      stone ? SILL : 0x713c26,
      stone ? S.Blocks : S.Wood,
      5,
      1,
      0.93,
      s < 0,
    )
    g.pipe(
      Array.from({ length: 16 }, (_, j) => side(j / 15, 1, s)),
      0.064,
      stone ? MARBLE : GOLD,
    )
    for (let sign of [-1, 1])
      g.at(sign * L * 0.72, 0.682, s * W * 0.907, 0, () => {
        rail(g, -L * 0.107, 0, L * 0.107, 0, 0, 0, stone, 1.41, 0.7)
      })
    let v = s > 0 ? 1 : 0
    g.face(
      side(v, 0, -1),
      side(v, 0, 1),
      side(v, 1, 1),
      side(v, 1, -1),
      stone ? SILL : 0x693122,
      stone ? S.Blocks : S.Wood,
    )
  }
  g.patch(20, 2, (u, v) => side(u, 1, 1 - 2 * v), stone ? SILL : 0x926042, stone ? S.Floor : S.Wood, 4, 2)
  g.at(0, W * 0.41 - 0.12, 0, 0, () => {
    hall(g, {
      w: L * 1.036,
      d: W * 1.448,
      h: 2.73,
      bays: 3,
      deep: 1,
      style: 'juan',
      over: 0.443,
      wood: 0x99412a,
      col: GREY,
      trim: stone ? GREY : JADE,
      lanterns: true,
      porch: 0.33,
      open: true,
    })
    for (let s of [-1, 1])
      rail(g, -L * 0.519, s * W * 0.735, L * 0.519, s * W * 0.735, 0, 0, false, 1.77, 0.88)
    g.box(0, 0.37, 0, L * 0.48, 0.71, 0.98, 0x693829, S.Wood)
    g.box(0, 0.731, 0, L * 0.54, 0.126, 1.118, 0x9c4b2c, S.Wood)
  })
}

function pengdao(w) {
  // An enclosed main island and two small outlying islands connected by bent bridges.
  w.flat(1257, 537, 45, 45, Y, 0, false)
  w.reserve(1256, 565, 35, 17)
  w.flat(1257, 537, 37, 36)
  w.hall(1257, 521.5, { w: 28.7, d: 8.69, bays: 7, h: 4.78, style: 'juan', base: 0.78, trim: JADE })
  w.hall(1257, 528.94, {
    w: 20.1,
    d: 6.83,
    bays: 5,
    h: 4.46,
    style: 'juan',
    base: 0.79,
    trim: JADE,
    lanterns: true,
  })
  for (let s of [-1, 1]) {
    w.hall(
      1257 + s * 17.61,
      541.49,
      { w: 16.9, d: 6.24, bays: 5, h: 4.22, base: 0.442, style: 'juan' },
      (-s * PI) / 2,
    )
    w.gallery(1257 + s * 17.61, 517.6, 1257 + s * 17.61, 533.4, { railings: false })
    w.gallery(1257 + s * 17.61, 550.9, 1257 + s * 17.61, 558, { railings: false })
    w.gallery(1257 + s * 17.61, 557, 1257 + s * 7, 557, { railings: false })
    w.tree(1257 + s * 11, 548, 'pine', 9.4)
    w.tree(1257 + s * 24.47, 539, 'willow', 12.67)
    w.tree(1257 + s * 12.73, 563, 'blossom', 6.1)
    w.rock(1257 + s * 10.74, 540, 1.766, 2.4, 1.49)
  }
  w.hall(1257, 557, {
    w: 14.21,
    d: 6.77,
    bays: 3,
    h: 4.386,
    style: 'juan',
    base: 0.44,
    gate: true,
    label: '蓬島瑤臺',
    lanterns: true,
  })
  pier(w, 1257, 568.51, 12.5)
  w.path(4.19, [1257, 549], [1257, 570])
  w.flat(1209.5, 494, 19, 14, Y, 0, false)
  w.hall(1208, 492, { w: 12.31, d: 5.87, h: 3.91, bays: 3, style: 'juan', base: 0.56 })
  w.tree(1201, 501, 'pine', 9.08)
  w.tree(1218, 487, 'willow', 11.48)
  rockery(w, 1218, 498, 3.57, 3.35, 2.87)
  for (let [x, z, a, b] of [
    [1237.46, 522.34, 1222, 521],
    [1222, 521, 1222, 505],
    [1222, 505, 1214, 501],
    [1281, 549, 1293, 549],
    [1293, 549, 1293, 542],
    [1293, 542, 1303, 542],
  ]) {
    w.bridge(x, z, a, b, 2.22, 0.051, 1, true)
  }
  w.flat(1310, 544, 14, 14, Y, 0, false)
  w.platform(1310, 544, 10.54, 10.52, Y + 0.286)
  w.hall(
    1310,
    544,
    {
      w: 6.97,
      d: 6.83,
      h: 3.9,
      bays: 3,
      deep: 3,
      open: true,
      base: 0,
      style: 'zan',
      trim: JADE,
      label: '瀛海仙山',
    },
    0,
    Y + 0.286,
  )
  w.tree(1317, 539, 'pine', 11.91)
  w.tree(1306, 536, 'willow', 11.04)
  w.tree(1316, 550, 'willow', 8.48)
  rockery(w, 1305, 550, 3.53, 3.1, 2.62)
  for (let [x, z, N] of [
    [1218, 528, 61],
    [1234, 567, 88],
    [1294, 562, 85],
    [1319, 556, 64],
  ])
    w.lotus(x, z, 9.4, 4.81, N)
  w.draw(1290, 0, 586, -0.37, (g) => barge(g))
  w.draw(1114, 0, 492, 0.226, (g) => barge(g, 0.89))
  w.draw(1371, 0, 403, -1.053, (g) => barge(g, 0.79))
  w.draw(548, 0, 1047, 0.65, (g) => barge(g, 0.76))
}

function quYuan(w) {
  lotusSpan(w)
  quyuanCourt(w)
  const rand = random(811)
  for (let i = 0; i < 25; i++) {
    let x = 855 + rand() * 67,
      z = i < 13 ? 712 + rand() * 96 : 854 + rand() * 87
    w.lotus(x, z, 6.27 + rand() * 8.6, 6.66, 128)
  }
  w.lotus(872, 849, 10, 3.7, 127)
  w.lotus(909, 870, 12, 5, 136)
  w.draw(886, 0, 757, 0.414, (g) => barge(g, 0.755))
}

export function fuhai(w) {
  pengdao(w)
  quYuan(w)
  // Lakeside study on the north shore and the Three Pools west of Fanghu.
  w.flat(1123, 281, 69, 33, Y, 0, false)
  w.hall(1111, 289, {
    w: 18.21,
    d: 8.16,
    h: 4.66,
    bays: 5,
    label: '平湖秋月',
    inside: 'tea',
    levels: 2,
    style: 'juan',
    trim: JADE,
    lanterns: true,
  })
  w.hall(1140, 279, { w: 13.2, d: 6.9, bays: 3, h: 4.02, style: 'juan' })
  w.gallery(1121, 288, 1136, 286, { railings: false })
  w.pavilion(1156, 296, { n: 6, r: 3.92 })
  pier(w, 1112, 303, 8.66)
  w.platform(1112, 298, 7.82, 6.173, Y)
  w.bridge(1151, 294, 1180, 267, 3.129, 1.86, 3, true)
  w.hill(1139, 237, 43, 24, 12.54)
  w.hill(1229, 252, 43, 18, 16.77)
  w.hill(1283, 250, 48, 22, 17.8)
  w.hill(1329, 268, 28, 18, 9.89)
  w.lotus(1086, 318, 20, 5.45, 92)
  w.path(3.87, [1080, 244], [1092, 277], [1115, 278], [1160, 284], [1215, 282], [1298, 275], [1320, 291])
  w.bridge(1306, 291, 1354, 286, 5.17, 1.88, 3, true)
  w.bridge(1206, 205, 1249, 207, 3.9, 1.83)
  threePools(w)
  w.hill(1301, 208, 21, 28, 6.88)
  w.bridge(1454, 314, 1490, 254, 4.301, 3.07, 3)

  // Along the east shore the halls look west over the water.
  easternShore(w)
  w.path(3.6,[1517,491],[1518,463],[1511,427],[1500,375],[1490,336])
  w.bridge(1510, 537, 1517, 491, 4.26, 2.516, 3)
  w.flat(1503, 416, 21, 74, Y, 0, false)
  w.hall(1505, 411, { w: 19.31, d: 8.71, h: 4.176, style: 'juan', label: '涵虛朗鑒' }, -PI / 2)
  w.hall(1501, 443, { w: 14.01, d: 7.11, h: 4.06, bays: 3, open: true, style: 'juan' }, -PI / 2)
  w.pavilion(1499, 388, { r: 3.88, n: 4, double: true }, Y, PI / 4)
  w.hill(1520, 417, 11.471, 38, 7.16)
  w.lotus(1481, 430, 6.2, 18.91, 96)
  w.lotus(1480, 651, 4.9, 21.33, 106)
  w.bridge(1505, 717, 1536, 741, 4.21, 2.61, 3)
  // Bieyou Dongtian, with a stone boat on the quieter backwater.
  w.flat(1431, 785, 61, 30, Y, 0, false)
  w.flat(1436, 765, 42, 21, Y, 0, false)
  w.path(3.347, [1436, 777], [1436, 761], [1447, 755], [1467, 757])
  w.hall(
    1436,
    785,
    {
      w: 19.918,
      d: 15.048,
      h: 4.51,
      bays: 5,
      label: '別有洞天',
      inside: 'tea',
      style: 'juan',
      rolls: 3,
      lanterns: true,
    },
    PI,
  )
  w.pavilion(1460, 778, { r: 3.33, n: 4 }, Y, PI / 4)
  w.hall(
    1413.44,
    782.31,
    { w: 14.81, d: 6.911, h: 4.489, bays: 5, levels: 2, style: 'juan', label: '納翠樓' },
    PI,
  )
  w.gallery(1427, 792.1, 1404, 792.1, { w: 2.31, closed: true })
  w.tree(1422.956, 768.367, 'willow', 11.298)
  w.tree(1448.157, 771.183, 'pine', 10.61)
  w.tree(1444.747, 772.328, 'shrub', 2.613)
  w.tree(1447.171, 769.451, 'shrub', 1.991)
  w.tree(1450.043, 781.14, 'blossom', 6.124)
  w.tree(1414.667, 775.14, 'maple', 7.654)
  w.inlet(1424.812, 761.63, 7.946, 5.663, -0.653)
  w.inlet(1428.93, 765.442, 4.386, 3.381, 0.481)
  w.lotus(1426.546, 762.64, 5.372, 3.921, 47)
  rockery(w, 1449.37, 763.65, 5.631, 6.314, 4.18)
  rockery(w, 1417.888, 765.21, 4.863, 7.541, 6.56)
  w.flat(1467, 756, 16, 11, Y, 0, false)
  w.hall(1467, 756, { w: 13.961, d: 6.42, h: 4, bays: 3, open: true }, PI)
  stoneBoat(w)
  rockery(w, 1415, 793, 6.18, 4.81, 3.59)
  w.hill(1377, 812, 28, 21, 8.61)
  w.hill(1470, 843, 30, 18, 7.66)
  w.lotus(1428, 817, 9.6, 5.23, 68)
  w.bridge(1382, 800, 1355, 841, 3.989, 2.139, 3)
  // A belvedere at the crown of the stone arch straddles the inlet to the south.
  w.bridge(1192, 803, 1254, 803, 5.77, 4.45, 1,false,Y,true,'pavilion')
  w.platform(1223, 803, 9.91, 10.04, 5.951, 5.27)
  w.platforms.at(-1).overpass=true
  w.draw(1223,5.951,803,0,g=>perimeter(g,9.82,9.97,0,0,0,5.77))
  for(let s of [-1,1])w.block(1223,803+4.935*s,9.901,.182,5.91,.974)
  w.hall(
    1223,
    803,
    {
      w: 6.438,
      d: 6.41,
      h: 3.86,
      base: 0,
      bays: 3,
      deep: 3,
      style: 'zan',
      double: true,
      col: GREY,
      trim: JADE,
      label: '夾鏡鳴琴',
      open: true,
    },
    PI,
    5.951,
  )
  w.hill(1292, 811, 29, 22, 13.65)
  w.hill(1160, 816, 29, 24, 10.65)
  w.flat(1295, 811, 22, 20, 13.1, 0, false)
  w.hall(1295, 811, { w: 14.26, d: 7.76, bays: 3, h: 4.11, style: 'juan', open: true }, PI, 13.1)
  w.hill(1112, 813, 31, 24, 9.271)
  w.hill(1076, 797, 22, 18, 7.7)
  w.pavilion(1082, 778, { r: 4.41, n: 8 })
  w.path(
    4,
    [1020, 729],
    [1043, 786],
    [1111, 834],
    [1177, 806],
    [1192, 803],
    [1254, 803],
    [1281, 838],
    [1323, 824],
    [1381, 802],
    [1430, 797],
    [1484, 753],
    [1503, 686],
  )
  // The west shore and the study to the west of Pinghu.
  w.hall(
    1023,
    698,
    { w: 16.4, d: 7.33, h: 3.928, bays: 5, label: '澡身浴德', style: 'juan', base: 0.472 },
    PI / 2,
  )
  w.flat(1022, 698, 18, 32, Y, 0, false)
  w.pavilion(1021, 665, { n: 6, r: 3.98 })
  w.hill(1002, 680, 14, 47, 12)
  w.hill(1008, 580, 15, 65, 15)
  w.hill(1018, 520, 16, 39, 12)
  w.hall(1017, 548, { w: 12.47, d: 7.788, bays: 3, h: 4.11, style: 'juan', open: true }, PI / 2)
  w.flat(1016, 549, 18, 23, Y, 0, false)
  w.path(
    3.817,
    [1028, 775],
    [1019, 711],
    [1023, 671],
    [1031, 600],
    [1025, 522],
    [1024, 478],
    [1017, 410],
    [1029, 337],
    [1084, 289],
  )
  w.bridge(1025, 483, 1023, 436, 4.224, 2.69, 3)
  twoCranes(w)
  w.hill(933, 304, 12, 33, 8.926)
  w.hill(1037, 277, 29, 37, 12.26)
  w.pavilion(999, 390, { r: 3.66, n: 4, double: true }, Y, PI / 4)
  rockery(w, 997, 363, 11, 7, 8.17)
  w.hill(975, 376, 25, 41, 13.375)
  w.hill(1061, 188, 19, 18, 6.988)
  w.hill(1071, 265, 13, 20, 5.866)
}

// A seven-bay stone boat, set into the south bank of the backwater.
// The open cabin and laps of the gunwales can also be explored on foot.
function stoneBoat(w) {
  const x = 1430.5,
    z = 823.58,
    y = 1.801
  w.hall(
    x,
    z,
    {
      w: 22.817,
      d: 4.719,
      deep: 1,
      bays: 7,
      base: 0,
      h: 3.473,
      open: true,
      style: 'juan',
      over: 0.969,
      label: '活畫舫',
      wood: 0x903823,
      lanterns: true,
    },
    PI,
    y,
  )
  w.walk(x, z, 27.2, 6.681, y)
  for (let s of [-1, 1]) w.walk(x + s * 14.46, z, 2.262, 4.48, y)
  w.draw(x, 0, z, 0, (g) => {
    const shape = (u, h, s) => [
      16.421 * u,
      y * h - 0.011,
      s * 3.41 * (1 - 0.564 * u ** 6) * (0.836 + 0.195 * h),
    ]
    for (let s of [-1, 1]) {
      g.patch(44, 3, (u, v) => shape(2 * u - 1, v * 1.453 - 0.453, s), SILL, S.Blocks, 8, 0.67, 1, s < 0)
      g.patch(
        33,
        1,
        (u, v) => shape(2 * u - 1, 0.877 + 0.121 * v, 1.023 * s),
        MARBLE,
        S.Stone,
        7,
        0.23,
        1,
        s < 0,
      )
      if (g.far) continue
      for (let j = 0; j < 16; j++) {
        const u = j / 8 - 1,
          t = (j + 1) / 8 - 1
        const [a, , b] = shape(u, 1, s),
          [A, , B] = shape(t, 1, s)
        rail(g, a, b, A, B, y, y, true, 2.2, 0.756)
      }
    }
    g.patch(42, 1, (u, v) => shape(2 * u - 1, 1, 1.97 * (0.5 - v)), 0xd2cbbb, S.Floor, 8.3, 1.77)
    for (let t of [-1, 1])
      g.face(
        shape(t, -0.45, -1),
        shape(t, -0.45, 1),
        shape(t, 1, 1),
        shape(t, 1, -1),
        SILL,
        S.Blocks,
        1,
        1,
        1,
        [t, 0, 0],
      )
    for (let t of [-1, 1]) rail(g, 16.293, t * 1.594, 16.293, 0, y, y, true, 1.78, 0.71)
    for (let i of [-1, 1])
      for (let j of [-1, 1]) {
        g.box(i * 7.304, y + 0.25, j * 2.726, 7.976, 0.497, 0.492, 0x7b311e, S.Wood)
        g.box(i * 7.304, y + 0.53, j * 2.726, 8.17, 0.093, 0.575, 0x9a4829, S.Coating)
      }
    for (let i = 0; i < 8; i++) {
      const a = (PI * i) / 4
      g.orb(
        13.94 + 1.173 * Math.cos(a),
        y + 0.265,
        1.173 * Math.sin(a),
        0.259,
        0.252,
        0.259,
        SILL,
        S.Stone,
        8,
        5,
      )
    }
    g.post(13.94, y, 0, 0.413, 0.562, SILL, S.Stone, 9)
    g.post(13.94, y + 0.555, 0, 0.81, 0.108, MARBLE, S.Stone, 16, 0.812, 1, true)
  })
  w.walk(1414.124, z, 3.01, 2.64, y)
  w.bridge(1414.547, z, 1403.481, z, 2.598, 0.27, 1, false, y)
  w.platform(1402.31, z, 2.441, 4.733, y)
  w.steps(1401.11, z, 2.679, y, Y, 1, -PI / 2)
  w.flat(1395.352, z, 12, 9, Y, 0, false)
  w.path(3.46, [1388, 824], [1403.72, 823.58])
  w.gallery(1396.146, 824.02, 1398.41, 810.296, { railings: false })
  w.gallery(1398.41, 810.296, 1403.524, 791, { railings: false })
  w.lotus(1449.24, 817.451, 5.914, 2.991, 36)
}

function twoCranes(w) {
  w.flat(988, 305, 61, 42, Y, 0, false)
  w.hall(987, 297.16, {
    w: 26.634,
    d: 9.657,
    bays: 7,
    h: 4.946,
    label: '廓然大公',
    style: 'juan',
    inside: 'tea',
    lanterns: true,
    brackets: true,
  })
  w.hall(987, 306.19, {
    label: '雙鶴齋',
    w: 17.932,
    d: 6.93,
    bays: 5,
    h: 4.176,
    style: 'juan',
    open: true,
    over: 1.19,
    base: 0.611,
  })
  w.platform(987, 307.23, 20.04, 11.96, Y + 0.609)
  w.steps(987, 313.2, 5.48, Y + 0.609, Y, 1.49)
  w.flat(987, 321, 25.5, 17.48, Y, 0, false)
  w.path(3.372, [987, 311], [987, 321], [982, 334])
  w.path(2.452, [964, 287], [970, 293], [971.542, 306.651], [984, 315])
  w.hall(948, 230, { w: 13.84, d: 6.201, h: 4.039, bays: 3, open: true, style: 'juan' }, -0.239)
  w.flat(948, 230, 24, 21, Y, 0, false)
  w.gallery(964, 284, 1002, 284, { railings: false })
  w.gallery(964, 283, 964, 265, { water: true, railings: false })
  w.bridge(964, 265, 959, 232, 3.02, 1.88, 3, true)
  w.hall(
    1005,
    260,
    { w: 15.46, d: 6.38, h: 4.32, bays: 5, style: 'juan', open: true, label: '綺吟堂' },
    -PI / 2,
  )
  w.flat(1006, 260, 14.07, 21, Y, 0, false)
  w.gallery(1002, 284, 1006, 269.71, { water: true, railings: false })
  w.pavilion(982.9, 271, { r: 3.617, n: 6, h: 3.67 })
  w.gallery(982.9, 273.61, 982.9, 283.6, { w: 2.338, water: true })
  for (let s of [-1, 1]) {
    w.tree(987 + 16 * s, 308.976, s < 0 ? 'willow' : 'maple', 9.02)
    w.tree(987 + 15.799 * s, 321.47, s > 0 ? 'elm' : 'pine', 8.638)
    w.tree(987 + 11.816 * s, 316.97, 'shrub', 1.89)
    w.tree(987 + 13.315 * s, 314.271, 'shrub', 2.263)
  }
  w.inlet(976.86, 320.24, 5.92, 3.841, -0.6)
  w.lotus(976.65, 320.65, 4.11, 3.551, 36)
  w.tree(967, 273, 'willow', 10.339)
  w.tree(1008, 283, 'willow', 9.541)
  rockery(w, 1005, 313, 4.816, 5.214, 5.092)
  rockery(w, 966, 310, 4.617, 9.174, 6.111)
  rockery(w, 969.1, 270.471, 4.73, 5.47, 5.8)
  rockery(w, 991.57, 213.547, 8.891, 5.938, 5.311)
  w.lotus(975.54, 256.711, 9.748, 6.34, 96)
  w.lotus(984.82, 242.71, 10.792, 4.619, 82)
}
