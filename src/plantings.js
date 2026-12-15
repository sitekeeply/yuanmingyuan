import { sin, cos, PI, TAU, round, random } from './math.js'
import { ground as Y } from './world.js'
import { grove, urns } from './gardens.js'
import { flowerBed } from './peonies.js'
import { scholarStone } from './fishpond.js'
import * as S from './surfaces.js'

export function jardiniere(w, x, z, kind, y = Y, scale=1) {
  const seed = round(x * 59 + z * 123),
    rng = random(seed)
  const saucer = kind === 'pine'
  w.block(x, z, 1.51*scale, 1.51*scale, y, 1.089*Math.max(.8,scale))
  w.draw(x, y, z, 0, (g) => {
    if (g.far) return
    g.lathe(
      0,
      0,
      [
        [0, 0.795],
        [0.188, 0.795],
        [0.205, 0.693],
        [0.29, 0.701],
        [0.335, 0.613],
        [0.474, 0.559],
        [0.552, 0.704],
        [0.594, 0.804],
        [0.674, 0.801],
        [0.674, 0.382],
      ].map(([h,r])=>[h*scale,r*scale]),
      0xb7ad98,
      S.Stone,
      8,
    )
    const foot = 0.68
    const bowl = saucer
      ? [
          [0, 0.384],
          [0.083, 0.438],
          [0.115, 0.654],
          [0.338, 0.807],
          [0.367, 0.877],
          [0.439, 0.861],
          [0.446, 0.712],
          [0.337, 0.664],
        ]
      : [
          [0, 0.365],
          [0.073, 0.388],
          [0.127, 0.353],
          [0.453, 0.613],
          [0.622, 0.689],
          [0.637, 0.753],
          [0.728, 0.768],
          [0.73, 0.663],
          [0.588, 0.591],
        ]
    g.lathe(
      0,
      0,
      bowl.map(([h, r]) => [(foot + h)*scale, r*scale]),
      saucer ? 0x587975 : 0xfffbed,
      saucer ? S.Coating : S.Porcelain,
      20,
    )
    g.post(
      0,
      scale*(foot + (saucer ? 0.323 : 0.547)),
      0,
      scale*(saucer ? 0.73 : 0.655),
      0.049*scale,
      0x53402b,
      S.Rock,
      18,
      (saucer?.703:.65)*scale,
      1,
      true,
    )
    if (!g.near) return
    for (let i = 0; i < 11; i++) {
      let a = i * 2.4
      g.orb(
        0.529 * cos(a)*scale,
        scale*(saucer ? 1.04 : 1.251),
        0.529 * sin(a)*scale,
        .096*scale,
        .056*scale,
        .071*scale,
        0x979078,
        S.Rock,
        6,
        4,
      )
    }
  })
  if (kind === 'flowers') {
    const tint = rng() > 0.47 ? 1 : 3,n=round(11*scale),list=w.peonies??w.palaceFlowers
    for (let j = 0; j < n; j++) {
      let r = Math.sqrt(j / n) * 0.496 * scale,
        a = j * TAU * 0.382
      list.push({
        x: x + r * cos(a),
        z: z + r * sin(a),
        h: y + 1.21*scale,
        k: rng() < 0.64 ? tint : 2,
        a,
        height: (0.863 + rng() * 0.5)*Math.sqrt(scale),
      })
    }
  } else w.tree(x, z, kind, scale*(saucer ? 2.388 : 1.66), y + scale*(saucer ? 1.17 : 1.344))
}

