import {resources} from './resources.js'
import { readCarvings } from './carving.js'
import {meadow} from './meadow.js'
import { rice } from './rice.js'
import {birds} from './pheasants.js'
import { egrets } from './egrets.js'
import { plantBeds, peonies } from './peonies.js'
import { plantCourts } from './plantings.js'
import { waterFans } from './fanhouse.js'
import { school } from './fishpond.js'
import { Boat } from './boat.js'
import { precincts } from './enclosure.js'
import { createUI } from './interface.js'
import { places, at, first } from './places.js'
import { Navigation, indexDecks, indexGround } from './navigation.js'
import { fountains } from './fountains.js'
import { western } from './western.js'
import { changchun, qichun } from './east.js'
import { north } from './north.js'
import { fuhai } from './fuhai.js'
import { palace } from './palace.js'
import { banks } from './waterside.js'
import { horizon } from './horizon.js'
import { forest } from './trees.js'
import * as T from 'three'
import { textures } from './textures.js'
import { Garden, scenery } from './world.js'
import { landscape, addTerrain } from './terrain.js'
import { atmosphere } from './light.js'
import { buildFanghu } from './fanghu.js'

const load = document.querySelector('#loading')
const status = load.querySelector('#status')
let stopped = false
function failed(message) {
  stopped = true
  if (!load.isConnected) document.body.append(load)
  load.classList.remove('ready')
  load.classList.add('error')
  status.textContent = message
  const retry = load.querySelector('#retry')
  retry.hidden = false
  retry.onclick = () => location.reload()
  document.querySelector('dialog[open]')?.close()
  document.querySelector('#ui').inert = true
  retry.focus()
}
async function stage(message) {
  if (stopped) throw new Error('WebGL context lost')
  status.textContent = message
  await new Promise((resolve) => setTimeout(resolve, 0))
}

