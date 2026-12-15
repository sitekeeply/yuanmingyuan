import { PI } from './math.js'
import { ground as Y } from './world.js'
import { rail } from './masonry.js'
import { rockery, grove } from './gardens.js'
import { scholarStone } from './fishpond.js'

// Ruyuan was inspired by Nanjing's Zhan Garden. Dimensions of Yanqing Hall
// and its two terraces follow the Yuanmingyuan Park reconstruction study.
// Around them the path and water's edge are adapted to this island.
export function ruyuan(w) {
  const x = 2149,
    z = 595
  w.flat(x, 612, 48, 56, Y, 0, false)
  w.hall(x, z, {
    label: '延清堂',
    w: 22.848,
    d: 19.968,
    h: 4.93,
    bays: 5,
    deep: 3,
    style: 'juan',
    rolls: 3,
    inside: 'study',
    base: 1,
    wood: 0x82452d,
    lanterns: true,
    brackets: true,
    over: 1.793,
    stepOut: 2.496,
    porch: 1.664,
    noStep: true,
  })
  w.platform(x, 610.216, 19.68, 7.968, Y + 0.16, Y - 0.27)
  w.steps(x, 606.226, 5.173, Y + 1, Y + 0.16, 1.897, 0, false, 5)
  w.steps(x, 614.193, 5.582, Y + 0.16, Y, 0.457)
  w.platform(x, 579.125, 12.3, 9.3, Y + 0.85)
  w.platform(x, 572.841, 5.1, 3.35, Y - 0.25)
  w.steps(x, 574.481, 3.824, Y + 0.85, Y - 0.25, 2.092, PI, true, 4)
  w.steps(x, 583.775, 4.121, Y + 1, Y + 0.85, 0.391, PI)
  w.draw(x, Y + 0.85, 579.125, 0, (g) => {
    for (let s of [-1, 1]) {
      rail(g, 6.031 * s, 4.421, 6.031 * s, -4.511, 0)
      rail(g, 6.031 * s, -4.511, 2.043 * s, -4.511, 0)
    }
  })
  // The banks curve around an off-axis pond. A narrow wooden footbridge
  // leads through its two artificial hills to the eastern moon gate.
  w.inlet(2159.57, 619.93, 6.58, 5.764, 0.216)
  w.inlet(2156.738, 623.449, 4.591, 3.633, -0.394)
  w.lotus(2158, 620, 5.408, 3.86, 46)
  w.bridge(2150.437, 616.478, 2167.38, 621.696, 2.14, 0.407, 1, true)
  w.path(3, [2122, 617.15], [2130, 617.15], [2139, 621.83], [2149, 617.38], [2149, 613.2])
  w.path(2.762, [2149, 616], [2149, 629], [2149, 637])
  w.path(2.77, [2166.31, 621.476], [2169.437, 622.961], [2172.5, 627.45], [2176, 627.45])
  w.path(2.654, [2138.365, 613.85], [2132.918, 607.337], [2136, 599.21])
  rockery(w, 2135.84, 626.84, 5.466, 5.12, 3.817)
  rockery(w, 2164.379, 610.177, 4.58, 3.86, 3.777)
  for (let [u, v, h, a] of [
    [2138.716, 624.957, 3.294, 0.524],
    [2163.374, 613.711, 3.753, -0.235],
    [2166.27, 615.21, 2.618, -0.613],
    [2136.163, 610.47, 4.871, 0.334],
    [2141.283, 613.412, 2.424, 0.165],
  ]) {
    w.draw(u, Y, v, a, (g) => scholarStone(g, 0, 0, 0, h, Math.round(v * 39)))
    w.block(u, v, h * 0.61, h * 0.477, Y, h, a)
  }
  w.pavilion(2133.49, 613.01, { n: 4, r: 3.29, h: 3.17 }, Y, PI / 4)
  for (let s of [-1, 1]) {
    const side = x + s * 23.5,
      gate = s < 0 ? 617.15 : 627.45
    w.doorway(side, 585, side, 635, gate - 585, false, 2.964)
    w.gallery(side - s * 2.186, 587, side - s * 2.186, gate - 2.252, { w: 2.387, railings: false })
    w.gallery(side - s * 2.186, gate + 2.252, side - s * 2.186, 633, { w: 2.387, railings: false })
    w.wall(side, 635, x + 5 * s, 635)
    w.wall(side, 585, x + 12.665 * s, 585)
    w.tree(x + 15.786 * s, 599.468, s < 0 ? 'pine' : 'maple', 11.78)
    w.tree(x + s * 18.47, 629.1, s < 0 ? 'elm' : 'willow', 9.99)
  }
  w.hall(x, 635, {
    gate: true,
    w: 10.29,
    d: 4.218,
    h: 3.56,
    bays: 3,
    label: '如園',
    style: 'juan',
    base: 0.278,
  })
  w.tree(2139.143, 614.471, 'blossom', 6.089)
  w.tree(2141.618, 627.484, 'elm', 8.681)
  w.tree(2166.383, 609.074, 'pine', 10.198)
  w.tree(2162.148, 626.995, 'willow', 7.559)
  grove(w, 2133.732, 607.716, 2.388, 3.844, 'bamboo', 10, 6.61)
  grove(w, 2165.661, 602.306, 3.016, 5.916, 'bamboo', 13, 7.171)
  w.lotus(2159.77, 570.61, 6.33, 3.758, 56)
  w.bridge(2122, 617.15, 2074, 613, 3.47, 2.24, 3, true)
  w.bridge(2176, 627.45, 2227, 661, 3.94, 1.42, 3, true)
}
