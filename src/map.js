import { PI, TAU, mix, max, min, abs, round, hypot, clamp, random } from './math.js'
import { places, at, first, route } from './places.js'
import { spline } from './terrain.js'

const el = (id) => document.getElementById(id)
const WIDTH = 2560,
  HEIGHT = 1984,
  BORDER = 80
const font = '"Songti SC","Noto Serif CJK SC","STSong","SimSun",serif'

// Render a paper map directly from the terrain buffers. The minimap and the
// large pan-and-zoom view sample this single north-up image.
function mapBase(w) {
  const { land, alt, plan } = w.terrain,
    m = land.image.data,
    src = plan.getContext('2d').getImageData(0, 0, WIDTH, HEIGHT)
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const c = canvas.getContext('2d'),
    d = src.data,
    rng = random(9484)
  for (let i = 0, k = 0; i < alt.length; i++, k += 4) {
    const water = d[k] / 255,
      h = max(0, alt[i] - 1.55),
      a = (alt[i + WIDTH] || 0) - (alt[i - WIDTH] || 0) + (alt[i - 1] || 0) - (alt[i + 1] || 0)
    const noise = (rng() - 0.5) * 11
    let shade = noise + clamp(a * 7, -27, 29) - min(29, h * 1.951) + m[k] * 0.102
    const shore = 1 - m[k + 3] / 255
    d[k] = mix(221 + shade, 100 + 38 * shore + noise, water)
    d[k + 1] = mix(209 + shade * 0.864, 161 + 25 * shore + noise, water)
    d[k + 2] = mix(168 + shade * 0.877, 155 + 16 * shore + noise, water)
    d[k + 3] = 255
  }
  c.putImageData(src, 0, 0)
  c.translate(BORDER, BORDER)
  c.lineCap = c.lineJoin = 'round'
  for (let { x, z, size, planted, k } of w.foliage) {
    if (x < 0 || x > 2395 || z < 0 || z > 1785) continue
    let r = clamp(size * 2.84, 1.15, 5.11)
    c.fillStyle = k === 3 ? '#bf806c66' : planted ? '#49634388' : rng() > 0.5 ? '#65795165' : '#85965a73'
    c.beginPath()
    c.arc(x, z, r, 0, TAU)
    c.fill()
  }
  for (let { x, z, w: W, d: D, a } of w.pads) {
    if (W < 19 || D < 15) continue
    c.save()
    c.translate(x, z)
    c.rotate(-a)
    c.fillStyle = '#e8dbb956'
    c.fillRect(-W / 2, -D / 2, W, D)
    c.restore()
  }
  for (let { points, l } of w.paths) {
    spline(c, points, false)
    c.lineWidth = l + 0.97
    c.strokeStyle = '#a18c689e'
    c.stroke()
    c.lineWidth = l * 0.86
    c.strokeStyle = '#f5e7c5e8'
    c.stroke()
  }
  for (let { x, z, w: W, d: D, c: C, s: S, h } of w.blocks) {
    if (D > 1.4 || W < 3 || h < 0.38) continue
    c.lineWidth = h > 3 ? 0.99 : 0.71
    c.strokeStyle = h > 3 ? '#985e40cc' : '#69523c99'
    c.beginPath()
    c.moveTo(x - (C * W) / 2, z + (S * W) / 2)
    c.lineTo(x + (C * W) / 2, z - (S * W) / 2)
    c.stroke()
  }
  for (let { x, z, w: W, d: D, c: C, s: S, y } of w.platforms) {
    if (typeof y !== 'number' || min(W, D) < 6) continue
    c.save()
    c.translate(x, z)
    c.rotate(Math.atan2(-S, C))
    c.fillStyle = '#e4d5b7'
    c.strokeStyle = '#90805c'
    c.lineWidth = 0.85
    c.fillRect(-W * 0.5, -D * 0.5, W, D)
    c.strokeRect(-W * 0.5, -D * 0.5, W, D)
    c.restore()
  }
  for (let { points } of w.pools) {
    c.fillStyle = '#73a3a1'
    c.beginPath()
    for (let [x, z] of points) c.lineTo(x, z)
    c.closePath()
    c.fill()
  }
  for (let { x1, z1, x2, z2, w: W, wood } of w.edges) {
    c.beginPath()
    c.moveTo(x1, z1)
    c.lineTo(x2, z2)
    c.lineWidth = W + 1.93
    c.strokeStyle = '#83654b'
    c.stroke()
    c.lineWidth = W
    c.strokeStyle = wood ? '#c08a61' : '#fff3d1'
    c.stroke()
  }
  for (let { x, z, w: W, d: D, a, col } of w.roofs) {
    c.save()
    c.translate(x, z)
    c.rotate(-a)
    c.fillStyle = '#55432fa1'
    c.fillRect(0.91 - W / 2, 0.92 - D / 2, W + 1.18, D + 1.14)
    c.fillStyle = col === 0xe7a038 ? '#c78534' : col === 0x239377 ? '#54786c' : '#895c43'
    c.fillRect(-W / 2, -D / 2, W, D)
    c.fillStyle = '#f4ddb878'
    c.fillRect(-W / 2, -D / 2, W, D * 0.417)
    c.fillStyle = '#ecd491'
    c.fillRect(-W / 2, 0, W, min(1, D * 0.233))
    c.restore()
  }
  return canvas
}
function fit(canvas) {
  let rect = canvas.getBoundingClientRect(),
    dpr = min(2, devicePixelRatio)
  const w = round(rect.width),
    h = round(rect.height)
  if (!w || !h) return
  if (canvas.width !== round(w * dpr) || canvas.height !== round(h * dpr)) {
    canvas.width = round(w * dpr)
    canvas.height = round(h * dpr)
  }
  let c = canvas.getContext('2d')
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  c.clearRect(0, 0, w, h)
  return { c, w, h }
}
function arrow(c, x, y, yaw, r) {
  c.save()
  c.translate(x, y)
  c.rotate(yaw)
  let g = c.createRadialGradient(0, 0, 4, 0, 0, r * 4.7)
  g.addColorStop(0, '#b5371abb')
  g.addColorStop(1, '#bc341200')
  c.fillStyle = g
  c.beginPath()
  c.moveTo(0, 0)
  c.arc(0, 0, r * 4.7, -PI / 2 - 0.547, -PI / 2 + 0.547)
  c.closePath()
  c.fill()
  c.lineWidth = 2
  c.strokeStyle = '#fff5d7'
  c.fillStyle = '#c44428'
  c.lineJoin = 'round'
  c.shadowColor = '#3725147d'
  c.shadowBlur = 4
  c.shadowOffsetY = 1.6
  c.beginPath()
  c.moveTo(0, -r * 1.195)
  c.lineTo(r * 0.693, r * 0.746)
  c.lineTo(0, r * 0.438)
  c.lineTo(-r * 0.693, r * 0.746)
  c.closePath()
  c.fill()
  c.stroke()
  c.restore()
}
const featured = new Set(route)
const priorities = [58, 1, 29, 56, 3, 47, 32, 13, 67, 62, 54, 39, 8, 53, 17, 70, 71, 4, 10]
const rank = (id) => (featured.has(id) ? 20 - priorities.indexOf(id) : 0)
export class ParkMap {
  constructor(w, nav, jump, flyTo) {
    this.nav = nav
    this.jump = jump
    this.flyTo = flyTo
    this.world = w
    this.base = null
    this.mini = el('mini')
    this.canvas = el('atlas')
    this.zone = -1
    this.open = false
    this.markers = []
    this.selected = first
    this.hover = 0
    this.zoom = 1
    this.x = 1190
    this.z = 879
    this.last = 0
    this.bind()
  }
  build() {
    this.base = mapBase(this.world)
    this.update(0, true)
  }
  update(t, force = false) {
    if (!this.base) return
    if (
      !force &&
      (t - this.last < 73 ||
        (this.lastX === this.nav.p.x &&
          this.lastY === this.nav.p.z &&
          this.bearing === this.nav.yaw &&
          this.alt === this.nav.p.y))
    )
      return
    let c = this.mini.getContext('2d'),
      d = this.mini.width
    let { p, yaw } = this.nav
    this.last = t
    this.lastX = p.x
    this.lastY = p.z
    this.alt = p.y
    this.bearing = yaw
    const size = clamp(303 + p.y * 2.06, 294, 1814)
    c.clearRect(0, 0, d, d)
    c.fillStyle = '#d8cbab'
    c.fillRect(0, 0, d, d)
    c.imageSmoothingQuality = 'high'
    c.drawImage(this.base, BORDER + p.x - size / 2, BORDER + p.z - size / 2, size, size, 0, 0, d, d)
    let g = c.createRadialGradient(d / 2, d / 2, d * 0.23, d / 2, d / 2, d * 0.5)
    g.addColorStop(0, '#fff8dd00')
    g.addColorStop(0.85, '#5a482a10')
    g.addColorStop(1, '#3526165a')
    c.fillStyle = g
    c.fillRect(0, 0, d, d)
    c.save()
    c.scale(d / 142, d / 142)
    arrow(c, 71, 71, yaw, 11)
    c.restore()
  }
  show(id) {
    this.open = true
    this.zone = -1
    this.hover = 0
    this.selected = id
    el('find').value = ''
    this.list()
    this.home()
    requestAnimationFrame(() => {
      if (this.open) {
        this.draw()
        const item = el('list').querySelector('[aria-current=true]')
        if (item && !matchMedia('(max-width:760px)').matches) item.scrollIntoView({ block: 'center' })
      }
    })
  }
  close() {
    this.open = false
  }
  home() {
    this.x = 1190
    this.z = 892
    this.zoom = 1
    this.draw()
  }
  list() {
    this.hover = 0
    let query = el('find').value.trim()
    for (let b of el('tabs').children)
      b.setAttribute('aria-pressed', String(this.zone === Number(b.dataset.zone)))
    this.filtered = places.filter(
      (p) =>
        (!query || p.name.includes(query) || (/^\d+$/.test(query) && p.id === Number(query))) &&
        (this.zone === -1 || this.zone === p.zone),
    )
    el('list').replaceChildren(
      ...this.filtered.map((p) => {
        const b = document.createElement('button')
        b.type = 'button'
        b.dataset.place = p.id
        b.setAttribute('aria-current', this.selected === p.id ? 'true' : 'false')
        b.innerHTML = '<small>' + String(p.id).padStart(2, '0') + '</small>' + p.name
        b.onclick = () => this.jump(p.id)
        // A programmatic scroll to the selected site can put an unrelated
        // button under a stationary pointer. Only react to actual movement.
        const highlight = (id) => {
          if (this.hover === id) return
          this.hover = id
          this.draw()
        }
        b.onpointermove = (e) => {
          if (e.pointerType === 'mouse') highlight(p.id)
        }
        b.onfocus = () => {
          if (b.matches(':focus-visible')) highlight(p.id)
        }
        b.onpointerleave = b.onblur = () => highlight(0)
        return b
      }),
    )
    if (!this.filtered.length) el('list').innerHTML = '<p class="empty">没有找到这个景名</p>'
    el('count').textContent = this.filtered.length + ' 景'
    el('list').scrollTop = 0
  }
  select(zone) {
    this.zone = zone
    this.hover = 0
    el('find').value = ''
    this.list()
    const [x, z, zoom] = [
      [1190, 892, 1],
      [773, 621, 1.371],
      [1960, 540, 1.932],
      [1969, 171, 2.918],
      [1500, 1354, 2.064],
    ][zone + 1]
    this.x = x
    this.z = z
    this.zoom = zoom
    this.draw()
  }
  draw() {
    if (!this.open || !this.base) return
    const size = fit(this.canvas)
    if (!size) return
    const { c, w, h } = size
    let k = (this.k = this.zoom * min(w / 2510, h / 1921))
    this.x = clamp(this.x, -22, 2422)
    this.z = clamp(this.z, -18, 1817)
    const u = (this.u = w * 0.5 - this.x * k),
      v = (this.v = h * 0.5 - this.z * k)
    c.fillStyle = '#d7c9a8'
    c.fillRect(0, 0, w, h)
    c.imageSmoothingQuality = 'high'
    c.drawImage(this.base, u - BORDER * k, v - BORDER * k, WIDTH * k, HEIGHT * k)
    const mini = w < 549 || h < 400
    c.save()
    c.lineWidth = 0.9
    c.strokeStyle = '#8668465a'
    c.setLineDash([4, 7])
    for (let i = 0; i <= 2400; i += 400) {
      c.beginPath()
      c.moveTo(u + k * i, v - 24 * k)
      c.lineTo(u + k * i, v + 1800 * k)
      c.stroke()
    }
    c.restore()
    c.font = '600 ' + (mini ? 12 : 15) + 'px ' + font
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const lakes = []
    for (let [label, X, Z] of [
      ['福　海', 1236, 404],
      ['后 湖', 606, 840],
      ['前 湖', 585, 1042],
    ]) {
      if (k < 0.218 && X < 800) continue
      if (this.zoom < 1.21 && X < 800) continue
      c.fillStyle = '#123f47ba'
      c.fillText(label, u + X * k, v + Z * k)
      lakes.push({ x: u + X * k - 19, y: v + Z * k - 8, w: 38, h: 16 })
    }
    const pos = this.nav.p
    let marks = (this.markers = []),
      occupied = [
        { x: u + pos.x * k - 9, y: v + pos.z * k - 10, w: 18, h: 20 },
        ...lakes,
        { x: w - 55, y: 0, w: 55, h: 162 },
        { x: 0, y: 0, w: 40, h: 64 },
        { x: w / 2 - 90, y: h - 41, w: 180, h: 41 },
        { x: 0, y: h - 44, w: 68, h: 44 },
      ]
    c.lineWidth = 1.3
    c.font = '600 ' + (mini ? 12 : 13) + 'px ' + font
    const priority = (id) => (id === this.selected ? 100 : 0) + rank(id)
    let points = [...this.filtered].sort((a, b) => priority(b.id) - priority(a.id))
    const visible = points.filter(
      (p) => u + p.x * k > -4 && u + p.x * k < w + 4 && v + p.z * k > -4 && v + p.z * k < h + 4,
    )
    for (let p of visible) {
      const x = round(u + p.x * k),
        y = round(v + p.z * k)
      const r = p.id === this.selected ? 6 : featured.has(p.id) ? 4.44 : 3.41
      c.beginPath()
      c.arc(x, y, r, 0, TAU)
      c.fillStyle = p.id === this.selected ? '#c93921' : featured.has(p.id) ? '#925131' : '#345547'
      c.strokeStyle = '#fff3cd'
      c.fill()
      c.stroke()
      marks.push({ x, y, r, id: p.id })
    }
    // Place permanent captions first so hovering over a nearby dot cannot
    // reshuffle a label just as the visitor clicks it. Use a short leader in
    // the denser parts of the Western mansions and the palace district.
    const labelFor = (pt, floating = false) => {
      const { x, y, id } = pt,
        p = at(id),
        current = id === this.selected
      if (!floating && !current && k < 0.403 && this.zone === -1 && !featured.has(id) && !el('find').value)
        return
      const W = round(c.measureText(p.name).width) + 14,
        H = mini ? 20 : 22
      const dx = W * 0.5 + 9,
        dy = H * 0.5 + 9
      const positions = [
        [0, -dy],
        [0, dy],
        [dx, 0],
        [-dx, 0],
      ]
      if (!mini || current || floating || rank(id) > 9) {
        for (let j of [1, 2]) {
          for (let sign of [-1, 1])
            for (let side of [0, 1, -1]) {
              positions.push([side * W * 0.558, sign * (dy + H * j + 1)])
            }
        }
      }
      const fit = (X, Y) => X >= 3 && Y >= 4 && X + W <= w - 3 && Y + H <= h - 3
      const overlaps = (X, Y) =>
        occupied.some((q) => X < q.x + q.w + 4 && X + W + 4 > q.x && Y < q.y + q.h + 4 && Y + H + 4 > q.y)
      for (let [a, b] of positions) {
        let X = round(x + a - W * 0.5),
          Y = round(y + b - H * 0.5)
        if (!fit(X, Y) || overlaps(X, Y)) continue
        if (
          !floating &&
          marks.some(
            (q) =>
              q.id !== id && abs(q.x - X - W * 0.5) < W * 0.5 + 5 && abs(q.y - Y - H * 0.5) < H * 0.5 + 5,
          )
        )
          continue
        pt.label = { x: X, y: Y, w: W, h: H }
        occupied.push(pt.label)
        return
      }
      if (current || floating) {
        pt.label = {
          x: clamp(round(x - W * 0.5), 4, w - W - 4),
          y: clamp(round(y > H + 12 ? y - H - 9 : y + 9), 4, h - H - 4),
          w: W,
          h: H,
        }
        occupied.push(pt.label)
      }
    }
    for (const pt of marks) labelFor(pt)
    const focus = marks.find((p) => p.id === this.hover)
    if (focus && !focus.label) labelFor(focus, true)
    for (const { x, y, label: l } of marks)
      if (l) {
        const X = clamp(x, l.x + 5, l.x + l.w - 5),
          Y = clamp(y, l.y, l.y + l.h)
        if (hypot(x - X, y - Y) < 14) continue
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(X, Y)
        c.strokeStyle = '#fff0c9cc'
        c.lineWidth = 2.6
        c.stroke()
        c.strokeStyle = '#705427'
        c.lineWidth = 0.88
        c.stroke()
      }
    const drawLabel = (pt) => {
      if (!pt?.label) return
      const { x: X, y: Y, w: W, h: H } = pt.label,
        current = pt.id === this.selected
      const active = current || pt.id === this.hover
      c.beginPath()
      c.roundRect(X, Y, W, H, 3)
      c.fillStyle = current ? '#a53923' : active ? '#284d42' : '#faf0d4f5'
      c.strokeStyle = active ? '#fff6d5' : '#9c815cc9'
      c.lineWidth = 0.838
      c.fill()
      c.stroke()
      c.fillStyle = active ? '#fff5dc' : '#2f3a2e'
      c.fillText(at(pt.id).name, X + W * 0.5, Y + H * 0.5 + 0.62)
    }
    for (const pt of marks) if (pt !== focus) drawLabel(pt)
    drawLabel(focus)
    arrow(c, u + pos.x * k, v + pos.z * k, this.nav.yaw, mini ? 8.9 : 10.6)
    // The blue-green field represents water and the red wedge is the camera.
    const r = min(2.45, this.zoom)
    el('scale').style.width = round(k * (r > 1.8 ? 50 : 100)) + 'px'
    el('scale').dataset.unit = r > 1.8 ? '约 50 米' : '约 100 米'
    el('plus').disabled = this.zoom >= 8
    el('minus').disabled = this.zoom <= 1
  }
  zoomAt(x, y, scale) {
    let next = clamp(this.zoom * scale, 1, 8)
    const u = (x - this.u) / this.k,
      v = (y - this.v) / this.k
    this.x += (u - this.x) * (1 - this.zoom / next)
    this.z += (v - this.z) * (1 - this.zoom / next)
    this.zoom = next
    if (this.zoom === 1) {
      this.home()
      return
    }
    this.draw()
  }
  pick(x, y) {
    let id = 0,
      best = 17
    for (let pt of this.markers) {
      let d = hypot(pt.x - x, pt.y - y)
      if (d < best) {
        best = d
        id = pt.id
      }
    }
    if (best < 8) return id
    for (let pt of this.markers) {
      let l = pt.label
      if (l && x >= l.x && y >= l.y && x <= l.x + l.w && y <= l.y + l.h) return pt.id
    }
    return id
  }
  bind() {
    const canvas = this.canvas
    let points = new Map(),
      prev,
      lastClick
    const pos = (e) => {
      const r = canvas.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top]
    }
    const sample = () => {
      let [a, b] = points.values()
      return b ? [(a.x + b.x) / 2, (a.y + b.y) / 2, hypot(a.x - b.x, a.y - b.y)] : [a.x, a.y, 0]
    }
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId)
      let [x, y] = pos(e)
      points.set(e.pointerId, { x, y, startX: x, startY: y, moved: false })
      if (points.size > 1) for (let t of points.values()) t.moved = true
      prev = sample()
      canvas.style.cursor = 'grabbing'
    }
    canvas.onpointermove = (e) => {
      const [x, y] = pos(e),
        p = points.get(e.pointerId)
      if (!p) {
        const id = this.pick(x, y)
        if (id !== this.hover) {
          this.hover = id
          this.draw()
        }
        canvas.style.cursor = id ? 'pointer' : 'grab'
        return
      }
      p.x = x
      p.y = y
      if (hypot(p.startX - x, p.startY - y) > 4) p.moved = true
      const now = sample()
      if (p.moved) {
        this.x -= (now[0] - prev[0]) / this.k
        this.z -= (now[1] - prev[1]) / this.k
        if (prev[2] > 4 && now[2] > 4) this.zoomAt(now[0], now[1], now[2] / prev[2])
        else this.draw()
      }
      prev = now
    }
    canvas.onpointercancel =
      canvas.onlostpointercapture =
      canvas.onpointerup =
        (e) => {
          const p = points.get(e.pointerId)
          points.delete(e.pointerId)
          if (points.size) prev = sample()
          canvas.style.cursor = 'grab'
          if (!p || p.moved || e.type !== 'pointerup') return
          let [x, y] = pos(e),
            id = this.pick(x, y)
          if (id) {
            this.jump(id)
            lastClick = null
            return
          }
          if (lastClick && e.timeStamp - lastClick.t < 392 && hypot(x - lastClick.x, y - lastClick.y) < 17) {
            this.flyTo(clamp((x - this.u) / this.k, 0, 2398), clamp((y - this.v) / this.k, 0, 1798))
            lastClick = null
          } else lastClick = { x, y, t: e.timeStamp }
        }
    canvas.onpointerleave = () => {
      if (this.hover && !points.size) {
        this.hover = 0
        this.draw()
      }
    }
    canvas.onwheel = (e) => {
      e.preventDefault()
      this.zoomAt(...pos(e), Math.exp(-clamp(e.deltaY, -240, 240) * 0.00334))
    }
    el('find').oninput = () => {
      this.zone = -1
      this.list()
      this.home()
    }
    el('find').onkeydown = (e) => {
      if (e.key === 'Enter' && this.filtered.length) this.jump(this.filtered[0].id)
    }
    el('plus').onclick = el('minus').onclick = (e) =>
      this.zoomAt(
        canvas.clientWidth / 2,
        canvas.clientHeight / 2,
        e.currentTarget.id === 'plus' ? 1.54 : 1 / 1.54,
      )
    el('fit').onclick = () => {
      this.select(-1)
    }
    el('locate').onclick = () => {
      this.x = this.nav.p.x
      this.z = this.nav.p.z
      this.zone = -1
      el('find').value = ''
      this.list()
      this.zoom = 3.42
      this.draw()
    }
    for (let b of el('tabs').children) b.onclick = () => this.select(Number(b.dataset.zone))
    window.addEventListener('resize', () => this.draw())
    new ResizeObserver(() => this.draw()).observe(canvas)
  }
}
