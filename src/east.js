import { ruyuan } from './ruyuan.js'
import { eastStreet } from './market.js'
import { PI, TAU, cos, sin, abs, min, max } from './math.js'
import { ground as Y } from './world.js'
import { GREY, JADE, YELLOW, GOLD } from './roof.js'
import { SILL, rail } from './masonry.js'
import { paifang, courtyard, grove, rockery, urns, shrine, pier } from './gardens.js'
import { barge } from './fuhai.js'
import * as S from './surfaces.js'

function roundTerrace(g, R, y, b) {
  let n = g.far ? 40 : 96
  g.lathe(
    0,
    0,
    [
      [b, 0],
      [b, R],
      [b + 0.31, R],
      [b + 0.42, R - 0.24],
      [y - 0.29, R - 0.24],
      [y - 0.18, R],
      [y, R],
      [y, 0],
    ],
    SILL,
    S.Blocks,
    n,
  )
  for (let j = 0; j < n; j++) {
    let a = (j * TAU) / n,
      t = ((j + 1) * TAU) / n
    let p = (u) => [R * cos(u), y + 0.009, R * sin(u)]
    let k = g.count
    for (let [x, h, z] of [[0, y + 0.009, 0], p(t), p(a)])
      g.v(x, h, z, 0, 1, 0, 0xccc4b1, S.Floor, x / 4.3, z / 4.3)
    g.idx.push(k, k + 1, k + 2)
    let D = R - 0.33
    if (min(abs(cos(a + PI / n)), abs(sin(a + PI / n))) * D > 4.67)
      rail(g, D * cos(a), D * sin(a), D * cos(t), D * sin(t), y, y, true, 2.86)
  }
}
function haiyue(w) {
  const X = 1739,
    Z = 507,
    Y1 = 1.86,
    Y2 = 3.66
  w.reserve(X, Z, 89, 89)
  w.draw(X, 0, Z, 0, (g) => {
    roundTerrace(g, 39.84, Y1, -0.61)
    roundTerrace(g, 31.33, Y2, Y1)
  })
  function disc(r, y) {
    for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) {
      let half = Math.sqrt(max(0, r * r - i * i))
      if (half > 0.1) w.walk(X, Z + i, 2 * half, 1.17, y)
    }
  }
  disc(39.84, Y1)
  disc(31.33, Y2)
  w.hall(
    X,
    Z,
    {
      w: 15.5,
      d: 15.5,
      bays: 5,
      deep: 5,
      levels: 3,
      h: 4.864,
      col: YELLOW,
      trim: JADE,
      style: 'zan',
      label: '海嶽開襟',
      ornate: true,
      lanterns: true,
      base: 0.724,
      stepWidth: 4.891,
      over: 2.07,
    },
    0,
    Y2,
  )
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2,
      p = (u, v) => [X + cos(a) * u + sin(a) * v, Z - sin(a) * u + cos(a) * v]
    pier(w, ...p(0, 41), 13.71, Y1, a)
    paifang(w, ...p(0, 37.42), a, JADE, Y1, 5.48)
    w.steps(...p(0, 31.35), 8.86, Y2, Y1, 4.31, a, true)
    w.hall(
      ...p(17, 17),
      {
        w: 6.147,
        d: 6.14,
        h: 3.56,
        bays: 3,
        deep: 3,
        open: true,
        col: YELLOW,
        trim: JADE,
        double: true,
        style: 'zan',
        ornate: true,
        base: 0.226,
      },
      a,
      Y2,
    )
    if (i % 2 === 0) {
      w.hall(
        ...p(0, 21.05),
        {
          w: 11.42,
          d: 6.59,
          h: 4.3,
          bays: 3,
          col: YELLOW,
          trim: JADE,
          double: true,
          gate: true,
          style: 'xieshan',
          ornate: true,
          lanterns: true,
          base: 0.271,
          stepWidth: 3.44,
        },
        a,
        Y2,
      )
      for (let s of [-1, 1])
        for (let j = 0; j < 3; j++) {
          const f = (k) => p(s * 23.27 * sin(k), 23.27 * cos(k))
          const ang = 0.24 + j * 0.182
          w.gallery(...f(ang), ...f(ang + 0.182), { w: 2.31, h: 2.95, col: JADE, trim: YELLOW }, Y2 + 0.16)
        }
    }
    w.lotus(...p(29, 33), 6.3, 6.7, 83)
  }
  w.draw(1694, 0, 547, -1.981, (g) => barge(g, 0.814))
  w.draw(1800, 0, 475, 0.613, (g) => barge(g, 0.963))
}
export function changchun(w) {
  haiyue(w)
  w.hall(
    1609,
    507,
    {
      w: 9.81,
      d: 9.81,
      bays: 3,
      deep: 3,
      h: 4.2,
      col: GREY,
      trim: JADE,
      style: 'zan',
      double: true,
      open: true,
    },
    PI / 2,
  )
  w.flat(1609, 507, 19.44, 19.44)
  w.bridge(1581, 508, 1600, 508, 5.26, 1.07)
  pier(w, 1619, 507, 9.66, Y, PI / 2)
  w.hall(1856, 510, { w: 17.42, d: 7.89, h: 4.386, style: 'juan', open: true }, -PI / 2)
  w.flat(1856, 510, 18, 33, Y, 0, false)
  // Hanjingtang and Chunhuaxuan occupy the central island.
  w.flat(1955, 602, 133, 195, Y, 0, false)
  w.flat(1955, 619, 77, 156)
  for (let s of [-1, 1]) {
    w.wall(1955 + s * 52, 519, 1955 + s * 52, 693, true, 3.27)
    w.wall(1955 + s * 52, 693, 1955 + s * 13, 693, true, 3.27)
    w.gallery(1955 + s * 37.88, 528, 1955 + s * 37.88, 686, {
      w: 3.08,
      h: 3.593,
      closed: true,
      railings: false,
    })
    for (let z of [556, 603, 648]) {
      w.hall(
        1955 + s * 26.41,
        z,
        { w: 21.77, d: 7.3, h: 4.48, bays: 5, base: 0.75, style: 'juan', lanterns: true },
        (-s * PI) / 2,
      )
    }
    w.hall(1955 + s * 22.93, 525, { w: 17.88, d: 8.24, bays: 5, h: 4.37, style: 'juan', levels: 2 })
    if (s < 0)
      w.hall(
        1955 + s * 58.48,
        609,
        { w: 34.95, d: 6.584, h: 3.978, bays: 9, base: 0.31, style: 'flat' },
        (-s * PI) / 2,
      )
    w.hall(1955 + s * 25.09, 686, { w: 17.38, d: 6.874, bays: 5, h: 4.1, style: 'flat' })
    w.tree(1955 + s * 13, 647, 'pine', 10.32)
    w.tree(1955 + s * 17, 621, 'blossom', 6.7)
    w.tree(1955 + s * 13, 598, 'cypress', 10.45)
    w.tree(1955 + s * 14, 571, 'pine', 9.94)
    grove(w, 1955 + s * 48, 714, 19.82, 12.32, 'elm', 11, 8.17)
  }
  eastStreet(w)
  w.wall(1903, 519, 2007, 519, true, 3.27)
  w.hall(1955, 691, {
    gate: true,
    w: 23.3,
    d: 9.6,
    h: 4.65,
    bays: 5,
    style: 'juan',
    lanterns: true,
    base: 0.77,
  })
  w.hall(1955, 663, {
    label: '含經堂',
    inside: 'study',
    w: 31.64,
    d: 12.4,
    h: 5.62,
    bays: 7,
    style: 'juan',
    trim: JADE,
    lanterns: true,
    base: 1.17,
    ornate: true,
    both: true,
    stepWidth: 8.52,
  })
  w.hall(1955, 623, { w: 27.24, d: 10.97, bays: 7, h: 5.41, base: 0.925, lanterns: true, both: true })
  w.hall(1955, 583, {
    w: 32.11,
    d: 12.63,
    bays: 7,
    h: 5.683,
    trim: JADE,
    style: 'juan',
    ornate: true,
    base: 1.1,
  })
  w.hall(1955, 539, { w: 25.53, d: 10.23, bays: 5, h: 4.68, style: 'juan', levels: 2, base: 0.75 })
  urns(w, 1955, 675, 9.52, Y, 1.42)
  w.flat(1955, 854, 102, 79)
  w.bridge(1955, 750, 1955, 825, 7.21, 2.871, 5)
  w.hall(1955, 844, { w: 22.82, d: 8.826, h: 4.892, bays: 5, base: 0.651, gate: true, style: 'juan' })
  w.hall(1955, 887, {
    label: '長春園',
    w: 25.04,
    d: 9.24,
    h: 5.081,
    bays: 5,
    base: 0.793,
    gate: true,
    style: 'juan',
    lanterns: true,
  })
  w.path(7.92, [1955, 695], [1955, 755], [1955, 862], [1955, 920])
  w.flat(1955, 756, 15, 13)
  w.flat(1955, 820, 18, 10)
  w.bridge(2014, 693, 2062, 700, 4.81, 1.76, 3)
  w.bridge(1851, 703, 1882, 688, 4.01, 1.85, 3)
  w.hill(1911, 744, 31, 23, 11)
  w.hill(2011, 743, 31, 25, 12)
  // Lion Grove: shoreline galleries meander through groups of limestone crags.
  w.flat(1687, 306, 134, 64, Y, 0, false)
  w.hall(1675, 298, {
    w: 19.983,
    d: 8.643,
    h: 4.15,
    label: '獅子林',
    inside: 'study',
    style: 'juan',
    lanterns: true,
  })
  w.hall(1731, 299, { w: 15.88, d: 6.94, h: 4.218, levels: 2, style: 'juan' }, -0.283)
  w.pavilion(1706, 334, { r: 3.41, n: 6 })
  w.gallery(1666, 322, 1684, 328, { water: true })
  w.gallery(1684, 328, 1704, 332, { water: true, lanterns: true })
  for (let [x, z, W, D, h] of [
    [1654, 293, 13, 10, 7.5],
    [1667, 316, 8, 6.67, 4.9],
    [1699, 301, 9, 8, 5.91],
    [1717, 319, 11, 7, 7.481],
    [1748, 309, 9.49, 7.44, 4.16],
    [1711, 289, 8, 9, 4.61],
  ])
    rockery(w, x, z, W, D, h)
  w.path(3.1, [1624, 330], [1664, 310], [1693, 313], [1716, 298], [1739, 319], [1769, 293])
  w.lotus(1718, 347, 19.5, 6.34, 111)
  courtyard(w, 1737, 716, {
    label: '思永齋',
    inside: 'tea',
    width: 67,
    depth: 49,
    northDoor: -20,
    pave: false,
    porch: true,
    wing: false,
    levels: 2,
  })
  w.path(3.298, [1717, 688], [1717, 696], [1723, 709], [1733, 718])
  w.bridge(1717, 688, 1716, 651, 4.304, 1.91, 3)
  w.pavilion(1706, 663, { n: 6, r: 3.71 })
  w.flat(1706, 663, 13, 12, Y, 0, false)
  ruyuan(w)
  courtyard(w, 2264, 542, { label: '鑒園', width: 61, depth: 58, style: 'juan', pave: false })
  w.hill(2294, 509, 15, 34, 9.1)
  w.pavilion(2288, 639, { n: 6, r: 4.31, double: true })
  w.hall(2239, 681, { w: 18.638, d: 8.443, h: 4.17, style: 'juan', open: true })
  w.flat(2239, 681, 26, 21, Y, 0, false)
  w.flat(1835, 279, 66, 48)
  w.hall(1835, 277, {
    w: 21.761,
    d: 9.28,
    h: 5.18,
    bays: 5,
    col: YELLOW,
    trim: JADE,
    label: '法慧寺',
    ornate: true,
  })
  shrine(w, 1860, 272, 5, 3.92, JADE)
  courtyard(w, 2075, 279, { width: 81, depth: 33, gate: false, wing: false, hallW: 23.08, pave: false })
  w.hall(2142, 831, { w: 17.6, d: 8.13, bays: 5, h: 4.22, style: 'juan', open: true })
  w.platform(2142, 831, 21.67, 12.24, Y)
  w.bridge(2129, 831, 2083, 842, 4.651, 1.296, 3, true)
  w.bridge(2141, 838, 2142, 879, 3.84, 1.942, 3)
  w.path(
    3.874,
    [1621, 507],
    [1612, 347],
    [1625, 275],
    [1725, 267],
    [1874, 287],
    [1978, 277],
    [2178, 281],
    [2250, 286],
    [2318, 288],
  )
  w.path(
    4.622,
    [1608, 506],
    [1608, 683],
    [1618, 814],
    [1653, 854],
    [1804, 854],
    [1919, 872],
    [2032, 881],
    [2083, 843],
  )
  w.path(
    4.513,
    [1904, 532],
    [1872, 575],
    [1883, 687],
    [1902, 716],
    [1955, 716],
    [2011, 694],
    [2019, 640],
    [2030, 522],
    [1977, 511],
  )
  w.bridge(1634, 735, 1685, 743, 4.463, 1.659, 3)
  w.bridge(1808, 280, 1847, 331, 3.71, 2.78, 3)
  w.bridge(2288, 439, 2345, 442, 4.22, 2.775, 3)
  w.bridge(2258, 736, 2301, 779, 4.671, 2.482, 3)
  w.bridge(2043, 801, 2048, 755, 4.292, 2.175, 3)
  for (let p of [
    [1651, 354, 16, 28, 8],
    [1630, 402, 12, 41, 7],
    [1850, 428, 14, 61, 11],
    [1874, 511, 27, 22, 12],
    [1979, 503, 43, 12, 8.31],
    [2098, 498, 34, 16, 9],
    [2196, 536, 31, 19, 7.81],
    [2238, 614, 19, 26, 7.61],
    [2273, 660, 26, 31, 9],
    [2257, 697, 15, 23, 6.14],
    [1813, 656, 21, 47, 9.16],
    [1661, 728, 11, 26, 6.883],
    [1660, 830, 34, 21, 7.924],
    [1796, 829, 55, 16, 7.283],
    [2096, 724, 34, 38, 12.32],
  ])
    w.hill(...p)
}

