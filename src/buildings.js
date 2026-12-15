import {houseWall} from './cottages.js'
import {timberColumn} from './columns.js'
import {raise,bracketRow} from './brackets.js'
import {lamp,support} from './braces.js'
export {lamp}
import {shutters, gateLeaf, overhead} from './joinery.js'
import { PI, sin, cos, abs, max, min, clamp, round } from './math.js'
import * as S from './surfaces.js'
import { roof, pointedRoof, GREY, GOLD, RED, OXBLOOD, INDIGO, TEAL } from './roof.js'
import { rail, perimeter, SILL, BASE } from './masonry.js'

import {tablet as plaque} from './inscriptions.js'
export {plaque}
function bracket(g, x, y, z, k, rich) {
  // Interlocking blocks, transverse arms, projecting purlin and painted cap.
  g.at(x, y, z, 0, () => {
    g.box(0, 0, 0, 0.45 * k, 0.181 * k, 0.431 * k, TEAL, S.Wood)
    g.box(0, 0.16 * k, 0.071 * k, 0.91 * k, 0.171 * k, 0.269 * k, rich ? INDIGO : TEAL)
    g.box(0, 0.157 * k, 0.233 * k, 0.167 * k, 0.19 * k, 0.912 * k, rich ? 0x328779 : RED)
    if (!rich) return
    g.box(0, 0.283 * k, 0.572 * k, 0.712 * k, 0.137 * k, 0.189 * k, GOLD)
    for (let s of [-1, 1]) {
      g.box(s * 0.353 * k, 0.303 * k, 0.125 * k, 0.213 * k, 0.141 * k, 0.493 * k, TEAL)
      g.box(s * 0.257 * k, 0.395 * k, 0.546 * k, 0.17 * k, 0.147 * k, 0.232 * k, INDIGO)
      g.box(s * 0.213 * k, 0.332 * k, 0.13 * k, 0.08 * k, 0.08 * k, 0.11 * k, GOLD)
    }
    g.box(0, 0.483 * k, 0.383 * k, 1.16 * k, 0.115 * k, 0.51 * k, RED)
  })
}
export function pillar(g, x, z, h, r, col = RED, rich = false) {
  timberColumn(g,x,z,h,r,col,rich)
}

// Rendered and walkable gate leaves use the same pivot, length and opening angle.
function gateBay(i, n, bay, place) {
  const t = i + 0.5 - n / 2,
    X = t * bay
  if (abs(t) >= max(1, n - 2) * 0.5) {
    place(X, 0, bay, 0.5, 0, false)
    return
  }
  for (let s of [-1, 1]) {
    const W = bay * 0.443,
      a = s * 1.31,
      offset = -s * W * 0.5
    place(X + s * (bay / 2 - 0.16) + offset * cos(a), -offset * sin(a), W, 0.114, a, true)
  }
}

// Use the same setback at both sides of a corner, for the wall, the
// floor of the room and the walker's collision surface.
export function setback(o,W=o.w||17,D=o.d||8){
  const bays=o.bays||5,deep=o.deep||((o.d||8)>7?3:1)
  return min(o.porch??min(1.34,D*.18,W*.09),.469*W/bays,.469*D/deep)
}

// Posts must stay independent from the solid envelope. This leaves real
// space to walk around the veranda and pass through individual doorways.
export function hallFrame(o, part) {
  const { w = 17, d = 8, bays = 5, deep = d > 7 ? 3 : 1, h = 4.56 } = o
  const r = o.r || clamp(h * 0.038, 0.126, 0.292)
  for (const s of [-1, 1]) {
    if(!(o.joinRear&&s<0))for (let i = 0; i <= bays; i++) part(w * (i / bays - 0.5), (s * d) / 2, 2 * r, 2 * r, 0, true)
    for (let j = 1; j < deep; j++) part((s * w) / 2, d * (j / deep - 0.5), 2 * r, 2 * r, 0, true)
    if (o.gate || (o.open && o.endWall)) {
      const inset = min(o.porch ?? min(1.34, w * 0.18, d * 0.09), (d / deep) * 0.468)
      part(s * (w / 2 - inset - 0.045), 0, 0.14, d - inset * 2, 0)
    }
  }
  if (o.gate)
    for (let i = 0; i < bays; i++) {
      gateBay(i, bays, w / bays, (u, v, width, depth, angle) => part(u, v, width, depth, angle))
    }
}

