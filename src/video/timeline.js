// Dựng dòng thời gian của video và vẽ khung hình tại thời điểm t
import {
  W, H, INK, clamp, seg, lerp, easeOut, easeBack, easeInOut, shade, setFont, rrect, box, ball, text, drawRich, layoutRich, isoCube,
} from './canvasKit.js'
import { drawFigure } from './figures.js'
import { SCRIPTS } from './scripts.js'
import { modelSpec } from './models.js'
import { buildBoardTimeline, renderBoardFrame } from './board.js'

// Sân khấu three.js (nạp sau, khi trình duyệt hỗ trợ WebGL). Chưa có thì dùng hình 2D thay thế.
let stage3d = null
export const setStage3D = (st) => {
  stage3d = st
}
import { answerText } from '../lib/utils.js'

const SPEED = { 'Chậm': 1.3, 'Vừa': 1, 'Nhanh': 0.78 }
const GREEN = '#2fbf71'
const LETTERS = ['A', 'B', 'C', 'D']

const resolve = (v, p) => (typeof v === 'function' ? v(p) : v)

// opts: { topic, chapter, name, avatar, style, speed, thinkSec, music, values, questions, clips? }
// clips: Map câu đọc -> AudioBuffer (giọng đọc). Cảnh sẽ kéo dài cho vừa lời đọc.
export function buildTimeline(opts) {
  if (opts.theme === 'board') return buildBoardTimeline(opts)
  const { topic, chapter, values, questions } = opts
  const sc = SCRIPTS[topic.id]
  const k = SPEED[opts.speed] ?? 1
  const S = { is3d: opts.style === '3D', color: chapter.color }
  const clips = opts.clips || null
  const vd = (txt) => clips?.get(txt)?.duration ?? 0
  const scenes = []
  const add = (s) => {
    s.say = s.say || []
    scenes.push(s)
  }
  // lời đọc: { at (giây tính từ đầu cảnh), text }
  const line = (text, at) => ({ at, text })

  const hello = `Chào ${opts.name}! Hôm nay mình cùng học bài: ${topic.title}.`
  add({ type: 'intro', dur: Math.max(5.5 * k, 1 + vd(hello) + 0.8), part: 'Mở đầu', caption: hello, say: [line(hello, 1)] })

  const section = (num, label, part, caption, speech) =>
    add({ type: 'section', dur: Math.max(2.6 * k, 0.4 + vd(speech) + 0.5), num, label, part, caption, say: [line(speech, 0.4)] })

  // các dòng hiện lần lượt (ghi nhớ / các bước giải): mỗi dòng đủ thời gian để đọc
  const slots = (items, base) => {
    let cur = 1.5 * k
    const at = items.map((it) => {
      const a = cur
      cur += Math.max(base * k, vd(it) + 0.7)
      return a
    })
    return { at, end: cur }
  }

  section(1, 'Lý thuyết', 'Lý thuyết', 'Phần 1: Lý thuyết – em hãy ghi nhớ nhé!', 'Phần một: Lý thuyết. Em hãy ghi nhớ nhé!')
  const B = slots(sc.bullets, 3.6)
  add({ type: 'bullets', dur: B.end + 1.5 * k, bullets: sc.bullets, at: B.at, part: 'Lý thuyết', caption: 'Ghi nhớ', say: sc.bullets.map((b, i) => line(b, B.at[i])) })

  const figTitle = resolve(sc.figCaption, values) || ''
  const look = `${figTitle ? figTitle + '. ' : ''}Em hãy quan sát hình thật kĩ nhé!`
  const fig = sc.figure(values)
  add({ type: 'figure', dur: Math.max(10 * k, 0.6 + vd(look) + 3), fig, title: figTitle, part: 'Lý thuyết', caption: 'Em hãy quan sát hình thật kĩ nhé! 👀', say: [line(look, 0.6)] })
  if (S.is3d) {
    const model = modelSpec(fig)
    const talk = `Cùng xem mô hình 3D nhé! ${model.speech}`
    add({ type: 'model3d', dur: Math.max(9 * k, 0.8 + vd(talk) + 2.5), model, fig, title: model.title, part: 'Mô hình 3D', caption: `🧊 ${model.speech}`, say: [line(talk, 0.8)] })
  }

  const lines = sc.steps(values)
  section(2, 'Ví dụ', 'Ví dụ', `Phần 2: Cùng làm ví dụ với số của ${opts.name}!`, `Phần hai: Cùng làm ví dụ với số của ${opts.name}!`)
  const L = slots(lines, 3)
  add({ type: 'steps', dur: L.end + 2.5 * k, lines, at: L.at, part: 'Ví dụ', caption: 'Làm từng bước nhé!', say: lines.map((l, i) => line(l, L.at[i])) })

  if (questions.length) {
    section(3, 'Thực hành', 'Thực hành', 'Phần 3: Thực hành – em tự làm rồi xem đáp án nhé!', 'Phần ba: Thực hành. Em tự làm rồi xem đáp án nhé!')
    questions.forEach((q, i) => {
      const ask = `Câu ${i + 1}. ${q.text}${q.type === 'choice' ? ' ' + q.choices.map((c, j) => `${LETTERS[j]}: ${c}`).join('; ') + '.' : ''}`
      const go = 'Em hãy tự làm ra giấy nhé!'
      const ans = `Đáp án là: ${answerText(q)}.${q.explain ? ' ' + q.explain : ''}`
      const read = Math.max(4 * k, 0.3 + vd(ask) + 0.6)
      const think = Math.max(opts.thinkSec, vd(go) + 3.5)
      const reveal = Math.max((q.explain ? 7 : 5) * k, 0.5 + vd(ans) + 1.2)
      add({
        type: 'question', dur: read + think + reveal, read, think, q, idx: i, total: questions.length, part: 'Thực hành', caption: '',
        say: [line(ask, 0.3), line(go, read + 0.1), line(ans, read + think + 0.5)],
      })
    })
  }
  const bye = `Giỏi lắm ${opts.name}! Hãy làm phiếu bài tập để luyện thêm nhé!`
  add({ type: 'outro', dur: Math.max(5.5 * k, 1.2 + vd(bye) + 1), part: 'Kết thúc', caption: bye, say: [line(bye, 1.2)] })

  let t = 0
  const events = []
  for (const s of scenes) {
    s.start = t
    events.push({ at: t + 0.05, kind: 'whoosh' })
    if (s.type === 'bullets' || s.type === 'steps') s.at.forEach((a) => events.push({ at: t + a, kind: 'pop' }))
    if (s.type === 'question') {
      for (let c = 1; c <= Math.min(3, Math.floor(s.think)); c++) events.push({ at: t + s.read + s.think - c, kind: 'tick' })
      events.push({ at: t + s.read + s.think, kind: 'ding' })
    }
    if (s.type === 'outro') events.push({ at: t + 0.6, kind: 'fanfare' })
    for (const v of s.say) events.push({ at: t + v.at, kind: 'voice', text: v.text, buf: clips?.get(v.text) || null })
    t += s.dur
  }
  events.sort((a, b) => a.at - b.at)
  return { scenes, duration: t, events, S, opts, music: opts.music, voiced: !!clips }
}

