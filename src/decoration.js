import {paintGlyph} from './inscriptions.js'
import { PI, TAU, n2, random, abs } from './math.js'
import * as S from './surfaces.js'

// Corner ornament, the square blessing and the calligraphy panels. The
// couplet follows the text transcribed in Rixia Jiuwen Kao.
export function decoration(b, save, rect, frame, dot, flow, star) {
  const gold = '#eac16c',
    dark = '#523125',
    ink = '#10384a'
  const ring = (x, y, r, c, w = 2) => {
    b.beginPath()
    b.arc(x, y, r, 0, TAU)
    b.strokeStyle = c
    b.lineWidth = w
    b.stroke()
  }
  const rosette = (x, y, r, n = 16) => {
    for (let i = 0; i < n; i++) {
      b.save()
      b.translate(x, y)
      b.rotate((i * TAU) / n)
      b.beginPath()
      b.moveTo(0, -r * 0.352)
      b.bezierCurveTo(-r * 0.28, -r * 0.6, -r * 0.087, -r * 0.839, 0, -r)
      b.bezierCurveTo(r * 0.113, -r * 0.837, r * 0.217, -r * 0.55, 0, -r * 0.352)
      b.closePath()
      b.fillStyle = i % 2 ? '#bd7537' : '#d39547'
      b.fill()
      b.lineWidth = r * 0.027
      b.strokeStyle = '#ffdb82'
      b.stroke()
      ring(0, -r * 0.632, r * 0.069, dark, r * 0.026)
      b.restore()
    }
    dot(x, y, r * 0.38, dark)
    ring(x, y, r * 0.376, gold, r * 0.053)
    star(x, y, r * 0.327, 7, gold, r * 0.034)
  }
  const meander = (x, y, w, h) => {
    const dx = w / 6,
      dy = h / 4
    flow(
      gold,
      2,
      x,
      y + h,
      x + 5 * dx,
      y + h,
      x + 5 * dx,
      y,
      x + dx,
      y,
      x + dx,
      y + 3 * dy,
      x + 4 * dx,
      y + 3 * dy,
      x + 4 * dx,
      y + dy,
      x + 2 * dx,
      y + dy,
      x + 2 * dx,
      y + 2 * dy,
      x + 3 * dx,
      y + 2 * dy,
    )
  }
  const border = () => {
    frame(dark, 10, 3, 3, 506, 506)
    frame(gold, 5, 10, 10, 492, 492)
    frame('#edc978', 2, 17, 17, 478, 478)
    for (let j = 0; j < 4; j++) {
      b.save()
      b.translate(256, 256)
      b.rotate((j * PI) / 2)
      for (let i = 0; i < 12; i++) meander(-223 + i * 37, -233, 37, 24)
      b.restore()
    }
    frame(gold, 3.5, 54, 54, 404, 404)
  }
  rect('#12364c')
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      star(i * 128 + 64, j * 128 + 64, 49, 6, '#255e69', 6)
    }
  border()
  b.save()
  b.scale(1, 3.5)
  b.fillStyle = gold
  b.font = '105px Brush'
  b.textAlign = 'center'
  b.textBaseline = 'middle'
  ;[...'明光大正'].forEach((c, i) => b.fillText(c, 102 + i * 103, 71))
  b.restore()
  save(S.Decree, 11)
  rect('#531e18')
  // Two panels, at opposite sides of the screen.
  for (let i = 0; i < 2; i++) {
    const a = 256 * i
    rect('#172e31', a + 4, 2, 248, 508)
    frame(gold, 2.5, a + 11, 6, 234, 500)
    frame('#af8551', 1.5, a + 21, 11, 214, 490)
    b.save()
    b.translate(a + 128, 0)
    b.scale(3.61, 1)
    b.font = '47px Brush'
    b.fillStyle = '#efcb82'
    b.textBaseline = 'middle'
    b.textAlign = 'center'
    ;[...(i ? '心天之心而宵衣旰食' : '樂民之樂以和性怡情')].forEach((c, j) => paintGlyph(b,c,0,47+j*51.7,49))
    b.restore()
  }
  save(S.Couplet, 10)
  rect('#662517')
  for (let j = 0; j < 11; j++)
    for (let i = 0; i < 10; i++) {
      let x = i * 55 + (j % 2) * 26,
        y = j * 54
      ring(x, y, 19, '#ac5730', 1)
      star(x, y, 19, 5, '#ae6035', 1.884)
    }
  border()
  for (let s of [-1, 1]) for (let t of [-1, 1]) rosette(256 + 146 * s, 256 + 146 * t, 41, 8)
  dot(256, 256, 149, '#8b3117')
  ring(256, 256, 149, gold, 7)
  ring(256, 256, 133, gold, 3)
  b.font = '215px Brush'
  b.fillStyle = gold
  b.textBaseline = 'middle'
  b.textAlign = 'center'
  b.fillText('福', 253, 257)
  save(S.Brocade, 17)
}