function facade(g, w, d, n, h, o, front, back, storey, lift, over) {
  const {
    ornate = false,
    open = false,
    gate = false,
    wood = RED,
    paint = true,
    plain = false,
    lanterns = false,
    label,
    porch,
  } = o
  const x0 = w * 0.5,
    z = d / 2,
    bay = w / n,
    r = o.r || clamp(h * 0.038, 0.126, 0.292)
  // Opposite faces and returns share the same corner line. A very
  // shallow side bay must not independently push its wall outwards.
  const B=front||back?w:d,D=front||back?d:w
  const inset = gate||open?min(porch??min(1.34,d*.18,w*.09),bay*.468):
    setback(o,B,D),
    doorHeight = h - 0.888
  if(lift)bracketRow(g,w,z,n,h,lift,over,paint)
  const haveWalls = !open && !gate
  if (front || back) {
    if(!(o.joinRear&&back))for (let i = 0; i <= n; i++) pillar(g, -x0 + i * bay, z, h - 0.43, r, wood, ornate)
  } else for (let i = 1; i < n; i++) pillar(g, -x0 + i * bay, z, h - 0.43, r, wood, ornate)
  if (!g.far) {
    g.box(0, h - 0.575, z, w + 0.38, 0.44, 0.363, paint ? 0xfaf1dd : wood, paint ? (ornate||o.brackets? S.Beam: S.GardenBeam) : S.Wood, 0.93)
    g.box(0, h - 0.868, z, w + 0.35, 0.142, 0.296, paint?OXBLOOD:wood)
    g.box(0, h - 0.807, z, w + 0.35, 0.036, 0.364, paint ? GOLD : wood)
    if(!lift)g.box(0, h - 0.196, z + 0.39, w + 0.63, 0.216, 0.54, paint ? 0xfffce2 : wood, paint ? S.LotusBeam : S.Wood)
    if (g.near)
      for (let i = 0; i <= n; i++) {
        let x = -x0 + i * bay
        if(i&&paint) support(g,x,h-.912,z,-1,bay,r,ornate||o.brackets)
        if(i<n&&paint) support(g,x,h-.912,z,1,bay,r,ornate||o.brackets)
        if (!lift&&(i < n || front || back)) {
          if(paint)bracket(g, x, h - 0.425, z + 0.025, 0.91, ornate || o.brackets)
          else{
            g.box(x,h-.442,z+.117,.247,.244,.546,wood,S.Wood)
            g.box(x,h-.382,z+.26,.191,.129,.685,wood,S.Wood)
          }
        }
        if (!lift&&i < n && ornate) bracket(g, x + bay * 0.5, h - 0.418, z, 0.83, true)
      }
  } else g.box(0, h - 0.43, z, w + 0.38, 0.73, 0.44, INDIGO)
  for (let i = 0; i < n; i++) {
    let t = i + 0.5 - n / 2,
      X = t * bay
    const wallEnd = !front && !back && (gate || o.endWall)
    const isDoor = (front || back) && !plain && (abs(t) < 0.7 || (abs(t) < 1.6 && n >= 7))
    const wallW = bay - (i === 0 ? inset : 0) - (i === n - 1 ? inset : 0)
    const center = X + (i === 0 ? inset * 0.5 : 0) - (i === n - 1 ? inset * 0.5 : 0)
    if (haveWalls || wallEnd) {
      let wallDepth = z - inset,
        colour = o.wall || 0xe1d9c6
      if(plain||o.cottage||wallEnd||o.solidBack&&back) {
        const hidden=wallEnd||(!front&&!back)||(back&&(plain||o.solidBack))
        houseWall(g,center,wallDepth,wallW,h,front,front&&abs(t)<.647,plain,hidden,colour)
        continue
      }
      if (o.inside && (front || (back && o.through)) && storey === 0 && abs(t) < 0.48) {
        // Hinged pairs of lattice door leaves stand open in the central bay.
        g.box(0, doorHeight + 0.422, wallDepth, wallW, 0.88, 0.289, wood, S.Coating)
        g.box(0, doorHeight - 0.068, wallDepth, wallW, 0.189, 0.32, 0xfff7e7, S.Beam)
        g.box(0, 0.096, wallDepth, wallW, 0.192, 0.194, wood, S.Coating)
        for (let s of [-1, 1]) {
          const L = wallW * 0.477
          g.box(
            s * wallW * 0.5,
            doorHeight * 0.51,
            wallDepth,
            0.234,
            doorHeight * 1.035,
            0.319,
            wood,
            S.Coating,
          )
          g.at(s * (wallW * 0.5 - 0.131), 0, wallDepth, -s * 1.499, () => {
            g.box(-s * L * 0.5, doorHeight * 0.5, 0, L, doorHeight, 0.092, wood, S.Wood)
            for (let f of [-1, 1])
              g.at(-s * L * 0.5, doorHeight * 0.5, f * 0.06, f > 0 ? 0 : PI, () => {
                g.panel(0, 0, 0, L, doorHeight - 0.11, 0xfff4d8, S.Door, 0.5)
                shutters(g,0,-.5*doorHeight,0,L,doorHeight,true,ornate||o.brackets,2,ornate)
                g.box(0, 0, 0.043, 0.084, doorHeight, 0.078, OXBLOOD, S.Coating)

              })
          })
        }
        continue
      }
      const sill = isDoor ? 0.132 : 0.802
      const H = doorHeight - sill
      shutters(g,center,sill,wallDepth,wallW,H,isDoor,ornate||o.brackets||paint&&!o.plain,0,ornate)
      if(o.inside&&storey===0&&g.near){
        g.at(center,0,wallDepth-.032,PI,()=>shutters(g,0,sill,0,wallW,H,isDoor,ornate||paint&&!o.plain,0,ornate))
      }
      g.panel(
        center,
        sill + H * 0.5,
        wallDepth,
        wallW,
        H,
        0xfff9f4,
        isDoor ? S.Door : S.Window,
        wallW > 4.2 ? 1.5 : 1,
        1,
        0.89,
      )
      g.box(center, sill / 2, wallDepth - 0.02, wallW, sill, 0.149, wood, S.Wood)
      g.box(center, h - 0.445, wallDepth - 0.05, wallW, 0.93, 0.156, wood, S.Wood)
      if (!g.far) {
        g.box(center, sill - 0.007, wallDepth + 0.057, wallW + 0.03, 0.157, 0.181, wood, S.Coating)
        g.box(center - wallW * 0.5, h * 0.47, wallDepth, 0.176, h * 0.94, 0.189, wood, S.Coating)
        if (g.near && !isDoor) {
          g.panel(center, 0.42, wallDepth + 0.071, wallW * 0.91, 0.514, 0xa4412f, S.Relief, 2, 0.25)
          g.box(center, 0.126, wallDepth + 0.041, wallW, 0.191, 0.202, 0x81796f, S.Stone)
        }
        if (g.near) {
          g.box(center, h - 0.966, wallDepth + 0.018, wallW, 0.109, 0.14, wood)
        }
      }
    } else if (gate && front) {
      gateBay(i, n, bay, (x, z, W, D, angle, open) => {
        g.at(x, 0, z, angle, () => {
          g.box(0, doorHeight * 0.5, 0, W, doorHeight, D, wood, S.Wood)
          if (open)
            for (let f of [-1, 1])
              g.at(0, doorHeight * 0.5, f * 0.069, f === 1 ? 0 : PI, () => {
                gateLeaf(g,W,doorHeight,Math.sign(angle),f)
              })
        })
      })
    }
    if (!g.far && lanterns && (front || (back && storey > 0)) && abs(t) > 0.42 && (n <= 3 || abs(t) < 2.01)) {
      lamp(g, X, h - 0.94, z + 0.024, ornate ? 0.35 : 0.266,ornate&&w>=18&&front)
    }
  }
  if (front && label && storey === 0) {

    const width=min(4.14,bay*.914),rise=.692+width*.128
    const offset=.778
    plaque(g,label,0,h-rise,z+offset,width,ornate||o.inside==="court")
    if(g.near)for(const s of [-1,1]){
      const x=width*s*.406
      g.box(x,h-.664,z+.469,.091,.113,.593,OXBLOOD,S.Coating)
      g.rod([x,h-rise+.149*width,z+offset-.076],
        [x,h-.416,z+.646],.017,.017,0x673712,8,S.Bronze)
      g.box(x,h-rise+.163*width,z+offset,.114,.069,.121,0xa97b42,S.Bronze)
    }
  }
}