// Các câu cần đọc trong video (để tạo giọng đọc trước)
export const narrationTexts = (tl) => [...new Set(tl.events.filter((e) => e.kind === 'voice').map((e) => e.text))]

// ---------- Nền, tiêu đề, phụ đề ----------
const rnd = (i) => {
  const x = Math.sin(i * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

function background(ctx, t, S, tl, s, lt) {
  const g = ctx.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, shade(S.color, 0.86))
  g.addColorStop(1, '#fdf8ef')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  if (S.is3d && stage3d) {
    try {
      const t0 = performance.now()
      ctx.drawImage(stage3d.render(tl, s, t, lt), 0, 0, W, H)
      stage3d.report?.(performance.now() - t0)
      return
    } catch (e) {
      console.error(e)
      stage3d = null
    }
  }
  if (S.is3d) {
    // sàn ô lưới phối cảnh
    ctx.save()
    ctx.strokeStyle = shade(S.color, 0.6)
    ctx.lineWidth = 1.5
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath(); ctx.moveTo(W / 2 + i * 40, 470); ctx.lineTo(W / 2 + i * 160, H); ctx.stroke()
    }
    for (let j = 0; j < 6; j++) {
      const y = 470 + Math.pow(j / 6, 1.6) * 250 + ((t * 18) % 40) * (j / 6)
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
    }
    ctx.restore()
    for (let i = 0; i < 7; i++) {
      const x = (rnd(i) * W + t * (10 + rnd(i + 9) * 18)) % (W + 120) - 60
      const y = 110 + rnd(i + 3) * 340 + Math.sin(t * 0.8 + i) * 14
      isoCube(ctx, x, y, 16 + rnd(i + 5) * 18, i % 2 ? S.color : '#ffc93c', 0.22)
    }
  } else {
    const sym = ['+', '−', '×', '÷', '=', '½', '%', '7', '3']
    for (let i = 0; i < 12; i++) {
      const x = (rnd(i) * W + t * (8 + rnd(i + 7) * 14)) % (W + 80) - 40
      const y = 90 + rnd(i + 2) * 560 + Math.sin(t * 0.7 + i) * 12
      text(ctx, S, sym[i % sym.length], x, y, { size: 34 + rnd(i + 4) * 30, color: shade(S.color, 0.45), alpha: 0.35 })
    }
  }
}