function immortal(g) {
  const bronze = 0x8d7046
  g.lathe(
    0,
    0,
    [
      [0, 1.29],
      [0.273, 1.24],
      [0.33, 1.15],
      [0.613, 0.86],
      [0.846, 1.17],
      [1.07, 0.91],
      [1.26, 0.79],
      [1.3, 0],
    ],
    SILL,
    S.Stone,
    8,
  )
  g.lathe(
    0,
    0,
    [
      [1.31, 0.56],
      [1.46, 0.685],
      [2.31, 0.441],
      [2.61, 0.353],
      [3.24, 0.423],
      [3.44, 0.325],
      [3.78, 0.357],
      [3.792, 0],
    ],
    bronze,
    S.Bronze,
    14,
  )
  g.orb(0, 4.064, 0, 0.255, 0.353, 0.271, bronze, S.Bronze)
  g.orb(0, 4.391, -0.125, 0.158, 0.19, 0.18, bronze, S.Bronze)
  for (let s of [-1, 1]) {
    g.rod([s * 0.21, 3.518, 0], [s * 0.554, 3.996, 0.14], 0.211, 0.14, bronze)
    g.rod([s * 0.554, 3.996, 0.14], [s * 0.492, 4.81, 0.213], 0.153, 0.078, bronze)
  }
  g.lathe(
    0,
    0.176,
    [
      [4.722, 0],
      [4.773, 0.574],
      [4.889, 0.827],
      [5.013, 0.81],
      [4.947, 0],
    ],
    GOLD,
    S.Bronze,
    20,
  )
}

