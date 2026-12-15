import {terraceTree,terraceStone} from './plantings.js'
import {pearlPalace,clearSky} from './pearlPalace.js'
import {silkTower,southernGalleries} from './rearCourts.js'
import {bridgeGate} from './lotusGates.js'
import {towerCap,towerBenches,lakeCourt} from './yingxun.js'
import {yichun} from './yichun.js'
import {waterTerrace} from './jirui.js'
import {scuppers} from './stonework.js'
import { PI } from './math.js'
import { YELLOW, BLUE, JADE, GREY, RED, roof } from './roof.js'
import { rail } from './masonry.js'
import { pillar } from './buildings.js'
import { ground } from './world.js'
import * as S from './surfaces.js'

export const fanghu = [1470, 135]
export function buildFanghu(w) {
  const X = 1470,
    y = 2.81,
    high = 5.45
  w.flat(X, 77, 126, 121, ground, 0, false)
  w.platform(X, 75.35, 111.5, 98.7, high, -0.5)
  w.platform(X, 134, 112, 22, y)
  w.platform(X, 140, 38, 19, y + 0.025)
  w.draw(X, y, 134, 0, (g) => {
    for (let s of [-1, 1]) {
      scuppers(g,s*4.25,15.481,s*18.326,15.481,0)
      scuppers(g,s*20.619,10.969,s*45.047,10.969,0)
      rail(g, s * 3.81, 15.24, s * 18.76, 15.24, 0.03)
      rail(g, s * 18.76, 15.24, s * 18.76, 10.74, 0.03)
      rail(g, s * 18.76, 10.74, s * 29, 10.74, 0)
      rail(g, s * 29, 10.74, s * 47, 10.74, 0)
      if(s===1){
        rail(g,55.77,10.74,55.77,1.946,0)
        rail(g,55.77,-2.64,55.77,-6.11,0)
      }else rail(g,-55.77,10.74,-55.77,-6,0)
    }
  })
  yichun(w,X,137,y+.025)
  for (let s of [-1, 1]) {
    let x = X + 48 * s
    w.gallery(X + 15 * s, 137, X + 25 * s, 137, { w: 3.48, col: YELLOW, trim: JADE, railings: false }, y)
    w.gallery(X + 36 * s, 137, x, 137, { w: 3.48, col: YELLOW, trim: JADE, railings: false }, y)
    silkTower(w,X+30.5*s,137,y,s)
    // Two side pavilions built on independent white-stone piers.
    waterTerrace(w,x,168,y-.19)
    w.gallery(
      x,
      141.08,
      x,
      160.4,
      { w: 2.92, water: true, col: YELLOW, trim: JADE, lanterns: true },
      y - 0.163,
    )
    w.hall(
      x,
      168,
      {
        w: 9.63,
        d: 9.31,
        bays: 3,
        deep: 3,
        h: 4.78,
        base: 0.142,
        over: 1.77,
        style: 'zan',
        label:s>0?'集瑞亭':'凝祥亭',
        double: true,
        col: YELLOW,
        trim: BLUE,
        crown:towerCap,
        lanterns: true,
        ornate: true,
        open: true,
      },
      0,
      y - 0.19,
    )
    w.lotus(x - 5 * s, 182, 7, 2.4, 59)
    towerBenches(w,x,168,y-.048)
    w.lotus(x + 7 * s, 176, 4.1, 8.61, 86)
    // Steps from the lower court to the raised enclosure.
    w.steps(X + s * 21, 124.7, 4.84, high, y, 7.05, 0, true)
    w.wall(X + 56 * s, 26, X + 56 * s, 124.7, true, 3.31, high, YELLOW)
    w.wall(X + 55.9 * s, 124.36, X + 24.3 * s, 124.36, true, 2.8, high, YELLOW)
    w.wall(X + 17.8 * s, 124.36, X, 124.36, true, 2.8, high, YELLOW)
  }
  // Central terrace, three landings for barges, and the three-arched approach.
  w.bridge(X, 148.9, X, 175.9, 7.99, 0.84, 3, false, y)
  w.platform(X, 188.9, 24.44, 27.05, y)
  w.hall(
    X,
    188.6,
    {
      open: true,
      w: 12.82,
      d: 11.73,
      h: 5.067,
      bays: 3,
      base: 0.18,
      over: 2.275,
      deep: 3,
      double: true,
      style: 'xieshan',
      col: YELLOW,
      trim: YELLOW,
      lanterns: true,
      ornate: true,
      label: '迎薰亭',
    },
    0,
    y,
  )
  w.draw(X, y, 188.9, 0, (g) => {
    for (let s of [-1, 1]) {
      scuppers(g,s*12.194,-12.93,s*12.194,-3.63,s*PI/2)
      scuppers(g,s*12.194,3.62,s*12.194,12.914,s*PI/2)
      scuppers(g,s*3.635,13.516,s*5.937,13.516,0)
      rail(g, s * 11.9, -13.22, s * 4.17, -13.22, 0)
      rail(g, s * 11.9, -13.22, s * 11.9, -2.52, 0)
      rail(g, s * 11.9, 2.52, s * 11.9, 13.25, 0)
      rail(g, s * 11.9, 13.25, s * 10.57, 13.25, 0)
      rail(g, s * 6.44, 13.25, s * 3.04, 13.25, 0)
      rail(g, s * 6.535, 5.831, s * 2.28, 5.831, 0.18, 0.18, false)
      rail(g, s * 6.535, -5.831, s * 2.28, -5.831, 0.18, 0.18, false)
      for (let a of [1, -1]) rail(g, s * 6.535, a * 2.15, s * 6.535, a * 5.74, 0.18, 0.18, false)
    }
  })
  for (let s of [-1, 0, 1]) w.steps(X + 8.51 * s, 202.37, s ? 4.12 : 6.03, y, -0.245, 7.45, 0, true, 17)
  for (let s of [-1, 1]) {
    w.steps(X + 12.22 * s, 188.9, 5.03, y, -0.33, 7.73, (s * PI) / 2, true, 19)
    w.lotus(X + s * 15, 199.1, 4.25, 6.43, 81)
    w.lotus(X + s * 14, 178, 4.35, 6.24, 91)
  }
  for (let z of [150.2, 174.32])bridgeGate(w,X,z,y+.164)
  lakeCourt(w,X,188.6,y)
  // Upper compound. The central two-storey halls are linked by raised galleries.
  w.wall(X - 56, 26, X + 56, 26, true, 3.12, high, YELLOW)
  southernGalleries(w,X,high)
  for (let s of [-1, 1]) {
    w.hall(
      X + s * 47.45,
      73,
      { w: 17.62, d: 7.76, h: 4.28, bays: 5, base: 0.462, inside:'tea', col: GREY, trim: JADE },
      (-s * PI) / 2,
      high,
    )
    terraceTree(w,X + 51 * s, 36, 'pine', 15.5, high)
    terraceTree(w,X + 9.6 * s, 113.83, 'blossom', 8.75, high)
    terraceTree(w,X + 14.41 * s, 119.6, 'blossom', 6.54, high)
    terraceStone(w,X+14*s,112,3.473,s>0?257:229,high,s*.553)
  }
  w.hill(1389, 81, 28, 58, 14.2)
  w.hill(1367, 107, 21, 35, 8.52)
  pearlPalace(w)
  clearSky(w)
  w.bridge(1342, 134, 1356, 185, 4.13, 6.36)
  w.platform(1357,190,8.971,13.079,ground)
  w.hall(1357, 190, { open: true, bays: 3, w: 10.8, d: 5.06, h: 3.842, style: 'juan', base: 0.32 }, PI / 2)
  w.gallery(1357, 196, 1364, 223, { water: true, col: GREY }, 1.68)
  w.gallery(1364, 223, 1360, 244, { water: true, col: GREY }, 1.68)
  w.pavilion(1364, 223, { r: 3.22, n: 4 }, 1.68, PI / 4)
  w.lotus(1360, 211, 6.54, 17.78, 113)
  w.lotus(1427.632, 242, 7.135, 3.786, 94)
  w.lotus(1464.447, 245.663, 6.967, 4.127, 137)
  w.lotus(1430, 202, 12.97, 3.92, 146)
  w.lotus(1513, 211, 11.2, 3.55, 140)
  w.lotus(1503, 238, 9.7, 3.65, 129)
  w.lotus(1390, 179, 12.62, 10.55, 153)
  w.lotus(1441.792,271.81,3.775,2.381,59)
  w.lotus(1434.343,271.213,3.113,2.952,62)
  w.lotus(1444.189,275.813,5.742,2.732,46)
  w.rock(1430.22,279.569,1.37,1.116,1.226)
  w.rock(1428.226,280.411,1.686,1.136,1.131)
  w.reserve(1429.35,281.44,8,8)
  for (let [x, z, size] of [
    [1397.32, 128.171, 16],
    [1378.17, 129.086, 15],
    [1535, 139, 15],
    [1548.4, 176.6, 14],
    [1545.78, 202, 13.6],
  ]) {
    w.tree(x, z, 'willow', size)
  }
}