// Single, freestanding limestone peaks interspersed with low shrubs. Leave
// the gaps between them wide enough for a walking and a diagonal sightline.
export function cluster(w, x, z, h, companion = 'bamboo', a = 0.34) {
  let seed = round(x * 13 + z * 77)
  w.draw(x, Y, z, a, (g) => {
    if (!g.far) scholarStone(g, 0, 0.047, 0, h, seed)
    else g.orb(0, h * 0.388, 0, h * 0.313, h * 0.467, h * 0.183, 0x9b9680, S.Rock, 6, 5)
  })
  w.block(x, z, h * 0.56, h * 0.44, Y, h, a)
  if (companion === 'bamboo') grove(w, x + h * 0.487, z - 1.187, 1.659, 1.286, 'bamboo', 6, 5.983)
  else if (companion) w.tree(x + h * 0.601, z - 1.587, companion, companion === 'pine' ? 8.134 : companion === 'shrub'?1.729:6.819)
  for (let i = 0; i < 3; i++) {
    let t = seed + i * 1.77,
      r = h * (0.361 + 0.073 * i)
    w.tree(x + r * cos(t), z + r * sin(t), 'shrub', 1.172 + i * 0.524)
  }
}
export function plantCourts(w) {
  // Potted trees along the edge of the paved office courts.
  for (let s of [-1, 1]) {
    w.tree(141 + s * 16, 548.3, 'pine', 9.288)
    w.tree(141 + s * 12.288, 551.278, 'shrub', 2.471)
    w.tree(275 + s * 15.348, 388.171, 'cypress', 10.755)
    jardiniere(w, 275 + s * 8.987, 378.056, 'shrub')
  }
  urns(w, 275, 382.419, 6.23, Y, 1.336)
  // The nine islands. A sheltered reading court, sloping peonies and
  // open corners in the bamboo groves along the line of the verandas.
  w.tree(684.45, 685.819, 'elm', 11.943)
  w.tree(708.939, 681.473, 'elm', 9.837)
  w.tree(709.316, 710.533, 'blossom', 6.047)
  cluster(w, 686.248, 679.321, 2.343, 'shrub')
  cluster(w, 705.16, 685.615, 3.288)
  w.inlet(714.735, 697.354, 7.53, 4.874, -0.151)
  w.lotus(714, 696.99, 6.717, 3.991, 34)
  jardiniere(w, 692.217, 677.731, 'flowers')
  jardiniere(w, 699.804, 677.731, 'flowers')
  w.tree(727.818, 805.714, 'willow', 9.84)
  w.tree(743.336, 808.34, 'maple', 10.843)
  w.path(2.788, [430, 950], [417.67, 956.49], [410.276, 964])
  cluster(w, 421.968, 950.642, 3.313, 'blossom', -0.41)
  w.inlet(441.65, 956.66, 6.438, 6.128, 0.211)
  w.lotus(442.016, 956.935, 4.672, 4.381, 37)
  w.tree(448.461, 957.652, 'willow', 10.53)
  w.tree(443.027, 949.783, 'pine', 9.857)
  w.tree(446.517, 951.472, 'shrub', 2.002)
  flowerBed(w, 424.028, 963.128, 3.412, 2.114, 0.322, 31, 1.197)
  w.inlet(439.358, 1074.381, 8.487, 10.332, 0.72)
  w.inlet(447.173, 1080.241, 7.75, 4.783, 0.314)
  w.lotus(438.15, 1074.94, 6, 6.252, 47)
  w.tree(449.235, 1070.014, 'willow', 10.393)
  cluster(w, 410.262, 1070.629, 4.117, 'pine', 1.141)
  cluster(w, 438.343, 1094.552, 2.548)
  for (let s of [-1, 1]) w.tree(423 + 12.974 * s, 1104.109, 'elm', 9.418)
  // Rural precincts and northern libraries.
  cluster(w, 298.575, 175.731, 2.492, 'bamboo', -0.47)
  w.tree(315.618, 179.84, 'maple', 8.343)
  w.tree(317.13, 180.119, 'shrub', 2.234)
  w.path(2.377, [535, 480], [535, 496], [540, 501])
  w.inlet(526.813, 489.064, 5.677, 3.859, 0.41)
  w.lotus(526.207, 489.74, 4.115, 3.365, 22)
  w.tree(520.01, 490.172, 'willow', 8.816)
  cluster(w, 541.272, 493.157, 2.786, null, -0.506)
  w.tree(819.436, 109.657, 'willow', 9.311)
  w.tree(800.546, 103.293, 'pine', 9.265)
  w.tree(817.627, 106.512, 'shrub', 1.962)
  w.lotus(803.645, 120.372, 6.426, 3.164, 31)
  w.path(3.111, [811, 103], [811.518, 110.17], [816, 116])
  cluster(w, 850.783, 211.556, 4.364, 'pine', 0.643)
  w.tree(826.727, 212.815, 'maple', 8.88)
  flowerBed(w, 831.492, 212.765, 4.126, 2.631, 0.287, 47, 2.231)
  w.tree(1085.581, 128.19, 'pine', 9.211)
  w.inlet(1107.182, 136.47, 5.923, 3.977, 0.812)
  w.lotus(1107.263, 136.35, 4.233, 2.961, 29)
  cluster(w, 1104.47, 131.013, 2.943, 'bamboo', -0.312)
  cluster(w, 1087.632, 139.21, 1.818, 'blossom')
  // Fuhai shores, with winding paths and secluded rocky landings.
  cluster(w, 1029.147, 688.346, 3.467, 'bamboo', 1.118)
  w.tree(1029.163, 712.29, 'willow', 8.843)
  w.tree(1028.691, 706.371, 'shrub', 2.486)
  w.tree(1015.331, 695.133, 'maple', 10.332)
  w.lotus(1038.523, 695.149, 3.646, 7.24, 47)
  w.tree(1497.914, 396.361, 'willow', 9.07)
  cluster(w, 1497.896, 420.033, 3.337, 'bamboo', 1.926)
  w.tree(1510.419, 395.159, 'maple', 10.298)
  w.lotus(1487.72, 407.961, 5.971, 8.143, 56)
  w.tree(1453, 773.2, 'pine', 11.34)
  w.tree(1448.92, 766.061, 'shrub', 1.88)
  for (let s of [-1, 1]) {
    jardiniere(w, 987 + s * 5.846, 312.182, 'flowers', Y + 0.609)
    jardiniere(w, 1436 + s * 7.16, 774.71, 'pine')
  }
  // Changchun. The two water courts have different circulation patterns.
  w.inlet(1750.738, 719.915, 8.087, 7.188, 0.14)
  w.inlet(1756.47, 711.612, 6.473, 4.381, -0.786)
  w.bridge(1740.124, 717.937, 1764.695, 715.356, 2.388, 1.057)
  w.platform(1740.034, 717.963, 1.45, 2.866, Y, 0)
  w.platform(1765.015, 715.313, 2.47, 2.973, Y, 0)
  w.path(2.712, [1737, 719], [1741.897, 717.751], [1761.13, 715.731], [1768, 719.166])
  w.pavilion(1761.788, 724.94, { r: 3.206, n: 6, h: 3.619, lanterns: true })
  w.lotus(1750.548, 722.522, 5.857, 3.939, 44)
  w.tree(1747.192, 711.9, 'willow', 8.594)
  w.tree(1757.167, 728.964, 'shrub', 2.621)
  cluster(w, 1726.131, 715.024, 4.136, 'maple', -0.493)
  grove(w, 1721.157, 712.996, 2.337, 3.774, 'bamboo', 11, 6.44)
  for (let s of [-1, 1]) {
    jardiniere(w, 2149 + s * 7.917, 608.406, 'pine', Y + 0.16)
    jardiniere(w, 2149 + s * 4.702, 610.811, 'flowers', Y + 0.16)
  }
  cluster(w, 2274.836, 543.614, 3.387, 'blossom', 1.78)
  w.inlet(2251.431, 550.821, 6.729, 7.381, 0.24)
  w.lotus(2251.843, 551.144, 5.516, 5.139, 34)
  w.tree(2251.258, 542.13, 'willow', 8.876)
  grove(w, 2279.96, 539.29, 3.51, 3.157, 'bamboo', 11, 6.611)
  // Formal courts are deliberately more symmetrical than the northern gardens.
  for (let s of [-1, 1]) {
    w.tree(1835 + 13.954 * s, 293.574, 'cypress', 12.122)
    w.tree(1164 + 21.184 * s, 1542.373, 'pine', 12.783)
    w.tree(1164 + 16.119 * s, 1514.378, 'cypress', 12.344)
    w.tree(1164 + 13.841 * s, 1562.543, 'cypress', 12.274)
    w.tree(1164 + 20.726 * s, 1595.716, 'pine', 9.965)
    w.tree(1824 + 19.988 * s, 1338.383, 'pine', 10.763)
    w.tree(1824 + 16.524 * s, 1350.581, 'cypress', 9.918)
    jardiniere(w, 1824 + s * 8.86, 1338.96, 'flowers')
    jardiniere(w, 1824 + s * 12.45, 1338.96, 'pine')
  }
  urns(w, 1835, 288.217, 7.247, Y, 1.12)
  urns(w, 1164, 1551.237, 6.211, Y, 1.314)
  urns(w, 1164, 1511.567, 8.75, Y, 1.384)
  urns(w, 1824, 1344.557, 9.941, Y, 1.288)
  w.inlet(1683.5, 1120.683, 6.846, 4.861, 0.238)
  w.lotus(1683.49, 1120.64, 5.271, 3.79, 26)
  w.tree(1685.83, 1114.758, 'maple', 9.119)
  w.tree(1676.256, 1122.831, 'shrub', 2.671)
  w.tree(1707.659, 1111.94, 'maple', 8.515)
  cluster(w, 1704.826, 1117.518, 2.787, null, -0.32)
  w.path(3.74, [1696, 1108], [1696, 1125], [1697, 1131])
  w.tree(1192.557, 1212.677, 'elm', 11.238)
  flowerBed(w, 1197.311, 1215.741, 3.371, 2.513, 0.34, 47, 2.557)
  flowerBed(w, 1214.177, 1217.55, 4.145, 2.787, 0.324, 54, 1.751)
  cluster(w, 1216.737, 1211.485, 3.546, 'blossom', -0.332)
  w.tree(1830, 1090.159, 'shrub', 2.286)
  jardiniere(w, 1831.673, 1084.091, 'pine')
  jardiniere(w, 1842.327, 1084.091, 'pine')
}

