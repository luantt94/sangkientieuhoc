// Âm thanh đơn giản bằng Web Audio (không cần file âm thanh)
let ctx = null
let enabled = true

export const setSoundEnabled = (v) => {
  enabled = v
}

function tone(freq, start, dur, type = 'sine', vol = 0.15) {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)()
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.value = freq
  const t = ctx.currentTime + start
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(g).connect(ctx.destination)
  o.start(t)
  o.stop(t + dur + 0.05)
}

const play = (fn) => {
  if (!enabled) return
  try {
    fn()
  } catch {
    // trình duyệt không hỗ trợ âm thanh: bỏ qua
  }
}

export const sounds = {
  correct: () => play(() => { tone(660, 0, 0.15); tone(880, 0.1, 0.25) }),
  wrong: () => play(() => { tone(300, 0, 0.18, 'triangle'); tone(220, 0.12, 0.3, 'triangle') }),
  click: () => play(() => tone(520, 0, 0.06, 'sine', 0.06)),
  finish: () => play(() => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3))),
}
