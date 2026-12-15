import { aerialLabels } from './overlook.js'
import { ParkMap } from './map.js'
import { places, first, at, closest, route } from './places.js'
import { icon, mountIcons } from './icons.js'
import { times } from './light.js'
import { max, clamp, hypot, cos, sin, smooth } from './math.js'
import { Soundscape } from './sound.js'

const el = (id) => document.getElementById(id)
const set = (id, txt) => (el(id).textContent = txt)
const off = (id, b) => (el(id).hidden = b)
const pressed = (id, b) => el(id).setAttribute('aria-pressed', String(b))
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
const css = (id, which, state) => el(id).classList.toggle(which, state)
const weather = ['dawn', 'day', 'dusk', 'moon']
function describe(p) {
  if (p.zone === 2) return ['长春园', '西洋楼']
  if (p.zone === 1) return ['长春园', p.id === 47 ? '西湖' : '园中景']
  if (p.zone === 3) return ['绮春园', p.id === 61 ? '宫门区' : p.id === 67 ? '东湖' : '园中景']
  if (p.id === 41 || p.id <= 2 || p.id === 40) return ['圆明园', '宫廷区']
  if (p.id >= 70) return ['圆明园', '坐石临流']
  if (p.id === 39) return ['圆明园', '后湖东畔']
  if (p.id === 44 || (p.id >= 29 && p.id <= 37)) return ['圆明园', '福海']
  if (p.id <= 12) return ['圆明园', '九洲']
  if (p.id === 13 || p.id === 15 || p.id === 16) return ['圆明园', '西部']
  return ['圆明园', '北部']
}
export function createUI(nav, garden, light) {
  mountIcons()
  const audio = new Soundscape()
  const state = { id: first, time: 1, hidden: false, playing: false }
  let toastTimer,
    leaveTimer,
    tourTime = 0,
    paused = false,
    currentModal = null
  let lastPlaceCheck = 0,
    lastBlock = 0,
    cut = 0,
    scheduled = null,
    nextShot = false
  const keepPoint = nav.p.clone()
  const map = new ParkMap(garden, nav, (id) => go(id, true), flyHere)
  const showLabels = aerialLabels(nav.camera, go)
  nav.descend = flyHere
  let high = false
  const dismissHint = () => css('hint', 'dismissed', true)
  function toast(text) {
    dismissHint()
    clearTimeout(toastTimer)
    set('notification', text)
    css('notification', 'show', true)
    toastTimer = setTimeout(() => css('notification', 'show', false), 2160)
  }
  function updateCaption(id, lock = true) {
    if (lock) keepPoint.copy(nav.p)
    else keepPoint.set(1e5, 0, 1e5)
    state.id = id
    if (nav.p.y > 205 && nav.mode === 'fly') {
      set('placeName', '三园鸟瞰')
      set('region', '圆明园')
      set('district', '全景')
      el('place').title = '打开三园舆图'
      el('place').setAttribute('aria-label', '打开三园舆图')
      return
    }
    const p = at(id),
      [area, district] = describe(p)
    set('placeName', p.name)
    set('region', area)
    set('district', district)
    el('place').title = '查看景点介绍'
    el('place').setAttribute('aria-label', '查看' + p.name + '介绍')
  }
  function syncModes() {
    const walk = nav.mode === 'walk'
    pressed('fly', nav.mode === 'fly')
    pressed('walk', walk)
    pressed('boat', nav.mode === 'boat')
    off('altitude', nav.mode !== 'fly')
  }
  function time(id) {
    state.time = id
    light.setTime(id)
    icon(el('weather'), weather[id])
    set('timeName', times[id].name)
    for (let item of document.querySelectorAll('[data-time]'))
      item.setAttribute('aria-pressed', String(id === Number(item.dataset.time)))
    pickTime(false)
  }
  function pickTime(open) {
    if (open) dismissHint()
    off('timePicker', !open)
    el('sun').setAttribute('aria-expanded', String(open))
  }
  function clean(hidden) {
    state.hidden = hidden
    dismissHint()
    pickTime(false)
    css('ui', 'hidden', hidden)
    off('restore', !hidden)
    if (hidden && matchMedia('(pointer:fine)').matches) {
      el('restore').style.opacity = '0'
      el('restore').style.pointerEvents = 'none'
      toast('按 H 或 Esc 恢复界面')
    } else {
      el('restore').style.opacity = ''
      el('restore').style.pointerEvents = ''
    }
  }
  function closeModal() {
    if (!currentModal) return
    map.close()
    currentModal.close()
    currentModal = null
    nav.active = true
    nav.canvas.focus({ preventScroll: true })
  }
  function modal(id) {
    closeModal()
    play(false)
    pickTime(false)
    dismissHint()
    nav.stop()
    currentModal = el(id)
    nav.active = false
    currentModal.showModal()
    currentModal.scrollTop = 0
    if (id === 'mapDialog') map.show(state.id)
  }
  function notes() {
    const p = at(state.id),
      parts = describe(p)
    set('noteArea', parts.join(' · ') + (p.id <= 40 ? '　 /　四十景 ' + String(p.id).padStart(2, '0') : ''))
    off('closer', !p.detail)
    if (p.detail) set('detailTitle', p.detail[0])
    const holder=el('otherViews')
    holder.replaceChildren()
    holder.hidden=!p.views.length
    for(const view of p.views){
      const button=document.createElement('button')
      const mark=document.createElement('i')
      button.textContent=view[0]
      icon(mark,'right')
      button.append(mark)
      button.onclick=()=>closer(view)
      holder.append(button)
    }
    set('noteTitle', p.name)
    set('noteBody', p.note)
    modal('notes')
  }
  function closer(view) {
    const site = at(state.id)
    if (!site.detail) return
    const [, eye, walk, hour] = view||site.detail
    closeModal()
    transition(() => {
      if(hour!=null)time(hour)
      nav.pose(...eye)
      if(walk==='boat'){
        const pitch=nav.pitch
        const fallback=nav.boat.board(nav)
        if(!fallback){
          nav.pitch=pitch
          nav.fov=eye[6]
          nav.resize()
          nav.orient()
        }
        toast(fallback?'已在福海登船':'向前划行 · 拖动环顾')
      }else if (walk) {
        nav.walk(site)
        nav.fov = eye[6]
        nav.resize()
      }
      syncModes()
      updateCaption(site.id)
      light.invalidate()
    }, true)
  }
  function transition(fn, animate) {
    if (cut) clearTimeout(cut)
    if (leaveTimer) clearTimeout(leaveTimer)
    scheduled = fn
    if (animate && !reduced) {
      nav.stop()
      css('fade', 'on', true)
      cut = setTimeout(() => {
        cut = 0
        scheduled?.()
        scheduled = null
        leaveTimer = setTimeout(() => css('fade', 'on', false), 36)
      }, 143)
    } else {
      cut = 0
      css('fade', 'on', false)
      fn()
      scheduled = null
    }
  }
  function go(id, animate = false, auto = false, keepWalk = false) {
    const p = at(id)
    if (!p) return
    if (!auto) play(false)
    closeModal()
    pickTime(false)
    dismissHint()
    transition(() => {
      nav.pose(...p.eye)
      if (keepWalk) nav.walk(p, true)
      syncModes()
      updateCaption(id)
      light.invalidate()
      if (auto) {
        tourTime = 0
        set('autoText', '精华导览　' + String(route.indexOf(id) + 1).padStart(2, '0') + ' / ' + route.length)
      }
    }, animate)
  }
  function overview() {
    closeModal()
    play(false)
    dismissHint()
    pickTime(false)
    transition(() => {
      // Look north over the three gardens. The next movement stays in
      // normal free flight, with the same world coordinates as the map.
      const y = clamp(1511 / nav.camera.aspect, 1348, 3377)
      nav.pose(1190, y, 1782, 1190, 0, 953, 78)
      syncModes()
      updateCaption(state.id)
      light.invalidate()
    }, true)
  }
  function flyHere(x, z) {
    closeModal()
    play(false)
    const p = closest(x, z)
    transition(() => {
      let a = nav.yaw
      nav.pose(x, Math.max(48, garden.terrain.height(x, z) + 36), z, x + 18 * sin(a), 0, z - 18 * cos(a), 51)
      syncModes()
      updateCaption(p.id, false)
      light.invalidate()
    }, true)
  }
  function mode(walk) {
    play(false)
    pickTime(false)
    dismissHint()
    if (nav.mode === (walk ? 'walk' : 'fly')) return
    if (walk) {
      let x = nav.p.x,
        z = nav.p.z,
        site = at(state.id)
      const atView = hypot(x - site.eye[0], z - site.eye[2]) < 1.5
      if (!nav.walk(site, atView)) {
        toast('附近没有可落脚的岸边，请换个位置')
        return
      }
      if (hypot(x - nav.p.x, z - nav.p.z) > 7.64)
        toast(atView ? '已到「' + site.name + '」漫步起点' : '已移到附近可落脚处')
    } else nav.fly()
    keepPoint.copy(nav.p)
    syncModes()
  }
  function stopPlayOnInput() {
    dismissHint()
    pickTime(false)
    if (state.playing || paused) play(false)
  }
  function play(on, pause = false) {
    if (!state.playing && !paused && !on) return
    const resume = paused && on
    if (!on && cut) {
      clearTimeout(cut)
      cut = 0
      scheduled = null
      css('fade', 'on', false)
    }
    paused = pause && state.playing && route.includes(state.id)
    state.playing = on
    pressed('guide', on)
    icon(el('guideIcon'), on ? 'pause' : 'play')
    set('guideLabel', on ? '暂停' : paused ? '继续' : '导览')
    el('guide').title = (on ? '暂停导览' : paused ? '继续导览' : '自动导览') + ' (G)'
    off('autoplay', !on && !paused)
    if (on && !resume) {
      el('autoLine').style.transform = 'scaleX(0)'
      let id = route.includes(state.id) ? state.id : route[0]
      go(id, id !== state.id, true)
    }
  }
  function stepScene(by) {
    if (state.playing) go(route[(route.indexOf(state.id) + by + route.length) % route.length], true, true)
    else go(((state.id - 1 + by + places.length) % places.length) + 1, true, false, nav.mode === 'walk')
  }
  async function full() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      toast('当前浏览器不支持全屏')
    }
  }
  if (!document.fullscreenEnabled) off('fullscreen', true)
  document.addEventListener('fullscreenchange', () => {
    let b = el('fullscreen'),
      on = !!document.fullscreenElement
    icon(b, on ? 'exit' : 'full')
    b.title = on ? '退出全屏 (F)' : '全屏 (F)'
    b.setAttribute('aria-label', on ? '退出全屏' : '全屏')
  })
  async function sound() {
    try {
      let on = await audio.toggle()
      pressed('audio', on)
      icon(el('audio'), on ? 'sound' : 'silent')
      const text = on ? '关闭环境声' : '开启环境声'
      el('audio').setAttribute('aria-label', text)
      el('audio').title = text
      toast(on ? '已开启风声、水声和鸟鸣' : '已关闭环境声')
    } catch {
      toast('当前浏览器无法开启环境声')
    }
  }
  function capture() {
    if (!nextShot) return
    nextShot = false
    const name = '圆明园·' + (high ? '三园鸟瞰' : at(state.id).name) + '·' + times[state.time].name + '.png'
    nav.canvas.toBlob((blob) => {
      if (!blob) {
        toast('画面未保存，请重试')
        return
      }
      const u = URL.createObjectURL(blob),
        a = document.createElement('a')
      a.href = u
      a.download = name
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(u), 30000)
      toast('已生成园景图片')
    }, 'image/png')
  }
  const commands = {
    home: () => go(first, true),
    help: () => modal('instructions'),
    fullscreen: full,
    audio: sound,
    capture: () => (nextShot = true),
    hide: () => clean(true),
    restore: () => clean(false),
    overview,
    map: () => modal('mapDialog'),
    place: () => (high ? modal('mapDialog') : notes()),
    closer,
    seeMap: () => modal('mapDialog'),
    returnView: () => go(state.id, true),
    prev: () => stepScene(-1),
    next: () => stepScene(1),
    boat: () => {
      if (nav.mode === 'boat') {
        nav.boat.faceBow(nav)
        toast('已望向船头')
        return
      }
      play(false)
      dismissHint()
      pickTime(false)
      const fallback = nav.boat.board(nav)
      syncModes()
      if (fallback) updateCaption(32)
      toast(fallback ? '已在福海登船 · 前后划行，左右转舵' : '前后划行 · 左右转舵 · 拖动环顾')
    },
    fly: () => mode(false),
    walk: () => mode(true),
    sun: () => pickTime(el('timePicker').hidden),
    guide: () => play(!state.playing, state.playing),
    exitGuide: () => play(false),
  }
  for (let [id, fn] of Object.entries(commands))
    el(id).onclick = () => {
      el(id).blur()
      fn()
    }
  el('speed').oninput = (e) => {
    nav.speed = Number(e.target.value)
    set('speedLabel', nav.speed.toFixed(1) + ' ×')
  }
  for (let b of document.querySelectorAll('[data-close]')) b.onclick = closeModal
  for (let b of document.querySelectorAll('[data-time]')) b.onclick = () => time(+b.dataset.time)
  for (let d of document.querySelectorAll('dialog')) {
    d.addEventListener('cancel', (e) => {
      e.preventDefault()
      closeModal()
    })
    d.addEventListener('click', (e) => {
      const r = d.getBoundingClientRect()
      if (
        e.target === d &&
        (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      )
        closeModal()
    })
  }
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#timePicker,#sun')) pickTime(false)
  })
  nav.gesture = stopPlayOnInput
  nav.blocked = () => {
    let t = performance.now()
    if (!lastBlock || t - lastBlock > 9000) {
      if (nav.mode === 'boat') toast('靠近岸边或桥墩，请转向或后退')
      else if (garden.terrain.distance(nav.p.x, nav.p.z) < 3) toast('前方临水，可切换飞行')
      lastBlock = t
    }
  }
  nav.hotkey = (e) => {
    if (e.code === 'Escape') {
      if (currentModal) closeModal()
      else if (state.hidden) clean(false)
      else if (!el('timePicker').hidden) pickTime(false)
      else if (state.playing || paused) play(false)
      else return false
      return true
    }
    if (currentModal) {
      if (e.code === 'KeyM' && map.open && e.target !== el('find')) {
        closeModal()
        return true
      }
      return false
    }
    const command = {
      KeyO: overview,
      KeyM: commands.map,
      KeyB: commands.boat,
      KeyV: () => mode(nav.mode !== 'walk'),
      KeyF: full,
      KeyT: () => time((state.time + 1) % 4),
      KeyR: e.shiftKey ? commands.home : commands.returnView,
      KeyG: commands.guide,
      KeyH: () => clean(!state.hidden),
      KeyP: commands.capture,
      Equal: () => nav.lens(.82),
      Minus: () => nav.lens(1/.82),
      NumpadAdd: () => nav.lens(.82),
      NumpadSubtract: () => nav.lens(1/.82),
      Digit0: () => nav.lens(0),
      BracketLeft: commands.prev,
      BracketRight: commands.next,
      Slash: commands.help,
    }
    if (!command[e.code]) return false
    command[e.code]()
    return true
  }
  // Separate pointer captures allow one thumb to steer and the other to look.
  const stick = el('stick'),
    knob = stick.firstElementChild
  let stickId = -1
  const release = () => {
    stickId = -1
    nav.stick.x = nav.stick.y = 0
    knob.style.transform = ''
  }
  function slide(e) {
    if (e.pointerId !== stickId) return
    const r = stick.getBoundingClientRect(),
      x = e.clientX - r.left - r.width * 0.5,
      y = e.clientY - r.top - r.height * 0.5
    const d = max(hypot(x, y), r.width * 0.339)
    nav.stick.x = x / d
    nav.stick.y = y / d
    knob.style.transform =
      'translate(' + (x / d) * r.width * 0.283 + 'px,' + (y / d) * r.width * 0.283 + 'px)'
  }
  stick.onpointerdown = (e) => {
    stopPlayOnInput()
    e.preventDefault()
    stick.setPointerCapture(e.pointerId)
    stickId = e.pointerId
    slide(e)
  }
  stick.onpointermove = slide
  stick.onpointercancel =
    stick.onpointerup =
    stick.onlostpointercapture =
      (e) => {
        if (e.pointerId === stickId) release()
      }
  nav.onrelease = release
  for (let id of ['higher', 'lower']) {
    let b = el(id)
    b.onpointerdown = (e) => {
      stopPlayOnInput()
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      nav.lift = id === 'higher' ? 1 : -1
    }
    b.onpointerup = b.onlostpointercapture = b.onpointercancel = () => (nav.lift = 0)
  }
  function update(t, dt) {
    if (state.playing && !cut && !document.hidden) {
      tourTime += dt
      let fraction = clamp(tourTime / 10.86)
      if (!reduced) nav.drift(at(state.id).eye, smooth(0, 1, fraction))
      el('autoLine').style.transform = 'scaleX(' + fraction + ')'
      if (fraction >= 1) stepScene(1)
    }
    const above = nav.mode === 'fly' && nav.p.y > 205
    if (above !== high) {
      high = above
      updateCaption(state.id, !high && hypot(keepPoint.x - nav.p.x, keepPoint.z - nav.p.z) < 43)
    }
    showLabels(above && !state.hidden && !currentModal)
    if (!above && !state.playing && !currentModal && t - lastPlaceCheck > 350) {
      lastPlaceCheck = t
      let { x, z } = nav.p
      if (hypot(keepPoint.x - x, keepPoint.z - z) > 43) {
        const p = closest(x, z),
          prev = at(state.id)
        if (p.id !== state.id && hypot(p.x - x, p.z - z) + 7 < hypot(prev.x - x, prev.z - z))
          updateCaption(p.id, false)
      }
    }
    if (!state.hidden) map.update(t)
    audio.update(nav.p, garden, state.time)
  }
  map.build()
  updateCaption(first)
  syncModes()
  setTimeout(dismissHint, 12600)
  return { state, map, go, mode, time, update, capture, play, close: closeModal, clean }
}
