import {render,stretcher} from './lime.js'
import {vaults} from './vaults.js'
import {ashlar} from './quay.js'
import {coping} from './copings.js'
import {timberBridge} from './trestles.js'
import {railing,tread} from './stonework.js'
import { PI, abs, cos, sin, hypot, atan2, min, max, mix, round, tint } from './math.js'
import { Fieldstone, Floor, Blocks, Stone, Wood, Relief, Tile, Stucco, Brick, Coating } from './surfaces.js'
import { GREY, RED, GOLD } from './roof.js'
export const MARBLE = 0xede6d5,
  SILL = 0xd2cabe,
  BASE = 0xaca698,
  ROAD = 0xb2ab98

// White stone retaining walls with a weathered socle darkened at the water line.
export function terrace(g, w, d, top, bottom = -0.62, col = SILL, floor = Floor) {
  const h = top - bottom
  const rubble=col===Fieldstone
  if(rubble){
    col=0xbcb5a3
    g.box(0,(top+bottom-.164)/2,0,w,h-.164,d,0xbda887,Fieldstone,.921)
  }else ashlar(g,(top+bottom)/2,w,h,d,col,.916)
  if (!g.far) {
    ashlar(g,top-.155,w+.25,.24,d+.25,col,1,true)
    if (h > 1) {
      g.box(0, top - 0.31, 0, w + 0.12, 0.11, d + 0.12, tint(col, 0.79), Stone)
      ashlar(g,bottom+h*.09,w+.18,h*.18,d+.18,tint(col,.814),.886,true)
    }
    if(h>2&&!rubble){
      ashlar(g,top-.67,w+.045,.49,d+.045,tint(col,.97),.939,true)
      if(g.near){
        // Fillets above and below the recessed course below the drip.
        for(const [y,H,lift,tone]of [[.292,.064,.228,.861],[.428,.048,.133,.902],
          [.471,.039,.086,1],[.889,.081,.155,.969],[.951,.053,.092,.883]]){
          g.box(0,top-y,0,w+lift,H,d+lift,tint(col,tone),Stone)
        }
      }
    }
  }
  g.face(
    [-w / 2, top + 0.018, d / 2],
    [w / 2, top + 0.018, d / 2],
    [w / 2, top + 0.018, -d / 2],
    [-w / 2, top + 0.018, -d / 2],
    tint(col, 0.954),
    floor,
    w / 4.5,
    d / 4.5,
  )
}

// A line of balusters in local X, optionally on a slope.
export function rail(g, x1, z1, x2, z2, y, y2 = y, stone = true, spacing = 2.04, scale = 1) {
  const L = hypot(x2 - x1, z2 - z1)
  if (L < 0.14 || g.far) return
  const N = max(1, round(L / spacing)), col=RED,mat=Wood
  g.at(x1, y, z1, atan2(z1 - z2, x2 - x1), () => {
    const Y=y2-y,S=scale,r=.078*S
    if(stone)return railing(g,L,N,Y,S)
    const bar = (h, H, D, C, T) => {
      const a = h * S,
        b = a + Y,
        c = H * S,
        e = D * S * 0.5
      for (let k of [-1, 1])
        g.face([0, a, e * k], [L, b, e * k], [L, b + c, e * k], [0, a + c, e * k], C, T, N, 1, 1, [0, 0, k])
      g.face([0, a + c, e], [L, b + c, e], [L, b + c, -e], [0, a + c, -e], C, T, L / 2, 0.11)
    }
    bar(.16,.083,.118,col,mat)
    bar(.69,.109,.132,col,mat)
    for (let i = 0; i <= N; i++) {
      const x = (i * L) / N,
        H = (i * Y) / N
      g.box(x, H + 0.451 * S, 0, r * 1.7, 0.92 * S, r * 1.7, col, mat)
      if (g.near) {
        g.box(x, H + 0.925 * S, 0, r * 1.68, 0.061 * S, r * 1.68, GOLD)
        if (i < N) {
          let n = 6
          for (let k = 1; k < n; k++) {
            g.box(
              ((i + k / n) * L) / N,
              H + (k * Y) / (N * n) + 0.446 * S,
              0,
              0.061 * S,
              0.53 * S,
              0.062 * S,
              col,
              mat,
            )
          }
        }
      }
    }
  })
}
export function perimeter(g, w, d, y, openF = 0, openB = 0, sides = 0, marble = true) {
  for (let k = 0; k < 4; k++)
    g.at(0, y, 0, (k * PI) / 2, () => {
      let a = (k % 2 ? d : w) * 0.5,
        b = (k % 2 ? w : d) * 0.5,
        o = (k === 0 ? openF : k === 2 ? openB : sides) * 0.5
      if (o > 0) {
        if (o < a) for (let s of [-1, 1]) rail(g, s * a, b, s * o, b, 0, 0, marble)
      } else rail(g, -a, b, a, b, 0, 0, marble)
    })
}

