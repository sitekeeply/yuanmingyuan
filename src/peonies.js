import {peony,peonyBud} from './petals.js'
import * as T from 'three'
import { Draft } from './mesh.js'
import { PI, TAU, random, n2, tint, sin, cos, round } from './math.js'
import { ground } from './world.js'
import { Soil, Green } from './surfaces.js'
import { scholarStone } from './fishpond.js'

const colours = [
  [0xf8809f, 0xbc3056],
  [0xffe7e8, 0xdf6389],
  [0xfffcf5, 0xf5b3aa],
  [0xdd2e54, 0x971229],
  [0xffb2cf, 0xc45082],
  [0xffe3c0, 0xef8e73],
]

function branch(seed,index,level) {
  const g=new Draft(),rng=random(seed+52),detail=random(seed*634+33)
  const close=level>=2
  const leaf=(pos,L,angle,tilt)=>{
    const hue=tint(0x59733c,.803+.527*rng()),curl=.118+.211*rng()
    g.at(...pos,angle,()=>{
      const Y=v=>L*(tilt*v-curl*v**2+.095)
      if(level)g.rod([0,0,0],[0,Y(.594),L*.594],.0049,.0027,0x536135,3)
      for(const k of level?[-1,0,1]:[0]){
        const len=k?.58:.821
        const A=k*(.667+.321*detail())
        g.patch(close?6:2,close?9:level?4:2,(u,v)=>{
          let t=u*2-1
          const lobes=1-.097*cos(v*4.2*PI+.744)-.237*cos(PI*v)
          const w=(level?.153:.303)*t*lobes*sin(PI*v)**.837
          let z=len*v
          const start=k?.294:.426
          return [L*(z*sin(A)+w*cos(A)),Y(z+start)+L*(.437*w*k-.197*Math.abs(w)+.047*t*sin(6.7*v)),
            L*(start+z*cos(A)-w*sin(A))]
        },tint(hue,k?.94:1.051),Green,1,1,(u,v)=>.646+.348*v,true)
      }
    })
  }
  // All distance bands share exactly the same plant skeleton and random seed.
  const stems=5
  const sway=(rng()-.5)*.273
  for(let j=0;j<stems;j++) {
    const a=j*TAU/stems+rng()*.591
    const offset=.202+.177*rng()
    const x=j?sin(a)*offset:0,z=j?cos(a)*offset:0
    const h=j?.551+.389*rng():.787+rng()*.287
    const P=t=>[x*t+sway*sin(PI*t)*.621,h*t,z*t+.102*sin(PI*t+a)*t]
    const n=level?3:1
    for(let i=1;i<=n;i++)g.rod(P((i-1)/n),P(i/n),.012-.006*i/n+.004,.012-.006*i/n,0x686434,level?5:3)
    const bud=j&&rng()<.413
    for(let p=0;p<8;p++){
      const t=.172+.7*p/8
      const L=.232+.233*rng()-.056*t
      const angle=a+p*2.398
      const inclination=.24+.39*rng()
      if(level||p%2===1)leaf(P(t),L,angle,inclination)
      else {rng();rng()}
    }
    g.at(x,h,z,a,()=>{
      if(!bud)peony(g,rng,colours[index],level)
      else peonyBud(g,colours[index][0],level)
    })
  }
  return g.geometry()
}