export function qichun(w) {
  // Palace gate and the square double-eaved pavilion west of it.
  w.flat(1554, 1503, 73, 96)
  w.doorway(1518, 1456, 1518, 1551, 57, true, 3.721)
  w.wall(1590, 1456, 1590, 1551, true, 3.721)
  w.hall(1554, 1548, {
    w: 22.211,
    d: 8.442,
    h: 5.42,
    bays: 5,
    gate: true,
    style: 'juan',
    base: 0.776,
    label: '綺春園',
    lanterns: true,
  })
  w.hall(1554, 1514, { w: 14.236, d: 6.799, h: 4.282, gate: true, bays: 3, style: 'juan', base: 0.538 })
  w.hall(1554, 1472, { w: 26.65, d: 11.771, h: 5.357, bays: 7, style: 'juan', ornate: true, base: 0.911 })
  w.wall(1534, 1591, 1574, 1591, true, 4.33)
  for (let s of [-1, 1]) {
    w.wall(1554 + s * 11, 1548, 1554 + s * 36, 1548, true)
    w.hall(1554 + s * 24, 1490, { w: 19, d: 6.138, bays: 5, h: 3.77, style: 'juan' }, (-s * PI) / 2)
    w.tree(1554 + s * 18, 1526, 'pine', 11.9)
  }
  w.path(6.94, [1554, 1588], [1554, 1471], [1559, 1443], [1554, 1310], [1572, 1237])
  w.reserve(1463, 1512, 26.41, 27)
  w.platform(1463, 1512, 17.47, 17.47, 1.83)
  w.hall(
    1463,
    1512,
    {
      label: '鑒碧亭',
      w: 12.021,
      d: 12.021,
      bays: 3,
      deep: 3,
      h: 4.571,
      style: 'zan',
      base: 0.193,
      col: GREY,
      trim: JADE,
      double: true,
      ornate: true,
      open: true,
      lanterns: true,
    },
    0,
    1.83,
  )
  for (let [x, z] of [
    [1454, 1501],
    [1471, 1502],
    [1452, 1520],
    [1473, 1523],
  ])
    rockery(w, x, z, 3.05, 2.73, 1.73, 1.07)
  w.bridge(1471.67, 1512, 1515.35, 1513, 3, 0.413, 3, true)
  w.path(2.93, [1515, 1513], [1521, 1513], [1540, 1515], [1554, 1526])
  w.lotus(1441, 1511, 11.57, 17.947, 206)
  w.lotus(1486, 1534, 22, 6, 176)
  w.hall(1434, 1341, { w: 18.243, d: 6.231, bays: 5, h: 4.57, style: 'juan', label: '天心臺' })
  w.flat(1434, 1344, 33, 23, Y, 0, false)
  w.bridge(1444, 1320, 1483, 1276, 3.32, 1.81, 3)
  courtyard(w, 1164, 1554, {
    width: 81,
    depth: 132,
    style: 'xieshan',
    col: GREY,
    trim: JADE,
    hallW: 27.91,
    hallD: 10.22,
    red: true,
    ornate: true,
    porch: true,
  })
  w.hall(1164, 1541, { w: 23.34, d: 10.61, bays: 5, h: 5.02, ornate: true, trim: JADE })
  w.hall(1164, 1584, { w: 17.27, d: 6.948, bays: 5, h: 4.54, trim: JADE, gate: true })
  for (let s of [-1, 1]) shrine(w, 1164 + s * 25, 1575, 3, 3.431, JADE)
  w.flat(1341, 1541, 61, 68, Y, 0, false)
  w.hall(1341, 1528, { w: 23.4, d: 10.73, bays: 5, h: 4.26, style: 'juan', open: true, levels: 2 })
  w.tree(1356, 1550, 'willow', 12.2)
  w.tree(1321, 1548, 'pine', 13.27)
  pier(w, 1339, 1619, 8.66)
  w.bridge(1300, 1536, 1234, 1513, 3.982, 2.609, 3)
  w.bridge(1557, 1372, 1554, 1424, 4.71, 2.471, 3)
  w.flat(1554, 1430, 21, 26, Y, 0, false)
  w.flat(1557, 1370, 25, 25, Y, 0, false)
  // The bronze dew catcher on an outcrop in the centre of the garden.
  w.hill(1544, 1260, 20, 38, 6.06)
  w.flat(1544, 1260, 8, 8, 6.939, 0, false)
  rockery(w, 1544, 1260, 7.76, 8.44, 5.9, 2.13)
  w.draw(1544, 6.716, 1260, 0, (g) => g.post(0, 0, 0, 1.581, 1.103, 0x998875, S.Stone, 8, 1.318, 1, true))
  w.block(1544, 1260, 2.416, 2.416, 6.61, 4.84)
  w.draw(1544, 7.781, 1260, 0, immortal)
  w.hall(1548, 1314, { w: 14.51, d: 6.74, h: 4.162, bays: 3, style: 'juan', open: true })
  w.flat(1548, 1314, 23, 20, Y, 0, false)
  grove(w, 1558, 1286, 6.621, 16.661, 'maple', 12, 6.368)
  // H a n q i u and the islands of Fenglinzhou.
  w.flat(1696, 1116, 74, 73, Y, 0, false)
  w.hall(1696, 1104, {
    label: '涵秋館',
    inside: 'tea',
    w: 19.19,
    d: 9.411,
    bays: 5,
    levels: 2,
    style: 'juan',
    lanterns: true,
  })
  w.hall(1697, 1138, { w: 16.02, d: 7.466, h: 3.938, bays: 5, style: 'juan', open: true })
  w.gallery(1713, 1106, 1713, 1136, { w: 2.667, col: GREY })
  w.gallery(1713, 1136, 1705, 1136, { w: 2.667, col: GREY })
  grove(w, 1660, 1121, 13.61, 33, 'maple', 11, 10.63)
  w.hill(1663, 1098, 23, 33, 8.48)
  w.hill(1729, 1092, 18, 35, 6.71)
  w.pavilion(1755, 1121, { r: 3.891, n: 6 })
  w.flat(1837, 1087, 48, 43)
  w.hall(1837, 1076, {
    label: '鳳麟洲',
    inside: 'tea',
    w: 21.26,
    d: 8.66,
    h: 4.693,
    bays: 5,
    style: 'juan',
    lanterns: true,
    base: 0.752,
  })
  w.hall(1837, 1101, { w: 14.66, d: 6.1, h: 4.09, bays: 3, open: true, style: 'juan' })
  for (let s of [-1, 1])
    w.gallery(1837 + s * 16.12, 1072, 1837 + s * 16.12, 1104, { w: 2.76, railings: false, closed: true })
  w.flat(1890, 1082, 21.22, 28.307, Y, 0, false)
  w.hall(1890, 1080, { w: 14.313, d: 6.139, bays: 3, h: 3.76, style: 'flat' }, PI / 2)
  for (let [a, b, c, d] of [
    [1758, 1119, 1774, 1119],
    [1774, 1119, 1774, 1102],
    [1774, 1102, 1796, 1102],
    [1796, 1102, 1796, 1093],
    [1796, 1093, 1817, 1093],
    [1859, 1087, 1870, 1087],
    [1870, 1087, 1870, 1093],
    [1870, 1093, 1887, 1093],
  ]) {
    w.bridge(a, b, c, d, 2.59, 0.021, 1, true)
  }
  w.platform(1844, 994, 13.71, 13.71, 1.96)
  w.hall(
    1844,
    994,
    {
      w: 8.254,
      d: 8.254,
      bays: 3,
      deep: 3,
      base: 0,
      h: 3.74,
      open: true,
      double: true,
      style: 'zan',
      trim: JADE,
    },
    0,
    1.96,
  )
  pier(w, 1838, 1120, 8.45)
  w.lotus(1814, 1126, 16.29, 10.176, 124)
  w.lotus(1884, 1106, 8.76, 22.83, 165)
  w.lotus(1852, 987, 21.42, 5.83, 85)
  w.draw(1790, 0, 1158, -0.54, (g) => barge(g, 0.838))
  courtyard(w, 1824, 1350, {
    label: '敷春堂',
    inside: 'tea',
    width: 88,
    depth: 66,
    westDoor: -18,
    hallW: 27,
    hallD: 10.43,
    bays: 7,
    ornate: true,
  })
  courtyard(w, 1826, 1410, { width: 73, depth: 47, hallW: 18.13, pave: false, gate: false })
  w.path(3.26, [1776, 1332], [1789, 1332], [1804, 1342], [1824, 1345])
  w.bridge(1776, 1332, 1744, 1332, 5.443, 2.068, 3)
  w.bridge(1572, 1204, 1614, 1153, 4.191, 1.652, 3)
  w.bridge(1667, 1172, 1669, 1227, 4.79, 2.63, 3)
  w.path(4, [1557, 1373], [1570, 1286], [1572, 1204], [1614, 1153], [1673, 1157], [1696, 1115], [1757, 1120])
  w.path(4.12, [1665, 1170], [1669, 1227], [1715, 1267], [1746, 1331], [1825, 1340], [1870, 1408])
  courtyard(w, 1205, 1216, { label: '春澤齋', width: 79, depth: 47, wing: false, porch: true, pave: false })
  courtyard(w, 1092, 1194, { width: 82, depth: 66, hallW: 20.16, pave: false, red: true })
  w.hall(1456, 1134, { w: 19.74, d: 7.26, h: 4.321, bays: 5, style: 'juan', levels: 2 })
  w.flat(1456, 1134, 34, 22, Y, 0, false)
  w.bridge(1442, 1149, 1361, 1152, 4.832, 3.653, 5)
  w.bridge(1338, 1120, 1301, 1172, 4.45, 2.42, 3)
  w.bridge(1480, 1129, 1530, 1129, 4.4, 2.132, 3)
  w.bridge(1199, 1117, 1202, 1169, 3.87, 2.145, 3)
  w.bridge(1212, 1247, 1188, 1299, 5.44, 2.819, 3)
  w.path(
    3.84,
    [989, 1141],
    [1071, 1147],
    [1118, 1146],
    [1178, 1180],
    [1206, 1216],
    [1272, 1214],
    [1301, 1172],
    [1338, 1120],
    [1361, 1152],
    [1442, 1149],
    [1480, 1129],
    [1530, 1129],
    [1565, 1176],
  )
  w.pavilion(1607, 941, { n: 8, r: 4.292 }, Y)
  w.flat(1607, 941, 15, 13, Y, 0, false)
  w.pavilion(1100, 1032, { n: 6, r: 4.44, double: true })
  for (let a of [
    [1187, 1142, 28, 15, 7.46],
    [1154, 1316, 18, 22, 4.8],
    [1094, 1246, 34, 13, 6],
    [1318, 1511, 14, 16, 5],
    [1363, 1557, 26, 21, 8.71],
    [1553, 995, 19, 18, 6.637],
    [1516, 1063, 29, 13, 7.73],
    [1681, 1293, 17, 18, 4.871],
    [1735, 1246, 23, 32, 9.4],
    [1895, 1363, 22, 39, 10.76],
    [1627, 1565, 31, 9.32, 5.72],
  ])
    w.hill(...a)
}
