import * as T from 'three'
import { PI, TAU, cos, sin, atan2, hypot, mix } from './math.js'
import { Draft } from './mesh.js'

// A tucked neck, trailing legs and broad, separated primary feathers.
// Coordinates run from the bill (negative Z) to the tips of the toes.
function egret() {
  const g = new Draft()
  const pearl = 0xfffdf7,
    silver = 0xe6e8e5,
    grey = 0xc9ced1,
    charcoal = 0x372f27
  g.orb(0, 0, 0, 0.093, 0.097, 0.237, pearl, 0, 12, 7)
  g.orb(0, -0.019, -0.148, 0.094, 0.098, 0.121, pearl)
  g.rod([0, -0.024, -0.208], [0, 0.083, -0.172], 0.066, 0.042, pearl, 9)
  g.orb(0, 0.072, -0.161, 0.045, 0.05, 0.067, pearl)
  g.rod([0, 0.094, -0.146], [0, 0.111, -0.324], 0.041, 0.029, pearl, 8)
  g.orb(0, 0.11, -0.319, 0.044, 0.047, 0.078, pearl, 0, 9, 6)
  g.rod([0, 0.105, -0.356], [0, 0.093, -0.524], 0.022, 0.002, charcoal, 7)
  for (let s of [-1, 1]) {
    g.orb(0.039 * s, 0.116, -0.337, 0.008, 0.009, 0.013, 0xefcd6f, 0, 6, 4)
    g.orb(0.044 * s, 0.116, -0.34, 0.005, 0.006, 0.006, charcoal, 0, 6, 4)
    g.rod([s * 0.018, 0.14, -0.296], [s * 0.016, 0.105, -0.166], 0.009, 0.0001, silver, 5)
    g.rod([s * 0.037, -0.037, 0.136], [s * 0.031, -0.035, 0.237], 0.031, 0.009, silver, 6)
    g.rod([s * 0.031, -0.035, 0.237], [s * 0.031, -0.024, 0.43], 0.009, 0.007, charcoal, 6)
    for (let t of [-1, 0, 1])
      g.rod([s * 0.031, -0.024, 0.43], [s * 0.04 + 0.015 * t, -0.031, 0.489], 0.006, 0.002, 0xb6a536, 4)
    g.patch(
      7,
      4,
      (u, v) => [
        s * (0.002 + v * (0.058 + 0.02 * u)),
        0.051 - u * 0.036 - v * v * 0.031,
        0.126 + u * (0.16 - 0.031 * v * v),
      ],
      silver,
      0,
      1,
      1,
      1,
      s < 0,
    )
  }
  const start = g.count
  for (let s of [-1, 1]) {
    // Cambered inner wing. Curved tip feathers overlap only at the root.
    g.patch(
      12,
      6,
      (u, v) => {
        let w = 0.254 - 0.077 * u + 0.044 * sin(u * PI)
        return [
          s * (0.053 + 0.514 * u),
          0.043 + 0.044 * sin(v * PI) + 0.023 * sin(u * PI),
          -0.129 - 0.039 * sin(u * PI) + w * v,
        ]
      },
      pearl,
      0,
      1,
      1,
      1,
      s > 0,
    )
    for (let j = 0; j < 19; j++) {
      let k = j / 18,
        root = 0.069 + 0.448 * k,
        theta = Math.min(1, k * 1.097) ** 2 * 1.757
      let L = 0.107 + 0.181 * k + 0.037 * sin(k * PI)
      const C = cos(theta),
        S = sin(theta)
      g.patch(
        6,
        2,
        (u, v) => {
          let w = 0.046 * (2 * v - 1) * Math.pow(Math.max(0, sin(PI * u)), 0.424)
          return [
            s * (root + L * u * S + w * C),
            0.037 + 0.031 * sin(u * PI) - 0.042 * u * u - 0.005 * v,
            0.034 - 0.146 * k ** 2 + L * u * C - w * S,
          ]
        },
        j % 3 === 1 ? silver : j < 13 ? pearl : grey,
        0,
        1,
        1,
        1,
        s < 0,
      )
    }
  }
  const geometry = g.geometry()
  geometry.setAttribute('wing', new T.BufferAttribute(new Uint8Array(g.count).fill(1, start), 1))
  return geometry
}

