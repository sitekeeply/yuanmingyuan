import { clamp, random, hypot, min } from './math.js'

// No autoplay or downloaded recordings. Filtered wind, softly modulated
// water noise, and occasional short chirps are synthesised in Web Audio.
export class Soundscape {
  constructor() {
    this.enabled = false
    this.random = random(771)
    this.time = 1
    document.addEventListener('visibilitychange', () => {
      if (!this.audio || !this.enabled) return
      if (document.hidden) this.audio.suspend()
      else this.audio.resume().catch(() => {})
    })
  }
  setup() {
    const Audio = window.AudioContext || window.webkitAudioContext
    const c = (this.audio = new Audio())
    const out = (this.out = c.createGain())
    out.gain.value = 0
    out.connect(c.destination)
    const noise = (type, hz, q, vol, frequency) => {
      const sound = c.createBuffer(2, Math.floor(c.sampleRate * 3.721), c.sampleRate)
      for (let ch = 0; ch < 2; ch++) {
        let data = sound.getChannelData(ch)
        for (let i = 0; i < data.length; i++) data[i] = this.random() * 2 - 1
      }
      const src = c.createBufferSource(),
        filter = c.createBiquadFilter(),
        gain = c.createGain(),
        lfo = c.createOscillator(),
        amp = c.createGain()
      src.buffer = sound
      src.loop = true
      src.connect(filter)
      filter.type = type
      filter.frequency.value = hz
      filter.Q.value = q
      filter.connect(gain)
      gain.gain.value = vol
      gain.connect(out)
      lfo.type = 'sine'
      lfo.frequency.value = frequency
      amp.gain.value = hz * 0.248
      lfo.connect(amp)
      amp.connect(filter.frequency)
      src.start()
      lfo.start()
      return gain.gain
    }
    this.wind = noise('lowpass', 436, 0.663, 0.113, 0.136)
    this.ripple = noise('bandpass', 1412, 0.842, 0.047, 0.353)
    this.spray = noise('bandpass', 3360, 0.718, 0.014, 0.173)
    this.next = c.currentTime + 0.186
  }
  async toggle() {
    if (!this.audio) this.setup()
    let c = this.audio
    if (!this.enabled) await c.resume()
    this.enabled = !this.enabled
    this.out.gain.setTargetAtTime(this.enabled ? 0.573 : 0, c.currentTime, 0.124)
    if (!this.enabled)
      setTimeout(() => {
        if (!this.enabled) c.suspend()
      }, 750)
    return this.enabled
  }
  sing() {
    let r = this.random,
      c = this.audio,
      t = c.currentTime
    let n = this.time === 3 ? 2 : 2 + Math.floor(r() * 3)
    let f = this.time === 3 ? 3490 : 1620 + r() * 850,
      pos = r() * 1.41 - 0.705
    for (let i = 0; i < n; i++) {
      const o = c.createOscillator(),
        g = c.createGain(),
        pan = c.createStereoPanner()
      const d = 0.092 + r() * 0.12,
        k = f * (0.914 + r() * 0.32)
      o.type = 'sine'
      o.frequency.setValueAtTime(k, t)
      o.frequency.exponentialRampToValueAtTime(
        k * (this.time === 3 ? 1.047 : 1.25 + r() * 0.35),
        t + d * 0.454,
      )
      o.frequency.exponentialRampToValueAtTime(k * (0.868 + r() * 0.168), t + d)
      g.gain.setValueAtTime(0.00003, t)
      g.gain.exponentialRampToValueAtTime(0.008 + r() * 0.01, t + d * 0.178)
      g.gain.exponentialRampToValueAtTime(0.00003, t + d)
      pan.pan.value = pos
      o.connect(g)
      g.connect(pan)
      pan.connect(this.out)
      o.start(t)
      o.stop(t + d + 0.03)
      t += d + 0.047 + r() * 0.08
    }
    this.next = t + 2.86 + r() * 8.73
  }
  update(p, w, time) {
    if (!this.enabled || this.audio.state !== 'running') return
    const c = this.audio,
      t = c.currentTime
    this.time = time
    if (t >= this.next) this.sing()
    if (this.last && t - this.last < 0.317) return
    const water = clamp((15 - w.terrain.distance(p.x, p.z)) / 19) * clamp(1 - p.y / 74)
    let nearest = 100
    for (let { x, z } of w.pools) nearest = min(nearest, hypot(p.x - x, p.z - z, p.y - 2))
    let spray = clamp(1 - nearest / 40)
    this.ripple.setTargetAtTime(0.011 + 0.041 * water + 0.126 * spray, t, 0.621)
    this.spray.setTargetAtTime(0.004 + 0.074 * spray, t, 0.74)
    this.last = t
  }
}
