import {westRecess} from './westRecess.js'
import {flowerDoor} from './flowerGate.js'
import {perspective} from './xianfashan.js'
import {aviary} from './aviary.js'
import {fangwaiguan} from './fangwaiguan.js'
import {musicHall,northGarden,galleryWings,approach} from './xieqiqu.js'
import {petalBasin} from './crabapple.js'
import {viewingSeat} from './viewing.js'
import {clockFace} from './frontispiece.js'
import {windowPane} from './glass.js'
import {shellPool} from './shellPool.js'
import {flight} from './orders.js'
import {niche} from './niche.js'
import {waterTower} from './waterTowers.js'
import {jet,basin,poolY} from './basins.js'
import {formalTree,parterre} from './topiary.js'
import {relief,stoneCourse} from './reliefs.js'
import * as S from './surfaces.js'
import { PI, TAU, atan2, abs, sin, cos, max, round, hypot, mix } from './math.js'
import { Blocks, Stone, Bronze, Western, Relief, Stucco, Coating } from './surfaces.js'
import { ground as G } from './world.js'
import { roof, GOLD } from './roof.js'
import {
  run,
  urn,
  balusters,
  pillar,
  arch,
  pediment,
  palazzo,
  gazebo,
  milk,
  ivory,
  sand,
  teal,
  crest,
  ochre,
  pair,
} from './baroque.js'
import { shell, hunt, zodiac, nozzle } from './sculpture.js'
import { maze } from './maze.js'

function mansion(w, x, z, W, D, H, a, build, y = G) {
  w.roofs.push({ x, z, w: W, d: D, a, col: crest })
  w.reserve(x, z, W + 2, D + 2, a)
  w.block(x, z, W + 0.74, D + 0.74, y - 0.12, H, a)
  w.draw(x, y, z, a, build)
}
function topiary(w, x, z, height = 6, n = 5) {
  formalTree(w,x,z,G,height,n)
  w.block(x, z, 0.5, 0.5, G, height)
}
function bed(w, x, z, W, D) {
  parterre(w,x,z,G,W,D)
}
function gardenWall(w, x1, z1, x2, z2, h = 3.4) {
  let N = Math.ceil(hypot(x2 - x1, z2 - z1) / 46)
  for (let k = 0; k < N; k++) {
    const x = mix(x1, x2, (k + 0.5) / N),
      z = mix(z1, z2, (k + 0.5) / N),
      a = atan2(z1 - z2, x2 - x1),
      L = hypot(x2 - x1, z2 - z1) / N
    w.block(x, z, L, 0.48, G - 0.6, h + 0.82, a)
    w.draw(x, G, z, a, (g) => {
      g.box(0, h * 0.5 - 0.454, 0, L + 0.064, h + 0.957, 0.488, 0xd3c299, Stucco)
      g.box(0, h, 0, L + 0.099, 0.25, 0.73, ivory, Stone)
      let n = max(1, round(L / 7))
      for (let j = 0; j <= n; j++) {
        let X = L * (j / n - 0.5)
        g.box(X, h * 0.5, 0, 0.87, h + 0.24, 0.846, sand, Blocks)
        g.box(X, h + 0.172, 0, 1.079, 0.24, 1.04, milk, Stone)
        urn(g, X, h + 0.29, 0, 0.849)
      }
    })
  }
}