// A timber hall with an optional mezzanine, balconies and a secondary eave.
// The local origin is the finished floor, relative to its own terrace.
export function hall(g, o = {}) {
  const {
    w = 17,
    d = 8,
    bays = 5,
    deep = d > 7 ? 3 : 1,
    h = 4.56,
    levels = 1,
    style = 'xieshan',
    col = GREY,
    trim = col,
    over = min(d * 0.225, 1.806),
    double = false,
    ornate = false,
  } = o
  const storey = h + 0.87
  for (let i = 0; i < levels; i++)
    g.at(0, i * storey, 0, 0, () => {
      let W = w - (i ? min(i * 1.28, w * 0.19) : 0),
        D = d - (i ? min(i * 0.883, d * 0.148) : 0)
      const tall = i ? h * 0.928 : h,
        final = i === levels - 1,
        extraLift=raise(o,tall,final),roofY=tall+extraLift, projection=over+(!final||double?(double?.435:.165):0)
      if (i) {
        g.box(0, 0, 0, W + 0.86, 0.35, D + 0.86, OXBLOOD, S.Wood)
        if (!g.far) perimeter(g, W + 0.74, D + 0.74, 0.144, 0, 0, 0, false)
      }
      if(!o.lowerDeck)g.box(0, tall - 0.244, 0, W + 0.32, 0.402, D + 0.32, 0x432e25, S.Wood, 0.79)
      if(o.open||o.gate)overhead(g,W,D,tall,bays*2,ornate)
      if(extraLift&&g.far)g.box(0,tall+.33*extraLift,0,W+.838,extraLift+.337,D+.838,INDIGO)
      if (g.far && !o.open && !o.gate) {
        g.box(
          0,
          tall * 0.46,
          0,
          W,
          tall * 0.92,
          D,
          o.plain ? 0xc6bba3 : 0x9c4c36,
          o.plain ? S.Stucco : S.Window,
          0.8,
        )
      } else
        for (let k = 0; k < 4; k++)
          g.at(0, 0, 0, (k * PI) / 2, () =>
            facade(g, k % 2 ? D : W, k % 2 ? W : D, k % 2 ? deep : bays, tall, o, k === 0, k === 2, i,extraLift,projection),
          )
      if(o.lowerDeck){
        const depth=D+over*2
        roof(g,W+over*2,depth,roofY,{col,trim,projection:over,style:'wudian',rise:o.rise,ornate,stop:(over+.366)*2/depth})
        return
      }
      const e = W + 2 * over,
        b = D + 2 * over,
        H = o.rise || b * (style === 'zan' ? 0.409 : style === 'juan' ? 0.271 : 0.302)
      // Three linked rounded roofs (goulian da) with a deeper centre roll.
      // Each valley sits over the same continuous timber frame.
      if (final && o.rolls === 3) {
        const mid = b * 0.378,
          end = (b - mid) * 0.5
        for (let s of [-1, 0, 1]) {
          const depth = s ? end : mid
          g.at(0, 0, s * (mid + end) * 0.5, 0, () =>
            roof(g, e, depth + 0.102, tall, {
              style: 'juan',
              col,
              trim,
              ornate,
              lift: 0.367,
              rise: depth * 0.312,
            }),
          )
        }
      } else if (!final || double) {
        const lowerW = e + (double ? 0.87 : 0.33),
          lowerD = b + (double ? 0.87 : 0.33),
          extra = double ? 1.92 : 1.65
        roof(g, lowerW, lowerD, roofY, {
          projection,
          style: style === 'zan' ? 'zan' : 'wudian',
          col,
          trim,
          ornate,
          rise: extra * 1.81,
          stop: min(0.555, ((over + 1.17) * 2) / lowerD),
        })
        if (!final) return
        const lift = clamp(tall * 0.48, 1.87, 2.69)
        g.box(0, tall + lift * 0.51, 0, W - 0.38, lift, D - 0.38, RED, S.Wood)
        if (!g.far)
          for (let k = 0; k < 4; k++)
            g.at(0, tall, 0, (k * PI) / 2, () => {
              const len = k % 2 ? D : W,
                Z = (k % 2 ? W : D) / 2,
                nn = k % 2 ? deep : bays
              g.panel(0, lift * 0.55, Z - 0.172, len - 0.43, lift * 0.81, 0xffecd3, S.Window, nn, 0.76, 0.88)
              for (let a = 0; a <= nn; a++)
                g.box((len - 0.44) * (a / nn - 0.5), lift * 0.51-.052, Z - 0.061, 0.24, lift+.093, 0.235, RED,S.Coating)
              g.box(0, lift - 0.37, Z - 0.017, len, 0.435, 0.48, 0xffffff, S.Beam)
              if(extraLift){
                bracketRow(g,len,Z,nn,lift+.163,extraLift-.163,over-.3065,true,true)
              }else if (g.near)
                for (let a = 0; a <= nn; a++)
                  bracket(g, (len - 0.441) * (a / nn - 0.5), lift - 0.44, Z, 0.89, ornate)
            })
        if(o.crown){
          o.crown(g,e-.613,b-.613,roofY+lift,over-.3065)
          return
        }
        roof(g, e - 0.613, b - 0.613, roofY + lift, { projection:over-.3065,style, col, trim, ornate, rise: H * 0.952 })
      } else roof(g, e, b, roofY, { projection, style, col, trim, ornate, rise: H })
    })
}

