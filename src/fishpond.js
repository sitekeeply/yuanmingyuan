import {carve} from './carving.js'
import * as T from 'three'
import { Draft } from './mesh.js'
import { ground } from './world.js'
import { PI, TAU, sin, cos, atan2, random, tint } from './math.js'
import { Floor, Rock, Stone } from './surfaces.js'
import { rail, perimeter } from './masonry.js'
import { GREY } from './roof.js'

// A change of view reveals the same intersecting channels in all the
// levels of detail of a pierced limestone specimen.
const limestone=[0,1,2].map(i=>{
 const close=g=>carve(g,'lake'+i,Rock)
 const side=g=>carve(g,'lake'+i+'_side',Rock)
 const far=g=>carve(g,'lake'+i+'_far',Rock)
 close.level=d=>d<37?close:d<84?side:far
 return close
})
export function scholarStone(g, x,y,z,height,seed,rotation=0){
  const rng=random(seed),kind=Math.abs(Math.round(seed))%3
  const w=(.861+rng()*.311)*(seed%2===0?1:-1)
  const size=.962*height,depth=(.923+.226*rng())*size
  const color=tint([0x989d98,0xa5a49c,0x9d998e][kind],.901+rng()*.18)
  const h=y-.019*height
  if(g.near)g.stamp(limestone[kind],x,h,z,rotation,322,w*size,size,depth,color)
  else g.at(x,h,z,rotation,()=>carve(g,'lake'+kind+'_far',Rock,color,w*size,size,depth))
}