function header(ctx, tl, scene) {
  const { S, opts } = tl
  setFont(ctx, 26, 800)
  const title = `${opts.chapter.icon}  ${opts.topic.title}`
  const w = Math.min(ctx.measureText(title).width + 44, 860)
  box(ctx, S, 24, 20, w, 52, '#ffffff', { depth: 5, r: 26 })
  ctx.save()
  ctx.beginPath(); ctx.rect(24, 20, w, 52); ctx.clip()
  text(ctx, S, title, 46, 47, { size: 26, align: 'left' })
  ctx.restore()
  if (scene.part) {
    setFont(ctx, 24, 800)
    const pw = ctx.measureText(scene.part).width + 44
    box(ctx, S, W - 24 - pw, 20, pw, 52, S.color, { depth: 5, r: 26 })
    text(ctx, S, scene.part, W - 24 - pw / 2, 47, { size: 24, color: '#fff' })
  }
}

function caption(ctx, tl, scene, lt) {
  const { S, opts } = tl
  const bob = Math.sin(lt * 5) * 3
  setFont(ctx, 46, 400)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(opts.avatar || '🐱', 62, 660 + bob)
  const cap = scene.caption
  if (!cap) return
  const a = seg(lt, 0, 0.4) * (1 - seg(lt, scene.dur - 0.3, scene.dur))
  ctx.save()
  ctx.globalAlpha = a
  rrect(ctx, 110, 628, W - 140, 64, 32)
  ctx.fillStyle = 'rgba(43,45,66,.86)'
  ctx.fill()
  ctx.beginPath(); ctx.moveTo(110, 650); ctx.lineTo(96, 662); ctx.lineTo(112, 670); ctx.fill()
  ctx.restore()
  drawRich(ctx, cap, 110 + (W - 140) / 2, 634, W - 190, { size: 26, color: '#ffffff', align: 'center', alpha: a })
  void S
}

// ---------- Các cảnh ----------
function sceneIntro(ctx, tl, s, lt) {
  const { S, opts } = tl
  const a = easeBack(seg(lt, 0.1, 0.9))
  ctx.save()
  ctx.translate(W / 2, 190)
  ctx.scale(a, a)
  ball(ctx, S, 0, 0, 78, '#ffffff')
  setFont(ctx, 96, 400)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(opts.avatar || '🐱', 0, 6 + Math.sin(lt * 4) * 4)
  ctx.restore()
  text(ctx, S, `Chào ${opts.name}! 👋`, W / 2, 312, { size: 40, alpha: seg(lt, 0.6, 1.1), color: shade(S.color, -0.3) })
  const tt = easeOut(seg(lt, 1, 1.8))
  ctx.save()
  ctx.globalAlpha = tt
  ctx.translate(0, (1 - tt) * 40)
  const L = layoutRich(ctx, opts.topic.title, 1000, 58, 900)
  const bh = L.height + 50
  box(ctx, S, 140, 360, W - 280, bh, S.color, { depth: 16, r: 30 })
  drawRich(ctx, opts.topic.title, W / 2, 360 + 25, 1000, { size: 58, weight: 900, color: '#ffffff', align: 'center' })
  ctx.restore()
  text(ctx, S, `${opts.chapter.icon} ${opts.chapter.title} · ${opts.topic.weeks}`, W / 2, 360 + bh + 50, { size: 28, color: '#6b7090', alpha: seg(lt, 2, 2.6), weight: 700 })
}

