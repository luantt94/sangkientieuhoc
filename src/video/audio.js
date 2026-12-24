// Âm thanh cho video: nhạc nền nhẹ + hiệu ứng. Âm thanh được đưa vào cả loa và luồng ghi video.
const NOTES = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A3: 220, F3: 174.61, G3: 196, C3: 130.81 }
const CHORDS = [
  ['C3', ['C4', 'E4', 'G4', 'C5']],
  ['G3', ['B4', 'D5', 'G4', 'D5']],
  ['A3', ['A4', 'C5', 'E5', 'C5']],
  ['F3', ['F4', 'A4', 'C5', 'A4']],
]

export class VideoAudio {
  constructor() {
    const AC = window.AudioContext || window.webkitAudioContext
    this.ctx = new AC()
    this.master = this.ctx.createGain()
    this.master.gain.value = 0.9
    this.dest = this.ctx.createMediaStreamDestination()
    this.master.connect(this.ctx.destination)
    this.master.connect(this.dest)
    this.musicGain = this.ctx.createGain()
    this.musicGain.gain.value = 0.07
    this.musicGain.connect(this.master)
    this.voiceGain = this.ctx.createGain()
    this.voiceGain.gain.value = 1.25
    this.voiceGain.connect(this.master)
    this.voices = new Set()
    this.timer = null
    this.nextTime = 0
    this.step = 0
  }

  async resume() {
    if (this.ctx.state !== 'running') await this.ctx.resume()
  }

  note(freq, at, dur, { type = 'triangle', gain = 1, out } = {}) {
    const o = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    o.type = type
    o.frequency.value = freq
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(gain, at + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0008, at + dur)
    o.connect(g).connect(out || this.master)
    o.start(at)
    o.stop(at + dur + 0.05)
  }

  startMusic() {
    this.stopMusic()
    const beat = 60 / 108 / 2
    this.nextTime = this.ctx.currentTime + 0.1
    this.timer = setInterval(() => {
      while (this.nextTime < this.ctx.currentTime + 0.3) {
        const bar = Math.floor(this.step / 8) % CHORDS.length
        const [bass, arp] = CHORDS[bar]
        const i = this.step % 8
        this.note(NOTES[arp[i % 4]], this.nextTime, beat * 0.9, { out: this.musicGain })
        if (i === 0 || i === 4) this.note(NOTES[bass], this.nextTime, beat * 3.5, { type: 'sine', gain: 1.6, out: this.musicGain })
        this.nextTime += beat
        this.step++
      }
    }, 50)
  }

  stopMusic() {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
  }

  // Tiếng ồn trắng lọc qua bộ lọc: tiếng phấn viết, tiếng lau bảng
  noise(at, dur, { freq = 3000, q = 1, gain = 0.1, rate = 0 } = {}) {
    if (!this.noiseBuf) {
      const n = this.ctx.sampleRate * 2
      this.noiseBuf = this.ctx.createBuffer(1, n, this.ctx.sampleRate)
      const d = this.noiseBuf.getChannelData(0)
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
    }
    const src = this.ctx.createBufferSource()
    src.buffer = this.noiseBuf
    const f = this.ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = freq
    f.Q.value = q
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(gain, at + 0.03)
    // rung nhẹ cho giống nét phấn
    if (rate) for (let k = 0; k < dur * rate; k++) g.gain.setValueAtTime(gain * (k % 2 ? 0.35 : 1), at + 0.03 + k / rate)
    g.gain.linearRampToValueAtTime(0, at + dur)
    src.connect(f).connect(g).connect(this.master)
    src.start(at, Math.random())
    src.stop(at + dur + 0.05)
  }

  sfx(kind) {
    const t = this.ctx.currentTime + 0.01
    const g = 0.12
    if (kind === 'chalk') return this.noise(t, 0.7, { freq: 3800, q: 1.4, gain: 0.05, rate: 14 })
    if (kind === 'erase') return this.noise(t, 0.6, { freq: 900, q: 0.6, gain: 0.07 })
    if (kind === 'pop') this.note(880, t, 0.12, { type: 'sine', gain: g })
    else if (kind === 'whoosh') this.note(320, t, 0.18, { type: 'sine', gain: g * 0.6 })
    else if (kind === 'tick') this.note(1200, t, 0.06, { type: 'square', gain: g * 0.35 })
    else if (kind === 'ding') { this.note(660, t, 0.25, { type: 'sine', gain: g * 1.4 }); this.note(990, t + 0.12, 0.4, { type: 'sine', gain: g * 1.4 }) }
    else if (kind === 'fanfare') [523, 659, 784, 1047].forEach((f, i) => this.note(f, t + i * 0.13, 0.35, { type: 'triangle', gain: g * 1.5 }))
  }

  // Phát một câu đọc (có thể bắt đầu giữa chừng khi tua)
  voice(buf, offset = 0) {
    if (!buf || offset >= buf.duration) return
    const src = this.ctx.createBufferSource()
    src.buffer = buf
    src.connect(this.voiceGain)
    src.onended = () => this.voices.delete(src)
    src.start(this.ctx.currentTime + 0.01, offset)
    this.voices.add(src)
  }

  stopVoice() {
    for (const src of this.voices) {
      try { src.stop() } catch { /* đã dừng */ }
    }
    this.voices.clear()
  }

  close() {
    this.stopVoice()
    this.stopMusic()
    this.ctx.close()
  }
}