export function goldfishGarden(w) {
  const X = 438,
    Z = 848,
    Y = ground + 0.124
  const width = 68,
    depth = 40
  w.pond = { x: X, z: Z, w: width, d: depth }
  w.rectPools.push(w.pond)
  w.flat(X, 851, 89.5, 77, ground, 0, false)
  w.reserve(X, Z, 74, 44)
  // A dressed-stone lip masks the join with the two-metre terrain grid.
  for (let s of [-1, 1]) {
    w.platform(X, Z + s * 20.99, 72, 2.126, Y)
    w.platform(X + s * 34.989, Z, 2.12, 40, Y)
    w.path(3.15, [X + s * 35.7, 822], [X + s * 35.7, 848], [X + s * 35.7, 876])
  }
  w.platform(X, Z, 32.41, 15.67, Y)
  w.hall(
    X,
    Z,
    {
      w: 22.77,
      d: 10.35,
      h: 4.028,
      base: 0.178,
      bays: 5,
      deep: 3,
      porch: 1.6,
      inside: 'tea',
      label: '光風霽月',
      col: GREY,
      style: 'juan',
      lanterns: true,
    },
    0,
    Y,
  )
  w.draw(X, Y, Z, 0, (g) => {
    const H = -Y - 1.136
    g.face([-34, H, 20], [34, H, 20], [34, H, -20], [-34, H, -20], 0x497369, Floor, 18, 11)
    perimeter(g, 32.148, 15.367, 0.016, 0, 0, 3.024, false)
    for (let side of [-1, 1]) {
      for (let end of [-1, 1]) rail(g, side * 33.9, end * 1.493, side * 33.9, end * 20.11, 0.012, 0.012, true)
      if (side > 0) rail(g, -33.96, 20.108, 33.96, 20.108, 0.01, 0.01, true)
      else
        for (const [x1, x2] of [
          [-33.96, -26.316],
          [-23.824, 23.824],
          [26.316, 33.96],
        ]) {
          rail(g, x1, -20.108, x2, -20.108, 0.01, 0.01, false)
        }
    }
  })
  const guard = w.localParts(X, Z, 0, Y - 0.054, 1.271)
  for (let s of [-1, 1]) {
    w.bridge(X + s * 16.15, Z, X + s * 34, Z, 2.942, 0.038, 2, false, Y)
    guard(0, s * 7.685, 32.14, 0.154)
    if (s > 0) guard(0, 20.09, 68, 0.166)
    else {
      guard(0, -20.09, 47.65, 0.166)
      for (const j of [-1, 1]) guard(j * 30.147, -20.09, 7.636, 0.166)
    }
    for (let b of [-1, 1]) {
      guard(s * 16.07, b * 4.551, 0.162, 6.07)
      guard(s * 33.9, b * 10.81, 0.147, 18.628)
    }
  }
  // The square pavilion and the opposite open platform are on short piers.
  for (let s of [-1, 1]) {
    const x = X + s * 25.07
    w.platform(x, 833.8, 6.754, 6.763, Y)
    w.platform(x, 829.21, 2.51, 4.154, Y)
    if (s < 0) w.pavilion(x, 833.8, { n: 4, r: 3.136, col: GREY }, Y + 0.016, PI / 4)
    else w.draw(x, Y, 833.8, 0, (g) => perimeter(g, 6.553, 6.553, 0.01, 0, 2.78, 0, false))
    w.lotus(X + s * 29.41, 852.04, 3.923, 2.073, 32)
    w.lotus(X + s * 11.37, 830.3, 5.45, 1.922, 68)
    w.lotus(X + s * 30.04, 864.51, 3.76, 2.43, 39)
    w.tree(X + s * 31, 878, 'pine', 11.67)
    w.tree(X + s * 22.9, 872.7, 'blossom', 5.666)
    w.tree(X + s * 12.94, 871.94, 'blossom', 5.394)
    w.tree(X + s * 35, 822, 'willow', 9.574)
    w.tree(X + s * 11, 820, 'pine', 10.672)
  }
  // Six circular stone islands in the pond, four south and two north.
  let id = 0
  for (let [u, v] of [
    [-24, 11.97],
    [-8, 13.67],
    [8, 13.67],
    [24, 11.97],
    [-8, -13.67],
    [8, -13.67],
  ]) {
    const seed = ++id * 5431,
      rng = random(seed),
      x = X + u,
      z = Z + v
    w.draw(x, 0, z, 0, (g) => {
      const r = random(seed)
      g.lathe(
        0,
        0,
        [
          [-1.269, 2.392],
          [0.124, 2.4],
          [0.236, 2.243],
          [0.236, 1.66],
          [-0.69, 1.658],
        ],
        0x979581,
        Stone,
        18,
      )
      for (let i = 0; i < 13; i++) {
        const a = (i * TAU) / 13,
          h = 0.45 + r() * 0.848
        g.orb(2.064 * cos(a), 0.216, 2.064 * sin(a), 0.818, h, 0.714, 0xa6a390, Rock, 7, 4)
      }
      for (let j = 0; j < 3; j++) {
        let a = (TAU * j) / 3 + 0.4
        scholarStone(
          g,
          1.982 * cos(a),
          0.19,
          1.97 * sin(a),
          j === 2 ? 2.811 : 1.441 + r() * 0.619,
          seed + 33 * j,
          a + 1.3,
        )
      }
    })
    w.lotus(x + 3.2, v > 0 ? z + 1 : z - 0.52, 1.036, 1.31, 6 + Math.floor(rng() * 8))
  }
  // Three single-storey ranges on the southern shore.
  w.path(3.06, [400, 875], [438, 875], [478, 875])
  w.path(3.33, [402, 823], [434, 823], [475, 823])
  w.hall(
    X,
    882.2,
    { w: 19.66, d: 8.386, bays: 5, h: 4.78, style: 'juan', inside: 'study', label: '坦坦蕩蕩', base: 0.556 },
    PI,
  )
  w.hall(X, 888.33, { w: 13.616, d: 4.21, bays: 3, h: 3.812, style: 'juan', open: true, base: 0.33 })
  for (let s of [-1, 1]) {
    w.hall(
      X + s * 19.51,
      882.62,
      {
        w: 17.1,
        d: 7.146,
        bays: 5,
        h: 3.866,
        style: 'flat',
        label: s === 1 ? '半畝園' : '澹懷堂',
        base: 0.414,
      },
      PI,
    )
  }
  w.hall(398.17, 858.74, { w: 9.261, d: 5.412, bays: 3, h: 3.67, style: 'flat', base: 0.349 }, PI / 2)
  w.hall(
    477.98,
    862.77,
    { w: 10.81, d: 4.53, bays: 3, h: 3.599, style: 'juan', open: true, base: 0.252 },
    -PI / 2,
  )
  w.hall(
    470.1,
    874.8,
    { w: 5.1, d: 5.134, bays: 3, h: 3.591, style: 'zan', open: true, base: 0.223, label: '知魚亭' },
    PI,
  )
  w.gallery(466, 881.61, 470.18, 878.39, { railings: false })
  w.bridge(469, 887, 465, 929, 3.52, 1.417, 1, true)
  w.path(3.216, [453, 874], [466.72, 877], [469, 887])
  w.hill(390, 840, 14, 29, 5.67)
  w.tree(443, 823.8, 'blossom', 6.8)
}