export function pavilion(
  g,
  { r = 3.7, n = 6, h = 3.83, col = GREY, trim = col, double = false, lanterns = false, wood = RED } = {},
) {
  const k = PI / n,
    A = r * sin(k),
    B = r * cos(k)
  g.post(0, -0.256, 0, r + 0.44, 0.311, SILL, S.Stone, n, r + 0.44, 1, true)
  for (let i = 0; i < n; i++)
    g.at(0, 0, 0, i * 2 * k, () => {
      pillar(g, A, B, h - 0.22, 0.156, wood, true)
      g.box(0, h - 0.451, B, A * 2 + 0.201, 0.51, 0.267, 0xfff7e5, S.Beam, 1, true)
      if (g.near) bracket(g, A, h - 0.3, B, 0.76, true)
      if (i !== 0 && i !== n / 2) rail(g, -A + 0.16, B, A - 0.16, B, 0.056, 0.056, false)
      if (lanterns) lamp(g, 0, h - 0.74, B, 0.244)
    })
  g.lathe(
    0,
    0,
    [
      [h - 0.16, 0],
      [h - 0.16, r + 0.564],
      [h + 0.12, r + 0.564],
    ],
    OXBLOOD,
    S.Wood,
    n,
    1,
    k,
  )
  let rise = r * 0.726
  if (double) {
    pointedRoof(g, r + 1.52, h, n, rise, col, trim, 0.502)
    g.lathe(
      0,
      0,
      [
        [h, r * 0.84],
        [h + 1.857, r * 0.84],
      ],
      RED,
      S.Beam,
      n,
      1,
      k,
    )
    pointedRoof(g, r + 0.615, h + 1.85, n, rise, col, trim)
  } else pointedRoof(g, r + 1.28, h, n, rise, col, trim)
}