// Yuanyingguan, the raised parterre, the three groups of fountains and the
// emperor's viewing seat lie on one axis. The gate is seen through the jets.
function greatFountain(w) {
  const X = 1972
  w.flat(X, 186, 112, 125)
  w.reserve(X, 184, 107, 126)
  w.platform(X, 154, 60, 45, 4.31, G - 0.3)
  flight(w,X, 176.52, 23.7, 4.31, G, 6.7, 0, true)
  for (let s of pair) {
    gardenWall(w, X + s * 48, 125, X + s * 48, 180)
    gardenWall(w, X + s * 48, 200, X + s * 48, 236)
    gardenWall(w, X + s * 48, 236, X + s * 16.736, 236)
    gardenWall(w, X + s * 48, 125, X + s * 2.5, 125)
    for (let j = 0; j < 5; j++) w.tree(X + s * 40, 145 + j * 14, 'cypress', 9 + (j % 3), G)
    for (let j = 0; j < 3; j++) {
      const u = X + s * 22,
        v = 158 + j * 6.1
      w.draw(u, 4.31, v, 0, (g) => {
        g.box(0, 0.22, 0, 2.43, 0.461, 2.55, ivory, Stone)
      })
      formalTree(w,u,v,4.746,4.5,3)
      w.block(u, v, 2.5, 2.5, 4, 5)
    }
  }
  w.draw(X, 4.31, 154, 0, (g) => {
    for (let s of pair) {
      balusters(g, s * 29.8, -22, s * 29.8, 22)
      balusters(g, s * 29.8, 22, s * 12, 22)
      // Checker paving in the open court.
      if (!g.far)
        for (let j = 0; j < 17; j++)
          for (let k = 0; k < 15; k++) {
            const u = (j + 0.5) * 1.684 * s,
              v = 1.566 + k * 1.383
            g.face(
              [u - 0.842, 0.034, v + 0.692],
              [u + 0.842, 0.034, v + 0.692],
              [u + 0.842, 0.034, v - 0.692],
              [u - 0.842, 0.034, v - 0.692],
              (j + k) % 2 ? 0xd9c8aa : 0xaea493,
              Stone,
              0.48,
              0.45,
            )
          }
    }
  })
  mansion(
    w,
    X,
    145,
    24.88,
    12.72,
    13,
    0,
    (g) => {
      palazzo(g,24.88,12.72,9.656,5,1,'flat',false,teal,0,{sides:[1,3]})
      g.at(0, 9.712, 0, 0, () => {
        g.box(0, 1.2, 0, 13.77, 2.501, 9.682, ivory, Stone)
        roof(g, 17.88, 12.976, 0.364, { style: 'wudian', rise: 2.16, col: teal, trim: teal, lift: 0.37 })
        roof(g, 14.84, 10.981, 2.456, { style: 'zan', rise: 4.262, col: crest, trim: teal, lift: 0.51 })
        pediment(g, 0, 0, 7.272, 10, 5.24)
        urn(g, 0, 6.619, 0, 1.67, GOLD)
      })
    },
    4.31,
  )
  for (let s of pair)
    mansion(
      w,
      X + s * 18.08,
      145.97,
      11.24,
      13.824,
      10,
      0,
      (g) => {
        palazzo(g,11.24,13.824,8.79,3,1,'flat',false,teal,0,{sides:[s>0?3:1]})
        g.at(0, 8.81, 2.53, 0, () => {
          g.box(0, 2.08, 0, 4.64, 4.168, 4.37, ivory, Stone)
          g.box(0, 4.13, 0, 5.05, 0.267, 4.784, milk, Stone)
          roof(g, 5.6, 5.53, 4.32, { col: teal, style: 'zan', rise: 2.627, lift: 0.128 })
          for (let j = 0; j < 4; j++)
            g.at(0, 0, 0, j * PI * 0.5, () => clockFace(g,0,2.258,2.37,1.16))
          urn(g, 0, 6.74, 0, 1.28, GOLD)
        })
      },
      4.31,
    )

  niche(w,X,181.6)
  basin(w, X, 189.61, 11.18, 6.92, .0418, 12)
  const bearing=-.839
  const location=(x,y,z)=>[X+x*cos(bearing)+z*sin(bearing),poolY+.194+y,190.6+z*cos(bearing)-x*sin(bearing)]
  // The low stone foundations are almost hidden by a rockery, as on
  // the copperplate. Hooves rest on a continuous flat bearing surface.
  function outcrop(x,z,r,height,angle,draw){
    w.draw(x,poolY,z,angle,(g)=>{
      g.patch(g.far?15:43,9,(u,v)=>{
        const a=TAU*u
        const l=(1-v)**1.017
        const edge=1+.063*sin(a*5+x)+.046*cos(11*a+z)+.035*sin(13*a+8*v)
        const R=r*l*edge
        const y=height-.372*max(0,(l-.791)/.209)**1.531+.004*l*cos(7*a+v*3)+.004*l*l*sin(3*a+x*.77)
        return [R*cos(a),y,R*sin(a)]
      },0x7b7561,S.WetStone,r*1.21,r,.864,true)
      g.at(0,height-.008,0,0,()=>draw(g))
    })
    for(let i=0;i<10;i++){
      const phi=i*TAU/10+angle
      const dia=r*(.319+.087*sin(37*phi))
      const h=height*(1.53+.57*cos(phi*43))
      w.rock(x+r*.822*sin(phi),z+r*.822*cos(phi),dia,h,dia*1.176,poolY-.053)
    }
  }
  outcrop(X,190.6,1.321,.202,bearing,g=>hunt(g))
  const tines=[[.152,2.661,1.007],[.286,2.913,.789],[.479,3.048,.473],[.375,3.104,.178]]
  for(const s of pair)for(const [i,[x,y,z]] of tines.entries()){
    const t=.431+.729*i
    const end=location(s*2.741*sin(t),-.197,.437+2.76*cos(t))
    jet(w,location(s*x,y,z),end,.87+.137*i,.018)
  }
  for(let j=0;j<10;j++){
    const a=(j+.5)*TAU/10+.111
    const u=sin(a)*6.354,v=cos(a)*4.366
    const A=atan2(-u,-v),size=.978+.056*sin(21.51*j)
    outcrop(X+u,190.6+v,.837,.154,A,g=>hunt(g,1+j%2,size,j%3===1?-1:1))
    jet(w,[X+u+.621*size*sin(A),poolY+.146+.77*size,190.6+v+.621*size*cos(A)],
          [X+.193*sin(a),poolY+1.255+.164*cos(j),190.6+.247*cos(a)],1.017+.081*sin(j),.034)
  }
  for(const s of pair){
    const x=X+8.632*s
    outcrop(x,190.6,1.134,.182,-s*PI/2,g=>hunt(g,3,1.354,s))
    jet(w,[x-.828*s,poolY+1.218,190.6],[X+.183*s,poolY+1.446,190.616],1.626,.037)
  }
  for (let s of pair) {
    let U = X + s * 18.91,
      V = 201.3
    waterTower(w,U,V)
    topiary(w, X + s * 7.217, 207, 10.69, 8)
    bed(w, X + s * 7.21, 207, 5.924, 4.182)
    for (let j = 0; j < 3; j++) bed(w, X + s * 33, 178 + 18 * j, 6.2, 13.7)
  }
  viewingSeat(w,X,gardenWall)
  for (let s of pair) for(let j=0;j<3;j++)
    topiary(w,X+s*(16.723+8*j),222.02,j===0?8.76:6.12,j===0?6:4)
}

