// Exercise the actual offline deliverable through a browser with HTTP disabled.
// Use CHROME_PATH for Chromium installations outside the default channel.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const file = new URL('../index.html', import.meta.url).href
const errors = []
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
async function open(mobile = false) {
  const page = await browser.newPage({
    offline: true,
    viewport: mobile ? { width: 390, height: 844 } : { width: 1180, height: 740 },
    hasTouch: mobile,
    isMobile: mobile,
    deviceScaleFactor: mobile ? 2 : 1,
  })
  page.setDefaultTimeout(25000)
  page.on('pageerror', (err) => errors.push(String(err)))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text().slice(0, 300))
  })
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) errors.push('External request ' + req.url())
  })
  await page.goto(file)
  await page.waitForFunction(() => window.tour && !document.querySelector('#loading'))
  assert.equal(await page.evaluate(() => tour.renderer.getContext() instanceof WebGL2RenderingContext), true)
  return page
}
async function geometryChecks(page) {
  let result = await page.evaluate(() => {
    const { garden: g, nav: n, places } = tour
    const blocked = []
    for (const edge of g.edges) {
      let { x1, z1, x2, z2 } = edge,
        l = Math.hypot(x2 - x1, z2 - z1)
      // Include both abutments and every step along the centre of the
      // span, including a metre of headroom on the approach at either end.
      const steps = Math.ceil(l / 0.15),
        extra = Math.ceil(steps / l)
      let prev = null
      for (let i = -extra; i <= steps + extra; i++) {
        const t = i / steps,
          x = x1 + (x2 - x1) * t,
          z = z1 + (z2 - z1) * t,
          h = n.foot(x, z)
        if (h === null || (prev !== null && Math.abs(h - prev) > 0.44)) {
          blocked.push([x, z])
          break
        }
        prev = h
      }
    }
    const sites = places
      .filter((s) => {
        let [x, y, z] = s.eye
        return (
          g.terrain.height(x, z) > y - 0.61 || g.solid(x, z, y, 0.109) || !n.landing(s.walk[0], s.walk[1], 17)
        )
      })
      .map((s) => s.name)
    // Reuse navigation collision queries to flood the real maze from its
    // central stone pavilion. All four external gates must be reachable.
    const maze = g.maze,
      step = 0.126,
      W = 525,
      H = 780,
      heights = new Float32Array(W * H).fill(-99)
    const idx = (x, z) => Math.round(x / step) + 262 + W * (Math.round(z / step) + 458)
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const u=(i-262)*step, v=(j-458)*step
      if (Math.abs(u)>maze.width-.17 && Math.abs(v)>1.033) continue
      if ((v<maze.north+.16 || v>maze.south-.16) && Math.abs(u)>1.033) continue
      const h=n.foot(maze.x+u,maze.z+v)
      if(h!==null)heights[i+W*j]=h
    }
    const queue=[idx(0,0)],seen=new Uint8Array(W*H)
    seen[queue[0]]=1
    for(let k of queue){
      for(const j of [k-W,k-1,k+W,k+1]){
        if(j<0||j>=W*H||seen[j]||Math.abs(j%W-k%W)>1||Math.abs(heights[j]-heights[k])>.417)continue
        seen[j]=1
        queue.push(j)
      }
    }
    const gates=[[0,maze.south+3.95],[maze.width+2.54,0],[0,maze.north-2.06],[-maze.width-2.54,0]].filter(([x,z])=>seen[idx(x,z)])
    const stroll = (id, dir, meters) => {
      const scene = places[id - 1]
      n.pose(...scene.eye)
      if (!n.walk(scene, true)) return 0
      const x = n.p.x,
        z = n.p.z
      for (let t = 0; t < meters; t += 0.13) n.translate(0.13 * Math.sin(dir), 0, -0.13 * Math.cos(dir), 0.03)
      return Math.hypot(n.p.x - x, n.p.z - z)
    }
    // The central doorway is open. The side leaves and pillars are solid.
    const gate = [
      [600, 1189],
      [609.76, 1189],
      [602.0104, 1193.755],
      [724, 968],
    ].map(([x, z]) => n.foot(x, z) !== null)
    const court = stroll(41, 0, 104),
      bridge = stroll(39, Math.PI / 2, 108),
      fanghu = stroll(29, 0, 60)
    const shrine = stroll(17, 0, 216),
      fans = stroll(22, 0, 24)
    // Walk through the town gates, over the east bridge and up the steps
    // into the opera house. This exposes misplaced pillars and door swings.
    const route = [
      [832, 410],
      [832, 418],
      [835.059, 436],
      [835.059, 474],
      [835.059, 510],
      [835.059, 549.02],
      [879, 549.02],
      [867, 549.02],
      [867, 566.832],
      [879.78, 566.832],
    ]
    n.pose(832, 3.13, 410, 832, 4, 420, 60)
    n.walk(places[42])
    const missed = []
    for (const [x, z] of route) {
      const dx = x - n.p.x,
        dz = z - n.p.z,
        N = Math.ceil(Math.hypot(dx, dz) / 0.123)
      for (let j = 0; j < N; j++) n.translate(dx / N, 0, dz / N, 0.034)
      if (Math.hypot(x - n.p.x, z - n.p.z) > 0.21) missed.push([x, z, n.p.x, n.p.z])
    }
    let stage = n.p.y
    tour.go(29)
    return {
      blocked,
      sites,
      gate,
      gates: gates.length,
      court,
      bridge,
      fanghu,
      shrine,
      fans,
      missed,
      stage,
      bridges: g.edges.length,
      points: places.length,
    }
  })
  assert.deepEqual(result.blocked, [], 'Bridge decks and abutments')
  assert.deepEqual(result.gate, [true, false, false, true], 'Gate leaves, columns and moon gate')
  assert.deepEqual(result.sites, [], 'Camera clearance and walking entrances')
  assert.equal(result.gates, 4, 'Maze connectivity')
  assert.deepEqual(result.missed, [], 'Market and opera house walking route')
  assert.ok(result.stage > 4.3 && result.shrine > 215 && result.fans > 23, JSON.stringify(result))
  assert.ok(result.court > 102 && result.bridge > 107 && result.fanghu > 58, JSON.stringify(result))
  console.log('Walking and maze checks passed', result.points, 'places,', result.bridges, 'bridge spans')
}
async function motionChecks(page) {
  const get = () => page.evaluate(() => tour.camera.position.toArray())
  const hold = async (key) => {
    await page.keyboard.down(key)
    await page.waitForTimeout(410)
    await page.keyboard.up(key)
    await page.waitForTimeout(160)
  }
  await page.keyboard.press('r')
  await page.waitForTimeout(422)
  const start = await get()
  await hold('w')
  assert.ok((await get())[2] < start[2] - 1.1)
  await hold('e')
  assert.ok((await get())[1] > start[1] + 1)
  const yaw = await page.evaluate(() => tour.nav.yaw)
  await page.mouse.move(460, 343)
  await page.mouse.down()
  await page.mouse.move(695, 389, { steps: 9 })
  await page.mouse.up()
  assert.ok(Math.abs((await page.evaluate(() => tour.nav.yaw)) - yaw) > 0.13)
  await page.mouse.wheel(0, -119)
  await page.click('#walk')
  assert.equal(await page.evaluate(() => tour.nav.mode), 'walk')
  assert.ok(await page.evaluate(() => tour.garden.floor(tour.nav.p.x, tour.nav.p.z) !== null))
  await page.click('#fly')
  await page.click('#home')
  await page.waitForTimeout(620)
  await page.click('#boat')
  const p = await get()
  const heading=await page.evaluate(()=>tour.nav.yaw)
  assert.equal(await page.evaluate(() => tour.nav.mode), 'boat')
  // Watching the shoreline should leave the bow pointed up the channel.
  await page.mouse.move(740,322)
  await page.mouse.down()
  await page.mouse.move(383,335,{steps:7})
  await page.mouse.up()
  assert.ok(await page.evaluate(()=>Math.abs(tour.nav.yaw-tour.nav.boat.heading))>.327)
  assert.equal(await page.evaluate(()=>tour.nav.boat.heading),heading)
  await page.keyboard.press('b')
  assert.equal(await page.evaluate(()=>tour.nav.yaw),heading)
  await hold('w')
  await hold('d')
  // Board in the site's visible heading or the nearest clear channel.
  const end=await get()
  const travel=(end[0]-p[0])*Math.sin(heading)-(end[2]-p[2])*Math.cos(heading)
  assert.ok(travel>.74,'Insufficient forward travel '+travel)
  assert.ok(await page.evaluate(()=>tour.nav.yaw)>heading+.113,'Boat did not turn to starboard')
  assert.ok(await page.evaluate(() => tour.nav.boat.clear(tour.nav.p.x, tour.nav.p.z)))
  await page.click('#fly')
  await page.keyboard.press('h')
  assert.equal(await page.locator('#ui').isVisible(), false)
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('#ui').isVisible(), true)
  console.log('Keyboard, pointer, walking, flying and boating passed')
}
async function mapChecks(page) {
  await page.keyboard.press('m')
  assert.equal(await page.locator('#list button').count(), 71)
  await page.click('[data-zone="2"]')
  assert.equal(await page.locator('#list button').count(), 8)
  await page.click('#plus')
  assert.ok(await page.evaluate(() => tour.ui.map.zoom > 3))
  await page.fill('#find', '海晏')
  assert.equal(await page.locator('#list button').count(), 1)
  await page.press('#find', 'Enter')
  await page.waitForFunction(() => tour.ui.state.id === 56)
  await page.click('#place')
  assert.match(await page.textContent('#noteBody'), /生肖/)
  await page.click('#seeMap')
  await page.click('#fit')
  let pt = await page.evaluate(() => {
    const p = tour.ui.map.markers.find((m) => m.id === 47)
    return { x: p.x, y: p.y }
  })
  await page.locator('#atlas').click({ position: pt })
  await page.waitForFunction(() => tour.ui.state.id === 47)
  await page.click('#guide')
  assert.ok(await page.evaluate(() => tour.ui.state.playing))
  await page.waitForFunction(() => document.getElementById('autoLine').getBoundingClientRect().width > 3)
  await page.keyboard.press('g')
  const progress = () =>
    page.evaluate(() => [
      document.getElementById('autoLine').getBoundingClientRect().width,
      document.getElementById('guideLabel').textContent,
      ...tour.nav.p.toArray(),
    ])
  const paused = await progress()
  assert.equal(paused[1], '继续')
  await page.waitForTimeout(367)
  assert.deepEqual(await progress(), paused, 'Guide moved while paused')
  await page.click('#guide')
  await page.waitForFunction(
    (w) => document.getElementById('autoLine').getBoundingClientRect().width > w,
    paused[0],
  )
  const resumed = await progress()
  assert.equal(resumed[1], '暂停')
  assert.ok(resumed[0] > paused[0] && resumed[0] - paused[0] < 14, 'Guide resumed at the wrong position')
  await page.keyboard.press('w')
  assert.ok(await page.evaluate(() => !tour.ui.state.playing))
  await page.click('#help')
  await page.locator('summary').click()
  assert.match(await page.locator('details').innerText(), /推演/)
  await page.keyboard.press('Escape')
  await page.click('#audio')
  assert.equal(await page.getAttribute('#audio', 'aria-pressed'), 'true')
  await page.click('#audio')
  await page.click('#prev')
  await page.waitForFunction(() => tour.ui.state.id === 46)
  await page.click('#next')
  await page.waitForFunction(() => tour.ui.state.id === 47)
  const colours = []
  for (const t of [1, 2, 3, 0]) {
    await page.click('#sun')
    await page.click('[data-time="' + t + '"]')
    await page.waitForTimeout(230)
    const thumb = await sharp(await page.screenshot())
      .resize(16, 16)
      .greyscale()
      .raw()
      .toBuffer()
    colours.push(thumb.reduce((a, b) => a + b, 0) / thumb.length)
  }
  assert.ok(colours[0] > colours[2] + 32, 'Day and night must differ visibly')
  const when = page.waitForEvent('download')
  await page.click('#capture')
  const image = await when
  assert.match(image.suggestedFilename(), /海岳开襟.*晨曦.*png/)
  const data = await sharp(await image.path()).metadata()
  assert.ok(data.width >= 1150 && data.height >= 700)
  console.log('Map filters, scene changes, light presets, audio and PNG download passed')
}
async function checkViews(page) {
  await page.evaluate(() => tour.time(1))
  const count = await page.evaluate(() => tour.places.length)
  const seen = []
  for (let i = 1; i <= count; i++) {
    let result = await page.evaluate(async (id) => {
      tour.go(id)
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const { camera, renderer, nav } = tour,
        gl = renderer.getContext()
      return [
        tour.ui.state.id,
        camera.position.toArray().every(Number.isFinite),
        renderer.info.render.triangles,
        gl.isContextLost(),
        nav.mode,
      ]
    }, i)
    assert.deepEqual([result[0], result[1], result[3], result[4]], [i, true, false, 'fly'])
    assert.ok(result[2] > 2000, 'Geometry missing at ' + i)
    seen.push(result[2])
  }
  console.log('Rendered all', seen.length, 'viewpoints offline')
}
async function viewDetails(page) {
  // Each additional view is opened through the same control as the visitor.
  const views = await page.evaluate(() =>
    tour.places.filter((p) => p.detail).map(({ id, detail }) => [id, detail]),
  )
  for (let [id, [name, eye, walk]] of views) {
    await page.evaluate((id) => tour.go(id), id)
    await page.click('#place')
    assert.equal(await page.textContent('#detailTitle'), name)
    await page.click('#closer')
    await page.waitForFunction(
      ([x, z]) => Math.hypot(tour.nav.p.x - x, tour.nav.p.z - z) < 0.75,
      [eye[0], eye[2]],
    )
    const state = await page.evaluate(async () => {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      const { ui, nav: n, garden: g, renderer } = tour,
        { x, y, z } = n.p
      return [
        ui.state.id,
        n.mode,
        g.solid(x, z, y, 0.1),
        g.terrain.height(x, z) > y - 0.52,
        renderer.info.render.triangles > 2000,
        renderer.getContext().isContextLost(),
      ]
    })
    assert.deepEqual(state, [id, walk ? 'walk' : 'fly', false, false, true, false], name)
  }
  console.log('Rendered all', views.length, 'secondary views and checked their entrances')
}
async function aerialChecks(p, touch = false) {
  const command = (sel) => (touch ? p.tap(sel) : p.click(sel))
  await command('#map')
  await command('#overview')
  await p.waitForFunction(() => tour.camera.position.y > 1200 && !document.getElementById('sights').hidden)
  assert.equal(await p.textContent('#placeName'), '三园鸟瞰')
  assert.equal(await p.evaluate(() => tour.nav.mode), 'fly')
  assert.ok((await p.locator('#sights button:visible').count()) >= 3)
  const pin = p.locator('#sights button:visible').first()
  const name = await pin.textContent()
  if (touch) await pin.tap()
  else await pin.click()
  await p.waitForFunction(
    (name) => document.getElementById('placeName').textContent === name && tour.nav.p.y < 110,
    name,
  )
  if (touch) return
  await p.keyboard.press('o')
  await p.waitForFunction(() => tour.camera.position.y > 1200 && !document.getElementById('sights').hidden)
  const target = await p.evaluate(() => {
    const el = document.getElementById('scene')
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 10; i++) {
        const x = innerWidth * (0.4 + 0.023 * i),
          y = innerHeight * (0.4 + 0.023 * j)
        if (document.elementFromPoint(x, y) !== el) continue
        const d = tour.nav.ray(x, y),
          q = d.multiplyScalar(-tour.nav.p.y / d.y).add(tour.nav.p)
        return [x, y, q.x, q.z]
      }
  })
  assert.ok(target)
  await p.mouse.dblclick(target[0], target[1])
  await p.waitForFunction(() => tour.nav.p.y < 80)
  const [x, y, z] = await p.evaluate(() => tour.nav.p.toArray())
  assert.ok(y >= 47 && Math.hypot(x - target[2], z - target[3]) < 5, 'Aerial ground picking')
  console.log('Aerial labels and descent at an arbitrary location passed')
}
async function touchChecks() {
  const p = await open(true)
  const session = await p.context().newCDPSession(p)
  const gesture = (type, points) => session.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  const start = await p.evaluate(() => [tour.nav.p.toArray(), tour.nav.yaw])
  const s = await p.locator('#stick').boundingBox(),
    x = s.x + s.width / 2,
    y = s.y + s.height / 2
  await gesture('touchStart', [{ x, y, id: 1 }])
  await gesture('touchMove', [{ x, y: y - 32, id: 1 }])
  await p.waitForTimeout(438)
  await gesture('touchEnd', [])
  await gesture('touchStart', [{ x: 145, y: 305, id: 2 }])
  await gesture('touchMove', [{ x: 242, y: 330, id: 2 }])
  await gesture('touchEnd', [])
  await p.waitForTimeout(163)
  let end = await p.evaluate(() => [tour.nav.p.toArray(), tour.nav.yaw])
  assert.ok(end[0][2] < start[0][2] - 1.13, 'Virtual joystick')
  assert.ok(Math.abs(start[1] - end[1]) > 0.065, 'Touch rotation')
  await aerialChecks(p, true)
  await p.tap('#map')
  await p.tap('[data-zone="3"]')
  await p.tap('[data-place="62"]')
  await p.waitForFunction(() => tour.ui.state.id === 62)
  await p.tap('#walk')
  assert.equal(await p.evaluate(() => tour.nav.mode), 'walk')
  await p.tap('#boat')
  assert.equal(await p.evaluate(() => tour.nav.mode), 'boat')
  await p.setViewportSize({ width: 844, height: 390 })
  await p.waitForFunction(() => tour.camera.aspect > 2)
  await p.tap('#fly')
  await p.close()
  console.log('Portrait, landscape, touch steering and touch map passed')
}
async function unavailableChecks() {
  const p = await browser.newPage({ offline: true })
  p.on('pageerror', (e) => errors.push(String(e)))
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : get.call(this, kind, ...args)
    }
  })
  await p.goto(file)
  assert.match(await p.textContent('#status'), /WebGL 2/)
  assert.ok(await p.isVisible('#retry'))
  await p.close()
  console.log('WebGL failure message and retry control passed')
}
try {
  const page = await open()
  await geometryChecks(page)
  await motionChecks(page)
  await mapChecks(page)
  await aerialChecks(page)
  await checkViews(page)
  await viewDetails(page)
  await page.close()
  await touchChecks()
  await unavailableChecks()
  assert.deepEqual(errors, [])
  console.log('All browser checks passed')
} finally {
  if (errors.length) console.error(errors.slice(0, 5))
  await browser.close()
}
