// Trình phát video trên canvas: xem trước, tua, và ghi ra file video
import { renderFrame } from './timeline.js'
import { VideoAudio } from './audio.js'

// Chọn định dạng ghi mà trình duyệt hỗ trợ (ưu tiên MP4)
export function pickMime() {
  if (typeof MediaRecorder === 'undefined') return null
  const list = [
    ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'mp4'],
    ['video/mp4;codecs=avc1,mp4a.40.2', 'mp4'],
    ['video/mp4', 'mp4'],
    ['video/webm;codecs=vp9,opus', 'webm'],
    ['video/webm;codecs=vp8,opus', 'webm'],
    ['video/webm', 'webm'],
  ]
  for (const [m, ext] of list) if (MediaRecorder.isTypeSupported(m)) return { mime: m, ext }
  return null
}

export class VideoPlayer {
  constructor(canvas, { onTime, onState } = {}) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.onTime = onTime
    this.onState = onState
    this.audio = null
    this.tl = null
    this.t = 0
    this.playing = false
    this.raf = 0
    this.endResolvers = []
  }

  ensureAudio() {
    if (!this.audio) this.audio = new VideoAudio()
    return this.audio
  }

  load(tl) {
    this.pause()
    this.tl = tl
    this.t = 0
    this.draw()
  }

  draw() {
    if (this.tl) renderFrame(this.ctx, this.tl, this.t)
    this.onTime?.(this.t, this.tl?.duration ?? 0)
  }

  async play() {
    if (!this.tl || this.playing) return
    if (this.t >= this.tl.duration - 0.05) this.t = 0
    const audio = this.ensureAudio()
    await audio.resume()
    audio.musicGain.gain.value = this.tl.voiced ? 0.035 : 0.07
    if (this.tl.music) audio.startMusic()
    // đang ở giữa một câu đọc (sau khi tua) thì đọc tiếp từ chỗ đó
    for (const e of this.tl.events) {
      if (e.kind === 'voice' && e.buf && e.at < this.t && this.t < e.at + e.buf.duration) audio.voice(e.buf, this.t - e.at)
    }
    this.playing = true
    this.onState?.('playing')
    this.t0 = performance.now() - this.t * 1000
    const loop = () => {
      if (!this.playing) return
      const prev = this.t
      this.t = (performance.now() - this.t0) / 1000
      for (const e of this.tl.events) {
        if (e.at > prev && e.at <= this.t) {
          if (e.kind === 'voice') audio.voice(e.buf, this.t - e.at)
          else audio.sfx(e.kind)
        }
      }
      if (this.t >= this.tl.duration) {
        this.t = this.tl.duration
        this.draw()
        this.pause()
        this.onState?.('ended')
        this.endResolvers.splice(0).forEach((r) => r())
        return
      }
      this.draw()
      this.raf = requestAnimationFrame(loop)
    }
    this.raf = requestAnimationFrame(loop)
  }

  pause() {
    if (!this.playing) return
    this.playing = false
    cancelAnimationFrame(this.raf)
    this.audio?.stopMusic()
    this.audio?.stopVoice()
    this.onState?.('paused')
  }

  seek(t) {
    const was = this.playing
    this.pause()
    this.t = Math.max(0, Math.min(t, this.tl?.duration ?? 0))
    this.draw()
    if (was) this.play()
  }

  // Ghi video từ đầu đến cuối (thời gian thực). Trả về { blob, ext }.
  async record({ onProgress, signal } = {}) {
    const fmt = pickMime()
    if (!fmt) throw new Error('Trình duyệt này không hỗ trợ ghi video. Hãy dùng Chrome, Edge hoặc Firefox bản mới.')
    const audio = this.ensureAudio()
    await audio.resume()
    const stream = this.canvas.captureStream(30)
    audio.dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr))
    const rec = new MediaRecorder(stream, { mimeType: fmt.mime, videoBitsPerSecond: 2_500_000 })
    const chunks = []
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
    const stopped = new Promise((r) => (rec.onstop = r))
    this.pause()
    this.t = 0
    this.draw()
    rec.start(500)
    const prevOnTime = this.onTime
    this.onTime = (t, d) => {
      prevOnTime?.(t, d)
      onProgress?.(t / d)
    }
    let cancelled = false
    const ended = new Promise((r) => this.endResolvers.push(r))
    const abort = () => {
      cancelled = true
      this.pause()
      this.endResolvers.splice(0).forEach((r) => r())
    }
    signal?.addEventListener('abort', abort)
    await this.play()
    await ended
    signal?.removeEventListener('abort', abort)
    await new Promise((r) => setTimeout(r, 300))
    rec.stop()
    await stopped
    this.onTime = prevOnTime
    stream.getVideoTracks().forEach((tr) => tr.stop())
    if (cancelled) return null
    return { blob: new Blob(chunks, { type: fmt.mime.split(';')[0] }), ext: fmt.ext }
  }

  destroy() {
    this.pause()
    this.audio?.close()
    this.audio = null
  }
}