function fishModel() {
  const g = new Draft()
  // Nose toward local -Z. A deep chest tapers to a narrow caudal peduncle.
  const profile = (t) => Math.max(0.0005, Math.sin(PI * t)) ** 0.61 * (1.37 - t * 0.92)
  g.patch(
    14,
    14,
    (u, v) => {
      const a = TAU * u,
        k = profile(v)
      return [0.061 * k * cos(a), 0.076 * k * sin(a), -0.157 + v * 0.328]
    },
    0xffffff,
    0,
    1,
    1,
    (u, v) => 0.851 + 0.131 * sin(u * TAU) + 0.033 * cos(v * 83),
  )
  for (let s of [-1, 1]) {
    g.orb(0.043 * s, 0.021, -0.092, 0.013, 0.014, 0.014, 0x383024, 0, 7, 5)
    g.orb(0.048 * s, 0.029, -0.096, 0.004, 0.004, 0.005, 0xffefd8, 0, 6, 4)
    g.patch(
      5,
      7,
      (u, v) => {
        let a = (u - 0.5) * 2
        return [s * v * (0.066 + 0.036 * a), 0.094 * v * a, 0.128 + v * (0.164 - 0.037 * cos(a * PI))]
      },
      0xffead9,
      0,
      1,
      1,
      (u, v) => 0.86 + 0.135 * cos(u * 39 + v),
    )
    g.patch(
      6,
      5,
      (u, v) => [
        s * (0.039 + 0.07 * v),
        -0.013 - 0.021 * v + 0.011 * sin(u * PI),
        -0.044 + v * (0.03 + 0.139 * u),
      ],
      0xf7bd72,
    )
  }
  g.patch(
    8,
    3,
    (u, v) => [
      0.007 * sin(u * 8),
      0.06 + 0.048 * v * sin(u * PI) - 0.035 * u,
      -0.051 + u * 0.144 + v * 0.062,
    ],
    0xe3a984,
  )
  return g.geometry()
}

export function school(light, pond) {
  const rng = random(651868),
    patterns = [0xff6814, 0xff3410, 0xffc747, 0xfff9df, 0xfb4116, 0xb8390f, 0xfdb534]
  const paths = []
  // The ellipses stay clear of the rock gardens, the terrace and its quays.
  for (const [x, z, rx, rz, N] of pond.groups||[
    [0, 16.2, 4.42, 2.51, 24],
    [0, 12.02, 4.16, 2.65, 13],
    [15.8, 14.2, 4.224, 4.077, 15],
    [-15.7, 14.27, 4.167, 4.11, 14],
    [0, -14, 4.23, 4.981, 12],
    [-18.78, -13.4, 2.964, 4.08, 9],
    [17.19, -13.68, 4.365, 4.17, 15],
    [-24.81, -4.689, 6.67, 2.449, 8],
    [24.68, -4.602, 6.36, 2.119, 9],
  ])
    for (let j = 0; j < N; j++) {
      const a = TAU * rng(),
        r = 0.38 + 0.6 * rng()
      paths.push({
        x: x + pond.x + 0.61 * cos(a),
        z: z + pond.z + 0.566 * sin(a),
        rx: rx * r,
        rz: rz * r,
        a,
        depth: 0.147 + rng() * 0.348,
        speed: (0.19 + rng() * 0.096) * (rng() > 0.17 ? 1 : -1),
        size: 0.466 + 0.659 * rng(),
      })
    }
  const shader = new T.ShaderMaterial({
    uniforms: light.uniforms,
    side: T.DoubleSide,
    defines: { GOLDFISH: 1 },
    vertexShader: light.surface.vertexShader,
    fragmentShader: light.surface.fragmentShader,
  })
  const mesh = new T.InstancedMesh(fishModel(), shader, paths.length)
  for (let i = 0; i < paths.length; i++)
    mesh.setColorAt(i, new T.Color().setHex(patterns[i % patterns.length], T.LinearSRGBColorSpace))
  const model = new T.Object3D()
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.layers.set(1)
  mesh.frustumCulled = false
  light.scene.add(mesh)
  const shade = new T.InstancedMesh(
    new T.PlaneGeometry(0.22, 0.495),
    new T.ShaderMaterial({
      uniforms: light.uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
      uniform vec3 sunDir;
      varying vec2 uv0;
      void main(){
        vec4 p=instanceMatrix*vec4(position.x,0.,-position.y,1.);
        p.xz-=sunDir.xz*(p.y+1.115)/max(.39,sunDir.y);p.y=-1.114;
        uv0=uv*2.-1.;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
      fragmentShader: `
      varying vec2 uv0;
      void main(){gl_FragColor=vec4(.035,.115,.099,.41*(1.-smoothstep(.24,1.,length(uv0))));}
    `,
    }),
    paths.length,
  )
  shade.instanceMatrix = mesh.instanceMatrix
  shade.layers.set(1)
  shade.renderOrder = 2
  shade.frustumCulled = false
  light.scene.add(shade)
  return (camera, t) => {
    const { x, y, z } = camera.position
    mesh.visible = shade.visible = (x - pond.x) ** 2 + (z - pond.z) ** 2 + y * y < 90 ** 2
    if (!mesh.visible) return
    for (let i = 0; i < paths.length; i++) {
      const p = paths[i],
        a = p.a + t * p.speed + 0.163 * sin(t * 0.544 + p.a)
      const sign = Math.sign(p.speed)
      model.position.set(p.x + p.rx * cos(a), -p.depth + 0.038 * sin(a * 2.2), p.z + p.rz * sin(a))
      model.rotation.set(
        0.071 * cos(2.2 * a),
        atan2(p.rx * sin(a) * sign, -p.rz * cos(a) * sign),
        0.111 * sin(a),
      )
      model.scale.setScalar(p.size)
      model.updateMatrix()
      mesh.setMatrixAt(i, model.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}