// Haiyantang looks west. Local x points south, local +z towards the shell basin.
function calmSeas(w) {
  const X = 1887,
    Z = 188,
    A = -PI / 2,
    W = 49.632,
    D = 13.72
  const loc = (x, y, z) => [X - z, y, Z + x]
  w.flat(1880, Z, 78, 105)
  w.reserve(1882, Z, 80, 95)
  mansion(w, X, Z, W, D, 12.794, A, (g) => {
    palazzo(g, 27.934, D, 12.794, 5, 2, 'hip', false, teal, 3, {sides:[1,3],front:[1,3]})
    for (let s of pair) {
      g.at(s * 19.37, 0, 1.217, 0, () => palazzo(g, 10.854, 14.942, 13.014, 3, 2, 'peak', false, crest, 3,{sides:[s>0?3:1]}))
    }
    g.at(0, 6.383, 6.862, 0, () => {
      g.at(0,0,1.568,0,()=>stoneCourse(g,[
        [-.418,6.623,1.166],[-.266,6.758,1.281],[-.204,6.828,1.319],
        [-.174,6.936,1.336],[-.062,6.937,1.343],[-.034,6.921,1.319]],0xd7cebb))
      g.box(0, 3.19, 0.71, 13.381, 6.438, 2.151, ivory, Stone)
      for (let j = -1; j <= 1; j++) {
        windowPane(g,j*3.814,.419,1.792,2.121,4.647,true)
        for (let s of pair) pillar(g, j * 3.814 + s * 1.487, -.035, 2.207, 6.09, .229)
      }
      g.box(0, 6.202, 1.93, 13.875, 0.397, 2.253, milk, Stone)
      g.box(0, 7.468, 1.978, 13.614, 2.226, 1.617, ivory, Stone)
      g.box(0, 8.63, 1.97, 13.99, 0.28, 2.205, milk, Stone)
      for (let s of pair) {
        for (let j = 0; j < 3; j++) urn(g, s * (6.44 - j * 1.972), 8.739, 2.179, j % 2 ? 0.911 : 1.386)
        g.panel(s*4.553,7.511,2.802,3.693,1.675,0xbbb297,S.Swag)
        g.stamp(relief(S.Swag),s*4.553,7.511,2.802,0,52,3.685,1.675,.087,0xc9c1ac)
      }
      pediment(g, 0, 6.304, 3.469, 6.686, 4.54)
    })
  })
  mansion(w, 1900, Z, 21.5, 16.184, 10.5, A, (g) => palazzo(g, 21.5, 16.184, 10.412, 5, 2, 'flat'))
  mansion(w, 1913.4, Z, 43.989, 10.82, 12.25, PI / 2, (g) =>
    palazzo(g, 43.989, 10.82, 12.22, 9, 2, 'hip', true, teal),
  )
  const Y = G + 6.351,
    B = G + 2.786
  w.platform(X - 11.35, Z, 8.902, 10.199, Y, G - 0.112)
  shellPool(w,X,Z)
  for (let s of pair) {
    // Two flights meet at a landing and turn back to the central terrace.
    const x = X - 12.66
    flight(w,x, Z + s * 5.066, 4.903, Y, B, 8.121, s > 0 ? 0 : PI, true)
    w.draw(x, G, Z + s * 9.125, 0, (g) => g.box(0, (B - G) / 2, 0, 4.936, B - G, 8.144, ivory, Blocks))
    w.platform(x, Z + s * 15.094, 5.23, 4.018, B, G - 0.15)
    flight(w,x - 2.62, Z + s * 15.089, 3.893, B, G, 7.027, A, true)
    w.draw(x, G, Z + s * 15.094, A, (g) => {
      balusters(g, s * 1.891, -2.513, s * 1.891, 2.431, 2.781)
      urn(g, s * 1.891, 3.856, 2.431, 1.259)
    })
  }
  basin(w, X - 23.082, Z, 7.411, 11.36, 0.065)
  // Twelve bronze animal heads in two facing rows. Shown at the simultaneous
  // noon display, independently of the lighting presets chosen by the visitor.
  for (let s of pair)
    for (let j = 0; j < 6; j++) {
      let d = 17.862 + j * 1.841,
        u = s * (6.743 + j * 0.622)
      let angle = atan2(-u, 23.1 - d)
      // From the shell outward, the southern row starts with the rat.
      const id=j*2+(s===1?0:1)
      const [y,reach]=nozzle(id)
      w.draw(X - d, G, Z + u, A, (g) => {
        g.at(0, 0, 0, atan2(s * 0.622, 1.841), () => {
          g.box(0, .518, 0, 1.072, 1.166, 2.041, ivory, Stone)
          stoneCourse(g,[[1.031,.562,.983],[1.085,.595,.993],[1.104,.577,1.005],
           [1.126,.617,1.014],[1.183,.654,1.016],[1.219,.692,1.021],[1.276,.692,1.021],
           [1.286,.667,1.02]],0xded5c0,S.Stone)
          g.at(-s * 0.554, 0.588, 0, (-s * PI) / 2, () =>{
            g.panel(0,0,0,1.698,.757,0xd1c8ba,S.Acanthus)
            if(g.near)g.stamp(relief(S.Acanthus),0,0,.001,0,21,1.693,.758,.048,ivory)
          },
          )
        })
        if (!g.far)g.at(0,1.283,0,angle,()=>zodiac(g,id))
      })
      w.block(X - d, Z + u, 1.978, 1.144, G, 2)
      jet(
        w,
        loc(u+reach*sin(angle),G+y,d+reach*cos(angle)),
        loc(u * 0.16, poolY, 22.938 + (d - 22) * 0.42),
        1.446+.15*cos(j),
        .024,
      )
    }
  for (let s of pair) {
    const V = Z + s * 24
    bed(w, X - 26, V, 12.69, 9.33)
    bed(w, X - 4, Z + s * 35, 15.69, 6.9)
    for (let j = 0; j < 4; j++) topiary(w, X - 38.177, V + s * 7.1 - j * s * 5.481, 5.21, 3)
    gardenWall(w, 1845, Z + s * 43.7, 1919, Z + s * 43.7)
  }
  basin(w, 1892, 219.9, 7.482, 3.286)
  for (let j = -2; j <= 2; j++)
    jet(w, [1892 + j * 2, poolY, 219.83], [1892 + j * 2.496, poolY, 220.283], 3.98 - abs(j) * 0.987)
}