function sceneSection(ctx, tl, s, lt) {
  const { S } = tl
  const a = easeBack(seg(lt, 0, 0.7))
  const out = seg(lt, s.dur - 0.4, s.dur)
  ctx.save()
  ctx.globalAlpha = 1 - out
  ctx.translate(lerp(W + 300, 0, a), 0)
  ball(ctx, S, 420, 330, 90, S.color)
  text(ctx, S, String(s.num), 420, 334, { size: 100, color: '#fff', depth: 6 })
  text(ctx, S, s.label, 540, 330, { size: 96, align: 'left', depth: 10, color: INK })
  ctx.restore()
}

function sceneBullets(ctx, tl, s, lt) {
  const { S } = tl
  text(ctx, S, '📌 Ghi nhớ', 90, 128, { size: 42, align: 'left', depth: 4, alpha: seg(lt, 0, 0.5) })
  let size = 32
  const maxW = 1000
  let heights = s.bullets.map((b) => layoutRich(ctx, b, maxW, size, 700).height + 34)
  while (heights.reduce((a, b) => a + b + 16, 0) > 430 && size > 22) {
    size -= 2
    heights = s.bullets.map((b) => layoutRich(ctx, b, maxW, size, 700).height + 34)
  }
  let y = 175
  s.bullets.forEach((b, i) => {
    const t0 = s.at[i]
    const a = easeBack(seg(lt, t0, t0 + 0.6))
    if (a <= 0) return
    const hgt = heights[i]
    const active = lt >= t0 && (i === s.bullets.length - 1 || lt < s.at[i + 1])
    ctx.save()
    ctx.globalAlpha = clamp(a)
    ctx.translate((1 - a) * -120, 0)
    box(ctx, S, 80, y, W - 160, hgt, active ? '#fff8e1' : '#ffffff', { depth: 8, r: 20, stroke: active ? '#f2c94c' : undefined, lineWidth: 4 })
    ball(ctx, S, 122, y + hgt / 2, 22, S.color)
    text(ctx, S, String(i + 1), 122, y + hgt / 2 + 1, { size: 24, color: '#fff' })
    drawRich(ctx, b, 165, y + 17, maxW, { size, weight: 700 })
    ctx.restore()
    y += hgt + 16
  })
}

function sceneFigure(ctx, tl, s, lt) {
  const { S } = tl
  drawRich(ctx, s.title, W / 2, 96, 1100, { size: 34, weight: 800, align: 'center', alpha: seg(lt, 0, 0.5) })
  const p = seg(lt, 0.6, s.dur - 1.8)
  drawFigure(ctx, s.fig, p, { x: 80, y: 165, w: W - 160, h: 440 }, S)
}

function sceneSteps(ctx, tl, s, lt) {
  const { S, opts } = tl
  text(ctx, S, `✏️ Ví dụ với số của ${opts.name}`, 90, 128, { size: 40, align: 'left', depth: 4, alpha: seg(lt, 0, 0.5) })
  const size = 32
  const maxW = 1040
  const hs = s.lines.map((l) => layoutRich(ctx, l, maxW, size, 700).height + 26)
  const shown = s.at.filter((a) => lt >= a).length
  // cuộn lên khi nhiều dòng
  const top = 172
  const avail = 440
  let total = 0
  for (let i = 0; i < shown; i++) total += hs[i] + 12
  const targetScroll = Math.max(0, total - avail)
  let prevTotal = 0
  for (let i = 0; i < shown - 1; i++) prevTotal += hs[i] + 12
  const prevScroll = Math.max(0, prevTotal - avail)
  const st = shown ? easeInOut(seg(lt, s.at[shown - 1], s.at[shown - 1] + 0.5)) : 0
  const scroll = lerp(prevScroll, targetScroll, st)
  ctx.save()
  ctx.beginPath(); ctx.rect(0, top - 6, W, avail + 16); ctx.clip()
  let y = top - scroll
  s.lines.forEach((l, i) => {
    const t0 = s.at[i]
    const a = easeOut(seg(lt, t0, t0 + 0.5))
    if (a <= 0) return
    const last = i === s.lines.length - 1
    const active = i === shown - 1
    ctx.save()
    ctx.globalAlpha = a
    ctx.translate(0, (1 - a) * 30)
    box(ctx, S, 90, y, W - 180, hs[i], last && active ? '#e6f8ee' : active ? '#fff8e1' : '#ffffff', { depth: 6, r: 16, stroke: last && active ? GREEN : active ? '#f2c94c' : undefined, lineWidth: 4 })
    drawRich(ctx, l, 120, y + 13, maxW, { size, weight: last ? 900 : 700, color: last ? '#1d7a4a' : INK })
    ctx.restore()
    y += hs[i] + 12
  })
  ctx.restore()
}