// The top tread starts at local z=0. Lower treads extend toward +Z.
export function stairs(g, w, top, bottom, length = 0, rails = false, steps = 0, col = SILL, open = false) {
  let h = top - bottom
  if (h <= 0) return
  const l = length || h * 2.25,
    N = g.far ? 1 : g.near ? steps || max(2, round(h / 0.158)) : max(2, round(h / 0.28))
  if (!g.far)
    for (let i = 0; i < N; i++) {
      const f = (l * i) / N,
        b = (l * (i + 1)) / N,
        y = top - (h * i) / N
      if(g.near){
        tread(g,w,f,b,y,h/N,i,col)
        continue
      }
      g.face([-w / 2, y, b], [w / 2, y, b], [w / 2, y, f], [-w / 2, y, f], col, Stone, w / 2.8, 0.19)
      g.face(
        [-w / 2, y - h / N, b],
        [w / 2, y - h / N, b],
        [w / 2, y, b],
        [-w / 2, y, b],
        tint(col, 0.88),
        Stone,
        w / 2.8,
        0.084,
      )
    }
  else g.face([-w / 2, bottom, l], [w / 2, bottom, l], [w / 2, top, 0], [-w / 2, top, 0], col)
  for (let s of [-1, 1]) {
    const x = (s * w) / 2
    if(!open){
    g.face([x, bottom, 0], [x, bottom, l], [x, top, 0], null, col, Blocks, l / 4, h / 4, 1, [s, 0, 0])
    // A right triangle has its upper point at the origin of the run.
    // Project in metres along the axis of the flight, even on the short side.
    const corner=3*g.count-9, courses=max(1,round(h/.451))
    for(let k=0;k<3;k++){
      g.uv[corner+k*3]=k===1?l/1.291:0
      g.uv[corner+k*3+1]=-2-(k===2?0:courses)
    }
    }
    if (g.far) continue
    for (let k of [-1, 1]) {
      let a = x + k * 0.157
      g.face(
        [a, top - 0.182, 0],
        [a, bottom - 0.18, l],
        [a, bottom + 0.163, l],
        [a, top + 0.163, 0],
        col,
        Stone,
        l / 2.8,
        0.12,
        1,
        [k, 0, 0],
      )
    }
    g.face(
      [x - 0.157, bottom + 0.163, l],
      [x + 0.157, bottom + 0.163, l],
      [x + 0.157, top + 0.163, 0],
      [x - 0.157, top + 0.163, 0],
      MARBLE,
      Stone,
      0.1,
      l / 3,
    )
    g.face([x-.157,bottom-.052,l],[x+.157,bottom-.052,l],
      [x+.157,bottom+.163,l],[x-.157,bottom+.163,l],SILL,Stone,.15,.084)
    if (rails) rail(g, x, 0, x, l, top + 0.15, bottom + 0.15, true, 1.54)
  }
}
export function bridgeHeight(t, y, rise, design='') {
  return y + rise * (design==='lotus'?sin(t*PI)**2:1 - 4*(t - .5)**2)
}

// Bridges run from -Z to +Z. The walking surface and mesh share this profile.
export function bridge(g,L,W,y,rise,n=1,wood=false,rails=true,design='') {
  if(wood)return timberBridge(g,L,W,y,rise,n,rails)
  const top=z=>bridgeHeight(.5+z/L,y,rise,design)
  vaults(g,L,W,top,n,design,rails,rail)
}
export function wall(g, l, h = 3.2, red = false, cap = GREY, wide = 0.57) {
  render(g,0,h*.5-.23,0,l,h+.46,wide,red?0xa83c2d:0xe1d9c3,.541,h)
  stretcher(g,0,.22,0,l,.64,wide+.1,0x7a7770,7)
  if(g.near&&l>.01)g.box(0,.531,0,l,.059,wide+.137,0x88827b,Stone,.887)
  coping(g,l,h,wide,cap)
}

export {moonGate} from './moonGate.js'