function harmonies(w) {
  const X = 1647,
    Z = 165
  w.flat(X, 177, 113, 83)
  w.reserve(X, 191, 104, 86)
  for (let s of pair) {
    gardenWall(w, X + s * 55, 137, X + s * 55, s>0?202.672:209)
    for (let j = 0; j < 4; j++) w.tree(X + s * 48, 152 + 14 * j, 'elm', 12.3 - j, G)
  }
  flowerDoor(w)
  galleryWings(w,X,Z)
  musicHall(w,X,Z)
  petalBasin(w,X)
  northGarden(w,X,Z)
  approach(w,X)
}

// The aviary, the two-storey Fangwai Guan and its paired external stairs.
function villa(w) {
  w.flat(1753, 183, 98, 84, G, 0, false)
  w.flat(1795,183,52,89,G,0,false)
  w.flat(1795,170,31,18)
  w.flat(1795,156,21,14)
  w.flat(1795,191,38,29)
  w.flat(1795,214,34,16,G,0,false)
  w.path(3.31,[1795,150],[1795,141],[1787,135])
  w.bridge(1818, 207, 1848, 207, 5.612, 1.331, 3)
  w.path(5, [1683, 207], [1734, 207], [1819, 207])
  w.path(6, [1740, 141], [1740, 232])
  aviary(w,1732,207)
  fangwaiguan(w,1795,164)
  westRecess(w)
}
export function western(w) {
  w.pools = []
  maze(w)
  harmonies(w)
  villa(w)
  calmSeas(w)
  greatFountain(w)
  perspective(w)
}