async function start() {
  const canvas = document.querySelector('#scene')
  const mobile = matchMedia('(pointer:coarse)').matches && Math.min(innerWidth, innerHeight) < 900
  const context = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  if (!context) {
    failed('未能启动 WebGL 2。请开启浏览器的硬件加速，或换用支持 WebGL 2 的新版浏览器。')
    return
  }
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    failed('三维画面已中断。请关闭其他占用显卡的页面后重新载入。')
  })
  const renderer = new T.WebGLRenderer({ canvas, context })
  renderer.info.autoReset = false
  const camera = new T.PerspectiveCamera(43, 1, 0.164, 64000)

  await document.fonts.load('48px Brush')
  await stage('正在描绘瓦作与彩画')
  const {files,reliefs}=resources()
  const atlas=await textures(files,readCarvings(reliefs))
  const garden = new Garden()
  buildFanghu(garden)
  palace(garden)
  north(garden)
  fuhai(garden)
  changchun(garden)
  qichun(garden)
  western(garden)
  precincts(garden)
  plantBeds(garden)
  plantCourts(garden)
  await stage('正在铺展三园山水')
  const land = landscape(garden)
  const light = atmosphere(renderer, atlas, land.land, mobile, garden)
  camera.layers.enable(1)
  camera.layers.enable(2)
  const spray = fountains(garden, light, mobile)
  const updateFans = waterFans(light)
  const updateAviary=birds(light)
  const updateBirds = egrets(light)
  const updateRice = rice(garden, light, mobile)
  const fishSchools=[garden.pond,garden.innerPond].filter(Boolean).map(pond=>school(light,pond))
  const updateFish=(camera,t)=>{for(const update of fishSchools)update(camera,t)}
  const updateTerrain = addTerrain(land, light)
  horizon(light)
  await stage('正在栽植花木')
  indexDecks(garden)
  const updateBanks = banks(garden, light, mobile)
  const updatePeonies = peonies(garden, light, mobile)
  const updateForest = forest(renderer, garden, light, mobile, atlas.botany,atlas.shoots,atlas.stand,atlas.cambium)
  await stage('正在建造殿阁与桥廊')
  const updateBuildings = scenery(garden, light, mobile)
  indexGround(garden)
  const updateMeadow=meadow(garden,light,mobile,atlas.wild)
  for(const image of [atlas.shoots,atlas.stand,atlas.cambium,atlas.wild])image.close?.()
  const nav = new Navigation(camera, garden, canvas)
  nav.boat = new Boat(garden, light)
  nav.pose(...at(first).eye)
  updateBuildings(camera.position, true)
  let resolution = 1
  function resize() {
    const w = Math.max(1, innerWidth),
      h = Math.max(1, innerHeight)
    const maxPixels = mobile ? 1440000 : 2650000
    const r = resolution * Math.min(devicePixelRatio, 1.65, Math.sqrt(maxPixels / (w * h)))
    renderer.setSize(Math.round(w * r), Math.round(h * r), false)
    light.resize(canvas.width, canvas.height)
    camera.aspect = w / h
    nav.resize()
  }
  resize()
  addEventListener('resize', resize)
  await stage('正在绘制游园地图')
  const ui = createUI(nav, garden, light)
  let moved = true,
    last = 0
  // Change resolution only after sustained pressure, never on the first
  // frame after loading a new district, switching tabs or opening a dialog.
  let elapsed = 0,
    samples = 0,
    healthy = 0
  function balance(delta) {
    if (nav.jumped || !nav.active || document.hidden || delta > 400) {
      elapsed = samples = healthy = 0
      return
    }
    elapsed += delta
    samples++
    if (elapsed < 2400 || samples < 12) return
    const fps = (1000 * samples) / elapsed,
      prev = resolution
    elapsed = samples = 0
    healthy = fps >= 52 ? healthy + 1 : 0
    if (fps < 27) resolution = Math.max(0.65, resolution - 0.12)
    if (healthy >= 3 && resolution < 1) {
      resolution = Math.min(1, resolution + 0.06)
      healthy = 0
    }
    if (resolution !== prev) resize()
  }
  function render(t) {
    if (stopped) return
    const delta = t - last
    if (last > 0 && !nav.active && delta < 99) {
      requestAnimationFrame(render)
      return
    }
    if (last > 0) balance(delta)
    const dt = Math.min(0.082, delta * 0.001)
    ui.update(t, dt)
    moved = nav.update(dt) || moved
    const cam = camera.position
    renderer.info.reset()
    nav.boat.place(nav, t * 0.001,renderer)
    spray(camera, canvas.height)
    updateFish(camera, t * 0.001)
    updateFans(cam, t * 0.001)
    updateAviary(cam,t*.001)
    updateBirds(cam, t * 0.001)
    updateRice(cam)
    const reedsChanged = updateBanks(cam,t*.001)
    const bedsChanged = updatePeonies(cam)
    const treesChanged = updateForest(cam,camera.fov) || reedsChanged || bedsChanged
    const dirty = updateBuildings(cam, nav.jumped,camera.fov) || treesChanged
    nav.jumped = false
    updateTerrain(cam)
    updateMeadow(cam)
    light.render(camera, t * 0.001, dirty, moved)
    ui.capture()
    moved = false
    requestAnimationFrame(render)
    last = t
  }
  render(0)
  if (stopped) return
  load.classList.add('ready')
  setTimeout(() => {
    if (!stopped) load.remove()
  }, 480)
  window.tour = {
    ui,
    go: ui.go,
    places,
    nav,
    camera,
    renderer,
    garden,
    light,
    pose(x, y, z, a, b, c, fov = 43) {
      nav.pose(x, y, z, a, b, c, fov)
      light.invalidate()
    },
    time: ui.time,
    stats() {
      return { ...renderer.info.render, mem: { ...renderer.info.memory }, t: last }
    },
  }
}
start().catch((e) => {
  if (stopped) return
  console.error(e)
  failed('园景加载未完成。请重新载入，或尝试使用新版浏览器。')
})
