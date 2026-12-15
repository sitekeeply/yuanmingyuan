import { Vector3 } from 'three'
import { at } from './places.js'

// Priority order keeps labels for the most recognisable landmarks at small
// sizes. The user can continue to fly or pick any patch of land in between.
const sights = [
  29, 1, 58, 47, 8, 32, 62, 17, 67, 13, 70, 39, 54, 46, 42, 63, 20, 3, 25, 38, 33, 34, 53, 44, 68, 10, 55, 56,
  35, 24, 41, 27, 9, 57, 4, 11, 43, 12, 36, 21, 18, 16, 69, 26, 51, 30, 40, 7, 52, 28, 49, 14, 15, 48, 5, 61,
  31, 59, 60, 19, 2, 37, 23, 22, 50, 64, 65, 66, 6, 45, 71,
]
export function aerialLabels(camera, go) {
  const container = document.getElementById('sights')
  const pins = sights.map((id) => {
    const p = at(id)
    const el = document.createElement('button')
    el.textContent = p.name
    el.type = 'button'
    el.title = '前往' + p.name
    el.onclick = () => go(id, true)
    el.hidden = true
    container.append(el)
    return { el, x: p.x, y: Math.max(p.eye[4], 5), z: p.z }
  })
  const point = new Vector3()
  let last = ''
  return (enabled) => {
    if (!enabled) {
      if (last) container.hidden = true
      last = ''
      return
    }
    container.hidden = false
    const a = camera.position,
      { x, y, z } = a,
      w = innerWidth,
      h = innerHeight
    const key = [w, h, x, y, z, camera.rotation.x, camera.rotation.y, camera.fov].join(',')
    if (last === key) return
    last = key
    camera.updateMatrixWorld()
    const small = w < 720 || h < 510
    const dx = small ? 89 : 106,
      dy = small ? 54 : 64
    const top = small ? 100 : 121,
      bottom = h - (w < 680 ? 218 : 120)
    const cap = Math.min(15, Math.max(5, Math.floor((w * h) / 63280)))
    const shown = []
    for (const pin of pins) {
      const el = pin.el
      point.set(pin.x, pin.y, pin.z).project(camera)
      const u = (w * (point.x + 1)) / 2,
        v = (h * (1 - point.y)) / 2
      if (
        point.z > 1 ||
        point.z < -1 ||
        u < dx * 0.57 ||
        u > w - dx * 0.57 ||
        v < top ||
        v > bottom ||
        shown.length >= cap ||
        shown.some(([x, z]) => Math.abs(u - x) < dx && Math.abs(v - z) < dy)
      ) {
        el.hidden = true
        continue
      }
      shown.push([u, v])
      el.hidden = false
      el.style.left = u.toFixed(2) + 'px'
      el.style.top = v.toFixed(2) + 'px'
    }
  }
}
