import {stoneCourse,relief} from './reliefs.js'
import {castOrnament} from './carving.js'
import * as S from './surfaces.js'
import { Stone, Bronze } from './surfaces.js'
import { cos, sin, PI, TAU, tint } from './math.js'
import { pair, ivory, milk, ochre } from './baroque.js'

// Scallop-shell niche. Each rib projects out from the concave back.
export function shell(g, x, y, z, r, col = milk) {
  const fan = (u, v) => {
    let a = (u - 0.5) * PI * 1.19,
      b = 0.958 + 0.034 * cos(22 * PI * u)
    return [
      x + sin(a) * r * v * b,
      y + r * v * b * cos(a),
      z + r * (0.083 * cos(u * TAU * 11) * v - 0.39 * sin(v * PI)),
    ]
  }
  g.patch(g.near ? 66 : 22, 5, fan, col, Stone, r, r, 1, true)
  if (!g.far)
    for (let j = 0; j <= 11; j++) {
      let a = []
      for (let k = 0; k <= 6; k++) a.push(fan(j / 11, k / 6))
      g.pipe(a, r * 0.023, ivory, 5, Stone)
    }
  g.orb(x, y, z, 0.239 * r, 0.183 * r, 0.137 * r, ochre, Bronze, 11, 6)
}
const heads=Array.from({length:12},(_,i)=>castOrnament('animal'+i,S.Verdigris,9,38))
const robes=[0,1,2].map(i=>castOrnament('robe'+i,S.Marble,10,38))
const headScale=1.084
const shoulder=1.164
const lip=[.298,.311,.264,.243,.36,.306,.395,.286,.219,.317,.322,.326]
// Tangent to the opening of each muzzle, in the seated animal's local frame.
export function nozzle(id) {
  const open=[.083,.073,.118,.083,.081,.073,.073,.073,.073,.063,.081,.104]
  return [1.272+shoulder-open[id]*headScale,(lip[id]-.049)*headScale+.033]
}
export function zodiac(g,id) {
  const style=[0,1,2,1,0,2,1,0,2,0,1,2][id]
  stoneCourse(g,[[.002,.488,.571],[.024,.501,.575],[.051,.494,.571],[.065,.445,.551],
     [.076,.428,.549],[.091,.433,.549],[.097,.464,.562],[.108,.457,.557]],0xb4aa97,S.Stone)
  if(!g.near)return
  const colour=tint(0xbeae93,.97+.043*sin(id*9.36))
  g.stamp(robes[style],0,.1,0,0,158,(id%2===0?1:-1)*1.03,1.04,.964,colour)
  g.stamp(heads[id],0,shoulder,.033,0,158,headScale,headScale,headScale,
    tint(0x674431,.934+.077*cos(id*7.95)))
}
// The pursuing dogs have alternating gaits. Two larger animals with a
// tightly curled tail occupy the short ends of the pool.
const chase=['stag','brachet','lurcher','curled'].map((id,i)=>castOrnament(id,S.Verdigris,i?9:18,i?31:52))
export function hunt(g,figure=0,scale=1,flip=1) {
  if(!g.near)return
  const tint=figure===0?0x746346:figure===3?0x705334:0x665438
  g.stamp(chase[figure],0,0,0,0,186,scale*flip,scale,scale,tint)
}
