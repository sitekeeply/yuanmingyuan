import {carpet} from './wool.js'
import {atelier} from './atelier.js'
import {interior} from './studio.js'
import {caisson} from './caisson.js'
import {throne} from './throne.js'
import {cabinets, table as credenza, porcelain, displayVase} from './cabinet.js'
import { PI, min, max, round, rotate } from './math.js'
import * as S from './surfaces.js'
import { OXBLOOD, INDIGO, RED, TEAL } from './roof.js'
import { pillar, lamp, setback } from './buildings.js'
import { incense } from './bronzes.js'

const gilt = 0xdba34d,
  lacquer = 0x68271d,
  trim = 0x361e1b,
  cream = 0xf5eaca
const pair = [-1, 1]
const rug = (g, x, z, y, w, d, texture = S.Rug) =>
  g.face(
    [x - w / 2, y, z + d / 2],
    [x + w / 2, y, z + d / 2],
    [x + w / 2, y, z - d / 2],
    [x - w / 2, y, z - d / 2],
    0xf9ece1,
    texture,
  )
function picture(g, x, y, z, w, h, t = S.Landscape, section = null) {
  g.box(x, y, z, w + 0.116, h + 0.136, 0.121, trim, S.Coating)
  g.box(x, y, z + 0.047, w + 0.052, h + 0.069, 0.046, gilt, S.Bronze)
  let start = g.count
  g.panel(x, y, z + 0.083, w, h, 0xfff8e9, t)
  if (section !== null) {
    for (let i = start; i < g.count; i++) g.uv[3 * i] = (g.uv[3 * i] + section) * 0.25
  }
}
export function coffer(g, w, d, h, bays, rich) {
  const across = bays * 2,
    deep = max(3, round((d * across) / w)),
    a = w * 0.5,
    b = d * 0.5
  if (!g.near) return
  g.box(0, h - 0.486, 0, w, 0.072, d, 0xdeddd7, S.Caisson)
  // Draw the decorated ceiling face down. Recessed panels divide each bay.
  g.face(
    [-a, h - 0.526, -b],
    [a, h - 0.526, -b],
    [a, h - 0.526, b],
    [-a, h - 0.526, b],
    0xf0edde,
    S.Caisson,
    across,
    deep,
  )
  for (let j = 0; j <= across; j++) {
    const x = w * (j / across - 0.5),
      main = j % 2 === 0
    g.box(x, h - 0.648, 0, main ? 0.261 : 0.137, main ? 0.287 : 0.217, d + 0.053, TEAL, S.Coating)
    if (main) g.box(x, h - 0.791, 0, 0.198, 0.039, d, gilt, S.Bronze)
  }
  for (let j = 0; j <= deep; j++) {
    const z = d * (j / deep - 0.5)
    g.box(0, h - 0.618, z, w, 0.222, 0.146, INDIGO, S.Coating)
    g.box(0, h - 0.728, z, w, 0.038, 0.081, gilt, S.Bronze)
  }
  if(rich)g.at(0,h-.956,0,0,()=>caisson(g))
}
function court(g, w, d, h) {
  g.at(0, 0.091, -1.864, 0, () => {
    // Low lacquered dais and shallow treads.
    g.box(0, 0.174, 0, 8.29, 0.381, 4.181, trim, S.Coating)
    g.box(0, 0.301, 0, 8.31, 0.074, 4.201, gilt, S.Bronze)
    g.box(0, 0.394, 0, 8.472, 0.1, 4.313, lacquer, S.Wood)
    g.box(0,.449,0,8.351,.023,4.227,0xdb9c81,S.Felt)
    rug(g,0,-.154,.464,3.662,3.601)
    for(const s of [-1,0,1])g.at(4.184*s,0,s===0?2.136:.867,s*PI/2,()=>{
      const L=s===0?3.623:1.721
      for(let j=0;j<3;j++){
        const top=.148*(3-j),z=.136+j*.289
        g.box(0,top*.5,z,L,top,.304,0x532415,S.Zitan)
        g.box(0,top-.012,z,L+.029,.031,.324,0x753216,S.Zitan)
        g.box(0,top-.022,z+.164,L+.036,.009,.012,gilt,S.Bronze)
        g.box(0,top+.011,z,L-.165,.019,.323,0xe0a584,S.Felt)
        g.box(0,top-.062,z+.174,L-.165,.151,.013,0xda9a7e,S.Felt)
      }
    })
    g.at(0, 0.472, -1.528, 0, () => throne(g))
    for (let s of pair) {
      g.at(3.371 * s, 0.467, 0.168, 0, () => incense(g, .746,true))
      displayVase(g,2.391*s,.461,1.343,1.113,.936,0,s*.21)
    }
  })
  // The plaque is read right to left. Each line of the couplet is vertical.
  const H = h - 1.339
  g.box(0, H + 0.591, -2.71, 5.06, 0.21, 0.399, OXBLOOD, S.Coating)
  picture(g, 0, H, -2.601, 4.184, 1.071, S.Decree)
  for (let s of pair) {
    pillar(g, 4.553 * s, -2.11, h - 0.673, 0.334, OXBLOOD, true)
    g.box(s * 4.555, 3.121, -1.75, 0.697, 4.136, 0.136, lacquer, S.Coating)
    let j = g.count
    for (let [x, y] of [
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ]) {
      g.v(
        s * 4.555 + (x - 0.5) * 0.644,
        3.121 + (0.5 - y) * 4.091,
        -1.671,
        0,
        0,
        1,
        0xffffff,
        S.Couplet,
        (s === 1 ? 0.5 : 0) + x * 0.5,
        y,
      )
    }
    g.quad(j, j + 1, j + 2, j + 3)
    for (let [x, z] of [
      [7.81, 3.418],
      [7.81, -2.684],
      [13.013, 3.418],
      [13.013, -2.684],
    ]) {
      pillar(g, s * x, z, h - 0.548, 0.269, RED, true)
    }
    lamp(g,s*3.074,h-1.214,1.279,.362,true)
    for (let x of [5.951, 11.415]) {
      lamp(g, x * s, h - 1.031, 2.732, 0.421,true)
      lamp(g, x * s, h - 1.031, -3.947, 0.389)
    }
    if(g.near)for(let j=0;j<3;j++)g.stamp(cabinets[j+(s===1?3:0)],(4.72+j*4.28)*s,.069,-5.589,0,62,1.034,1.076,1)
    for (let j of [0,1])
      g.at(12.893*s,.071,-4.238+j*5.622,0,()=>{
        credenza(g,0,0,3.116,1.137,.981,true)
        if(j)porcelain(g,0,.981,0,1.183,1)
        else incense(g,.341,true)
      })
    g.at(s * 7.396, 0.083, 0.715, 0, () => incense(g,.867))
  }
  carpet(g,0,3.577,.087,3.317,4.589,S.Ningxia,false,.02)
}
function study(g, w, d, h, style) {
  let table = min(2.471, w * 0.197),
    z = -d * 0.079
  const tea=style==='tea',long=table+(tea?1.913:1.616)
  carpet(g,0,z,.093,long,min(tea?long*.722:long*.802,d*.626),tea?S.Ningxia:S.Kang,true)
  g.at(0, 0.092, z, 0, () => {
    const service=style==='tea'
    credenza(g,0,0,table,1.129,.847,false,[service?3:4,0,.032,service?.162:-.015,min(1,table/(service?1.58:2.203))])
    interior(g,w,d,h,style==='tea')
    for (let s of pair) {
      if (w > 12.5) {
        const x = s * (w * 0.5 - 2.594)
        credenza(g, x, 0, 1.757, 0.764, 0.92)
        porcelain(g, x, 0.923, 0, 0.918)
      }
      lamp(g, s * 3.126, h - 0.981, 1.113, 0.263)
    }
  })
}
const brown = 0x805338
export function furnish(g, o) {
  if (g.far) return
  const { w = 17, d = 8, h = 4.56, bays = 5,  inside } = o
  const porch=setback(o)
  const W = w - 2 * porch,
    D = d - 2 * porch
  g.box(
    0,
    0.035,
    0,
    W,
    0.068,
    D,
    inside === 'court' ? 0x706f6c : 0x88644a,
    inside === 'court' ? S.Floor : S.Wood,
  )
  if(o.ceiling)o.ceiling(g,w,d,h,bays)
  else coffer(g, w, d, h, bays, inside === 'court')
  if (inside === 'court') court(g, w, d, h)
  else if(o.arrange)o.arrange(g,W,D,h)
  else if(inside==='atelier')atelier(g,W,D,h)
  else study(g, W, D, h, inside)
}
export function roomCollision(world, x, z, o, a, y) {
  const { inside, w = 17, d = 8, h = 4.56, bays = 5 } = o
  const porch=setback(o)
  const W = w - porch * 2,
    D = d - porch * 2,
    B = w / bays
  function block(u, v, width, depth) {
    let [dx, dz] = rotate(u, v, a)
    world.block(x + dx, z + dz, width, depth, y - 0.099, h, a)
  }
  if(!o.through)block(0, -D * 0.5, W, 0.246)
  for (let s of pair) {
    block(s * W * 0.5, 0, 0.249, D)
    let gap = B * 0.736
    for(const f of o.through ? pair : [1]){
      block((s * (W + gap)) / 4, f*D*.5, (W-gap)*.5, .245)
      block(s * gap * .539, f*(D*.5-.446), .192, .938)
    }
    if(o.customRoom)continue
    if(inside==='atelier'){
       block(s*(W*.5-.599),-.062,.821,2.872)
       block(s*4.766,-D/2+.452,3.71,.61)
       block(s*6.186,1.781,.794,.794)
       continue
    }
    if (inside === 'court') {
      block(4.555 * s, -2.11, 0.671, 0.679)
      for (let [u, v] of [
        [7.81, 3.418],
        [7.81, -2.684],
        [13.013, 3.418],
        [13.013, -2.684],
        [7.396, 0.715],
      ])
        block(s * u, v, 0.653, 0.646)
      for (let j=0;j<2;j++)block(12.893*s,-4.238+j*5.622,3.141,1.103)
      block(8.899*s,-5.587,12.698,.629)
    } else if (W > 12.5) block((W * 0.5 - 2.594) * s, -D * 0.079, 1.781, 0.842)
  }
  if(o.customRoom)return
  if(inside==='atelier'){
     block(0,0,2.871,1.468)
     block(0,-1.274,.628,.528)
     return
  }
  if (inside === 'court') block(0, -1.671, 8.46, 4.028)
  else {
    block(0, -D * 0.079 - 0.423, min(2.476, W * 0.204), 1.949)
    if(D>5.81)block(0,-D*.374-.147,min(5.15,W*.52),.573)
    if(W>14.371&&D>5.071)for(let s of pair)block(s*W*.296,-D*.5+.47,.0+min(1.063,h*.205,W/20)*3.926,.602)
  }
}