// Two linked wing sections. At each upstroke the outer primaries flex back
// slightly later than the shoulders. Short beats alternate with glides.
export const flight = `
  float bird=float(gl_InstanceID);
  float cycle=clock*(16.72+.38*sin(bird*3.8))+bird*5.267;
  float beat=smoothstep(-.77,.04,sin(clock*.857+bird*.923));
  if(wing>.5) {
    float signX=sign(p.x),span=abs(p.x);
    float joint=.348,outer=max(0.,span-joint);
    float a=.143+beat*.811*sin(cycle);
    float b=a-.141+beat*.534*sin(cycle-1.186);
    float theta=mix(a,b,smoothstep(joint-.048,joint+.053,span));
    p.x=signX*(min(joint,span)*cos(a)+outer*cos(b)-p.y*sin(theta));
    p.y+=min(joint,span)*sin(a)+outer*sin(b);
    p.z+=outer*beat*.24*(.63+.64*cos(cycle));
    float ct=cos(theta),st=sin(theta)*signX;
    n.xy=mat2(ct,st,-st,ct)*n.xy;
  }
  p.y-=.032*beat*sin(cycle-.281);
`

// Invert the sampled length of each ellipse. Constant angular speed would
// nearly stop a bird on the short axis. The tangent also gives a bank angle
// through the turns, limited so the flock still glides on wide stretches.
function pathAngle(w, d) {
  const N = 192,
    steps = new Float32Array(N + 1)
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) * TAU) / N
    steps[i + 1] = steps[i] + hypot(w * sin(a), d * cos(a))
  }
  return (t) => {
    const target = steps[N] * (t / TAU - Math.floor(t / TAU))
    let l = 0,
      r = N
    while (r - l > 1) {
      const k = (l + r) >> 1
      if (steps[k] > target) r = k
      else l = k
    }
    return (TAU / N) * mix(l, r, (target - steps[l]) / (steps[r] - steps[l]))
  }
}

// Small parties remain over unobstructed stretches of water. The wings,
// bodies and their reflections use the same instanced geometry.
export function egrets(light) {
  const shader = new T.ShaderMaterial({
    uniforms: light.uniforms,
    side: T.DoubleSide,
    defines: { EGRET: 1 },
    vertexShader: light.surface.vertexShader,
    fragmentShader: light.surface.fragmentShader,
  })
  const routes = [
    [1444, 245, 38, 21.77, -2.075, 0.284, 10.917, 3],
    [1272, 365, 121, 48.22, 1.461, -0.102, 7.613, 4],
    [1222, 670, 114, 48.4, 0.41, 0.091, 6.289, 3],
    [594, 829, 68.41, 48.61, 0.46, 0.157, 5.418, 3],
    [888, 757, 29.116, 32.4, 1.64, -0.339, 8.349, 2],
    [1758, 582, 73.693, 18.12, 0.351, 0.163, 8.92, 3],
    [1407, 1523, 29.261, 33.619, 1.31, -0.327, 8.68, 2],
  ]
  for (const row of routes) row.push(pathAngle(row[2], row[3]))
  const maxCount = routes.reduce((n, r) => n + r[7], 0)
  const mesh = new T.InstancedMesh(egret(), shader, maxCount)
  mesh.name = '湖上白鹭'
  mesh.userData.animation=true
  mesh.layers.set(2)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  light.scene.add(mesh)
  const model = new T.Object3D()
  return (p, t) => {
    mesh.count = 0
    if (light.uniforms.night.value < 0.75 && p.y < 256) {
      for (let [x, z, w, d, a, s, h, n, angle] of routes) {
        if (hypot(p.x - x, p.z - z) > w + 391) continue
        for (let j = 0; j < n; j++) {
          let r = angle(a + s * t - 0.137 * j * Math.sign(s)),
            q = sin(r),
            c = cos(r)
          const u = w + 2.67 * j,
            v = d + (j === 1 ? 2.678 : -0.997 * j)
          const tangent = hypot(u * q, v * c)
          const velocity = Math.abs(s) * Math.sqrt((u * u + v * v) * 0.5)
          const bank = -Math.sign(s) * Math.min(0.541, atan2(u * v * velocity ** 2, 9.81 * tangent ** 3))
          const lift = 1.413 * sin(2 * r + j * 0.771) + 0.521 * sin(1.521 * t + 0.885 * j)
          model.position.set(x + u * c, h + lift + j * 0.413, z + v * q)
          model.rotation.set(0.056 * cos(2 * r + j * 0.771), atan2(u * s * q, -v * s * c), bank, 'YXZ')
          model.scale.setScalar(0.97 + 0.08 * cos(3.49 * j))
          model.updateMatrix()
          mesh.setMatrixAt(mesh.count++, model.matrix)
        }
      }
    }
    mesh.visible = mesh.count > 0
    if (mesh.visible) mesh.instanceMatrix.needsUpdate = true
  }
}