// Stone tree pits on paved terraces. The flush reveals between the arc
// blocks follow their radial joints all the way down to the paving.
function treePit(g,r,seed,h){
  const N=g.near?48:12
  const R=r+.041
  const c=0xb7b0a0
  g.lathe(0,0,[[-.024,r-.053],[.078,r-.042],[.104,r-.062],[h-.091,r-.044],[h-.081,r-.06]],
    0x9a9486,S.Spout,N,.869)
  g.patch(N,6,(u,v)=>{
    const a=TAU*u,d=(r-.123)*(.001+.999*v)
    return [sin(a)*d,h-.069+.009*cos(7*a)*v*(1-v)+.007*cos(12.6*v)*v,d*cos(a)]
  },0x9e835d,S.Soil,4,1,(u,v)=>.537+.392*sin(PI*v*.969),true)
  if(!g.near){
    g.lathe(0,0,[[h-.09,r],[h,R],[h,r-.174],[h-.124,r-.174]],c,S.Spout,N)
    return
  }
  for(let i=0;i<12;i++){
    const v=i*TAU/12,angle=TAU/12
    const color=i%2?c:0xbeb8a9
    const outline=[[h-.131,r-.164],[h-.117,r+.016],[h-.098,r+.041],[h-.021,R],
        [h-.009,r+.034],[h,r+.024],[h,r-.154],[h-.019,r-.17],[h-.099,r-.17]]
    const point=(j,t)=>{
      const a=v+.002+angle*t-.004*t,[y,r]=outline[j]
      return [r*sin(a),y,r*cos(a)]
    }
    for(let j=1;j<outline.length;j++){
      for(let k=0;k<5;k++){
        const a=k/5,b=a+.2
        g.face(point(j-1,a),point(j-1,b),point(j,b),point(j,a),color,S.Spout,.135,.125)
      }
      if(j>1)for(let t of [0,1])g.face(point(0,t),point(j,t),point(j-1,t),null,0x878479,S.Spout,.068,.103)
    }
  }
  const gen=random(seed)
  for(let i=0;i<37;i++){
    const a=gen()*TAU,l=(r-.244)*(.661+.339*gen()),b=.027+.055*gen()
    g.orb(l*cos(a),h-.078,l*sin(a),1.061*b,.627*b,.791*b,[0x9a8f7a,0x635647,0x544c3b,0x858171][i%4],S.Rock,8,5)
  }
}
export function terraceTree(w,x,z,kind,h,y=Y,r=h>10?1.431:1.167){
  const top=.329
  w.localParts(x,z,0,y-.022,.485)(0,0,2*r,2*r,0,true)
  w.draw(x,y,z,0,g=>treePit(g,r,round(x*605+z*31),top))
  w.tree(x,z,kind,h,y+top-.086,r-.165)
}
export function terraceStone(w,x,z,size,seed,y=Y,a=.087){
   const radius=.423*size,top=.374
   w.localParts(x,z,0,y-.049,size+.35)(0,0,2*radius,2*radius,0,true)
   w.draw(x,y,z,0,g=>{
      treePit(g,radius,seed,top)
      scholarStone(g,0,top-.1,0,size,seed,a)
   })
}