function questionVisual(q) {
  if (!q.visual) return null
  if (q.visual.kind === 'fraction') return { kind: 'fracBars', items: [{ n: q.visual.n, d: q.visual.d, label: ' ' }] }
  if (q.visual.kind === 'angle') return { kind: 'angle', deg: q.visual.deg }
  return null
}

function sceneQuestion(ctx, tl, s, lt) {
  const { S } = tl
  const q = s.q
  const revealT = s.read + s.think
  const revealed = lt >= revealT
  // nhãn câu hỏi
  box(ctx, S, 80, 100, 170, 50, S.color, { depth: 6, r: 25 })
  text(ctx, S, `Câu ${s.idx + 1}/${s.total}`, 165, 126, { size: 26, color: '#fff' })
  const qa = seg(lt, 0, 0.5)
  let y = 170
  y += drawRich(ctx, q.text, 80, y, 1000, { size: 36, weight: 800, alpha: qa }) + 10
  const vis = questionVisual(q)
  if (vis) {
    const vh = 170
    drawFigure(ctx, vis, revealed ? 1 : Math.min(0.7, seg(lt, 0.3, 2)), { x: 300, y, w: 680, h: vh }, S)
    y += vh + 10
  }
  // đồng hồ đếm ngược
  if (lt >= s.read && !revealed) {
    const left = Math.ceil(revealT - lt)
    const frac = (revealT - lt) / s.think
    const cx = W - 130
    const cy = 190
    ball(ctx, S, cx, cy, 62, '#ffffff')
    ctx.strokeStyle = left <= 3 ? '#ff5d5d' : S.color
    ctx.lineWidth = 12
    ctx.lineCap = 'round'
    ctx.beginPath(); ctx.arc(cx, cy, 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); ctx.stroke()
    text(ctx, S, String(left), cx, cy + 2, { size: 48, color: left <= 3 ? '#ff5d5d' : INK })
    text(ctx, S, 'Suy nghĩ…', cx, cy + 92, { size: 22, color: '#6b7090' })
  }
  if (q.type === 'choice') {
    const cols = 2
    const cw = 520
    const ch = 76
    q.choices.forEach((c, i) => {
      const x = 80 + (i % cols) * (cw + 24)
      const yy = y + Math.floor(i / cols) * (ch + 16)
      const a = easeBack(seg(lt, 0.6 + i * 0.15, 1.1 + i * 0.15))
      if (a <= 0) return
      const correct = c === q.answer
      const color = revealed ? (correct ? '#c8f0d9' : '#f3f1ec') : '#ffffff'
      ctx.save()
      ctx.globalAlpha = clamp(a) * (revealed && !correct ? 0.55 : 1)
      box(ctx, S, x, yy, cw, ch, color, { depth: 8, r: 18, stroke: revealed && correct ? GREEN : '#d8d0bf', lineWidth: revealed && correct ? 5 : 2 })
      ball(ctx, S, x + 40, yy + ch / 2, 22, revealed && correct ? GREEN : '#c9c4b8')
      text(ctx, S, LETTERS[i], x + 40, yy + ch / 2 + 1, { size: 24, color: '#fff' })
      drawRich(ctx, c, x + 78, yy + ch / 2 - layoutRich(ctx, c, cw - 100, 30, 700).height / 2, cw - 100, { size: 30, weight: 700 })
      ctx.restore()
    })
    y += Math.ceil(q.choices.length / cols) * (ch + 16)
  } else if (!revealed) {
    const a = seg(lt, 0.6, 1)
    box(ctx, S, 80, y, 300, 80, '#ffffff', { depth: 8, r: 18, stroke: '#d8d0bf', lineWidth: 3 })
    text(ctx, S, 'Đáp án: ?', 230, y + 41, { size: 34, color: '#9aa', alpha: a })
    y += 100
  }
  if (revealed) {
    const ra = easeBack(seg(lt, revealT, revealT + 0.6))
    const ans = answerText(q)
    ctx.save()
    ctx.globalAlpha = clamp(ra)
    const ay = Math.min(y + 6, 470)
    const L = layoutRich(ctx, `Đáp án: ${ans}`, 900, 38, 900)
    box(ctx, S, 80, ay, Math.min(L.lines[0].w + 70, 1120), L.height + 26, GREEN, { depth: 10, r: 20 })
    drawRich(ctx, `Đáp án: ${ans}`, 115, ay + 13, 1000, { size: 38, weight: 900, color: '#ffffff' })
    if (q.explain) {
      const ea = seg(lt, revealT + 0.8, revealT + 1.4)
      drawRich(ctx, `💡 ${q.explain}`, 80, ay + L.height + 46, 1100, { size: 28, weight: 700, color: '#4a4e6a', alpha: ea })
    }
    ctx.restore()
  }
  s.caption = revealed ? 'Em làm đúng chưa? 🎉' : lt >= s.read ? 'Em hãy tự làm ra giấy nhé!' : 'Đọc kĩ đề bài nào…'
}