export function gallery(
  g,
  length,
  {
    w = 2.66,
    h = 3.07,
    col = GREY,
    trim = col,
    water = false,
    closed = false,
    railings = true,
    lanterns = false,
  } = {},
) {
  const bays = max(1, round(length / 3.32)),
    L = length / bays
  if (water) {
    for (let i = 0; i <= bays; i++)
      for (let s of [-1, 1])
        g.post(i * L - length / 2, -6, s * (w * 0.5 - 0.09), 0.203, 5.96, 0x9a9586, S.Stone, 6)
  }
  g.box(0, -0.152, 0, length, 0.306, w + 0.4, water ? OXBLOOD : BASE, water ? S.Wood : S.Floor)
  if (closed) g.box(0, h * 0.47, -w / 2, length, h, 0.21, 0xded3ba, S.Stucco)
  for (let s of [-1, 1]) {
    for (let i = 0; i <= bays; i++) {
      const x = -length * 0.5 + i * L,
        z = w * 0.5 * s
      pillar(g, x, z, h - 0.153, 0.106)
      if (lanterns && i % 3 === 1) lamp(g, x-.5*L, h - 0.472, z, 0.19)
    }
    g.box(0, h - 0.311, s * w * 0.5, length, 0.438, 0.205, g.far ? TEAL : 0xfff4dd, S.Beam)
    if (railings) rail(g, -length / 2, s * w * 0.5, length / 2, s * w * 0.5, 0, 0, false, L)
  }
  roof(g, length + 0.123, w + 1.24, h, { style: 'flat', projection:.632, lift: 0.036, col, trim, rise: 0.906 })
}