export function flowerBed(w, x, z, rx, rz, tall, count, stoneSize = 0) {
  const seed = round(x * 73 + z * 1477),
    rng = random(seed)
  const rise = (u, v) => tall * (1 - u * u - v * v) * (0.92 + 0.19 * n2(3 * u + seed * 0.008, v * 4))
  w.reserve(x, z, 2 * rx + 0.62, 2 * rz + 0.62)
  w.draw(x, ground, z, 0, (g) => {
    g.patch(
      g.far ? 14 : 37,
      7,
      (a, t) => {
        const u = t * cos(a * TAU),
          v = t * sin(a * TAU)
        return [rx * u, 0.01 + rise(u, v), rz * v]
      },
      0x685236,
      Soil,
      rx * 1.375,
      rz,
      0.79,
    )
    if (stoneSize) scholarStone(g, -0.273 * rx, rise(-0.273, 0), 0, stoneSize, seed, 0.114)
  })
  const n=round(5.13*(rx+rz))
  const scatter=random(seed+41)
  for(let i=0;i<n;i++) {
    const a=TAU*(i+scatter()*.277)/n
    const h=.071+.196*scatter()
    w.rock(x+rx*cos(a),z+rz*sin(a),.24+scatter()*.155,h,.26+scatter()*.164,ground+.017)
  }
  if (stoneSize)
    w.localParts(x, z, 0, ground, stoneSize)(-0.273 * rx, 0, stoneSize * 0.653, stoneSize * 0.442)
  for (let j = 0; j < count; j++) {
    const t = 0.93 * Math.sqrt((j + 0.4) / count),
      a = 2.39996 * j + rng() * 0.107
    const u = cos(a) * t,
      v = sin(a) * t
    const height = 0.594 + 0.447 * rng() + 0.167 * (1 - t)
    let k = Math.floor(6 * n2(x * 0.031 + u * 3 + 0.31 * rng(), z * 0.024 + v * 3))
    if (rng() < 0.23) k = Math.floor(rng() * 6)
    ;(w.peonies??w.palaceFlowers).push({ x: x + rx * u, z: z + rz * v, h: ground + rise(u, v), k, a: rng() * TAU, height })
  }
}

export function plantBeds(w) {
  w.peonies = [...w.palaceFlowers]
  for (const s of [-1, 1]) {
    // Louyue Kaiyun and the two paths leading to the Peony Terrace.
    flowerBed(w, 755 + s * 9.6, 949.25, 6.73, 4.517, 0.452, 96, s < 0 ? 2.961 : 1.863)
    flowerBed(w, 755 + s * 7.38, 959.84, 4.946, 4.709, 0.271, 72, s < 0 ? 0 : 2.142)
    flowerBed(w, 755 + s * 14.79, 957.11, 2.88, 3.167, 0.213, 29)
    // Smaller plantings inside Hanjingtang's side courts.
    flowerBed(w, 1955 + s * 13.38, 676.44, 2.872, 2.741, 0.216, 26)
    flowerBed(w, 1955 + s * 10.55, 640.36, 3.69, 2.827, 0.286, 33, 1.78)
  }
}

export function peonies(w, light, mobile) {
  const models = Array.from({length:colours.length*3},(_, v) =>
    [3,2,1,0].map((high) => {
      const i=v%6
      const geometry=()=>branch(34 * i+Math.floor(v/6)*937, i, high)
      const geo=high>=2?new T.BufferGeometry():geometry()
      const count = w.peonies.filter((o) => o.k === i).length
      const m = new T.InstancedMesh(geo, light.surface, count)
      if(high>=2)m.userData.grow=geometry
      m.count = 0
      m.frustumCulled = false
      m.visible = false
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      light.scene.add(m)
      return m
    }),
  )
  const last = new T.Vector3(1e4, 0, 0),
    dummy = new T.Object3D()
  let nearby=false
  return (pos) => {
    if (last.distanceToSquared(pos) < (nearby?.142:1.323)) return false
    last.copy(pos)
    let changed = false
    nearby=false
    const former = []
    for (let pair of models)
      for (const m of pair) {
        former.push(m.count)
        m.count = 0
      }
    for (let { x, z, h, k, a, height } of w.peonies) {
      let d = (x - pos.x) ** 2 + (z - pos.z) ** 2 + (h - pos.y) ** 2
      if(d<6.31)nearby=true
      if (d > (mobile ? 65 : 91) ** 2) continue
      const variant=Math.floor(367*a)%3
      const mesh = models[k+variant*6][d<1.86**2&&!mobile?0:d<(mobile?2.14:3.83)**2?1:d<(mobile?9.73:16.25)**2?2:3]
      if(mesh.userData.grow){
        mesh.geometry.dispose()
        mesh.geometry=mesh.userData.grow()
        delete mesh.userData.grow
      }
      dummy.rotation.y = a
      dummy.position.set(x, h, z)
      dummy.scale.setScalar(height)
      dummy.updateMatrix()
      mesh.setMatrixAt(mesh.count++, dummy.matrix)
    }
    for (const pair of models)
      for (const m of pair) {
        m.visible = m.count > 0
        if (m.count !== former.shift()) changed = true
        if (m.visible) m.instanceMatrix.needsUpdate = true
      }
    return changed
  }
}