function sceneModel(ctx, tl, s, lt) {
  const { S } = tl
  drawRich(ctx, s.title, W / 2, 96, 1100, { size: 34, weight: 800, align: 'center', alpha: seg(lt, 0, 0.5) })
  // không có WebGL: dùng lại hình 2D
  if (!stage3d) drawFigure(ctx, s.fig, seg(lt, 0.6, s.dur - 1.8), { x: 80, y: 165, w: W - 160, h: 440 }, S)
}

function sceneOutro(ctx, tl, s, lt) {
  const { S, opts } = tl
  const real3d = S.is3d && stage3d
  for (let i = 0; i < (real3d ? 0 : 40); i++) {
    const x = rnd(i) * W
    const y = ((lt * (120 + rnd(i + 3) * 160) + rnd(i + 5) * H) % (H + 40)) - 20
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(lt * 3 + i)
    ctx.fillStyle = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff'][i % 5]
    ctx.fillRect(-7, -4, 14, 8)
    ctx.restore()
  }
  ;(real3d ? [] : [0, 1, 2]).forEach((i) => {
    const a = easeBack(seg(lt, 0.4 + i * 0.3, 1 + i * 0.3))
    if (a <= 0) return
    ctx.save()
    ctx.translate(W / 2 + (i - 1) * 140, 200 - (i === 1 ? 30 : 0))
    ctx.scale(a, a)
    text(ctx, S, '★', 0, 0, { size: 150, color: '#ffc93c', depth: 10 })
    ctx.restore()
  })
  text(ctx, S, 'Hoàn thành bài học!', W / 2, 380, { size: 66, depth: 10, alpha: seg(lt, 1.2, 1.8), color: S.color })
  text(ctx, S, `Giỏi lắm ${opts.name}! ${opts.avatar || ''}`, W / 2, 470, { size: 40, alpha: seg(lt, 1.8, 2.4) })
  text(ctx, S, 'Hãy làm phiếu bài tập trên web để luyện thêm nhé!', W / 2, 540, { size: 30, color: '#6b7090', weight: 700, alpha: seg(lt, 2.4, 3) })
}

const DRAW = { model3d: sceneModel, intro: sceneIntro, section: sceneSection, bullets: sceneBullets, figure: sceneFigure, steps: sceneSteps, question: sceneQuestion, outro: sceneOutro }

export function sceneAt(tl, t) {
  let s = tl.scenes[0]
  for (const sc of tl.scenes) if (t >= sc.start) s = sc
  return s
}

export function renderFrame(ctx, tl, t) {
  if (tl.theme === 'board') return renderBoardFrame(ctx, tl, t)
  t = clamp(t, 0, tl.duration - 0.001)
  const s = sceneAt(tl, t)
  const lt = t - s.start
  ctx.save()
  ctx.clearRect(0, 0, W, H)
  background(ctx, t, tl.S, tl, s, lt)
  // hiệu ứng chuyển cảnh: mờ dần ở đầu và cuối cảnh
  const fade = Math.min(seg(lt, 0, 0.35), 1 - seg(lt, s.dur - 0.25, s.dur))
  ctx.save()
  ctx.globalAlpha = clamp(fade + 0.0001)
  DRAW[s.type](ctx, tl, s, lt)
  ctx.restore()
  header(ctx, tl, s)
  caption(ctx, tl, s, lt)
  // thanh tiến độ
  ctx.fillStyle = 'rgba(43,45,66,.15)'
  ctx.fillRect(0, H - 6, W, 6)
  ctx.fillStyle = tl.S.color
  ctx.fillRect(0, H - 6, (W * t) / tl.duration, 6)
  ctx.restore()
}
