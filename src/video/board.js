// Phong cách 2: "Bảng lớp học" – cô giáo Cú viết phấn trên bảng đen.
// Thứ tự dạy: thử thách → cùng giải → hình minh hoạ → ghi nhớ → luyện tập → dặn dò.
import { W, H, clamp, seg, lerp, easeOut, easeBack, easeInOut, setFont, rrect, drawRich, layoutRich, swapFamily, CHALK_FONT } from './canvasKit.js'
import { drawFigure } from './figures.js'
import { SCRIPTS } from './scripts.js'
import { answerText, fmt } from '../lib/utils.js'

const SPEED = { 'Chậm': 1.3, 'Vừa': 1, 'Nhanh': 0.78 }
const CHALK = '#f6f3ea'
const YELLOW = '#ffe27a'
const PINK = '#ffb8cc'
const BLUE = '#aee0ff'
const LETTERS = ['A', 'B', 'C', 'D']
const DAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
const TEACHER = '🦉'
const BOARD_BOTTOM = 590

const resolve = (v, p) => (typeof v === 'function' ? v(p) : v)
const rnd = (i) => {
  const x = Math.sin(i * 78.233 + 1.7) * 43758.5453
  return x - Math.floor(x)
}
// Câu thử thách mở đầu cho từng bài (dùng chính số liệu em nhập; lời giải nằm ở phần "Cùng giải")
const Fr = (f) => `[[${f[0]}/${f[1]}]]`
const CHALLENGE = {
  'doc-viet-so': (p) => `Em hãy đọc số ${fmt(p.n)}`,
  'hang-lop': (p) => `Trong số ${fmt(p.n)}, chữ số ${p.digit} thuộc hàng nào? Giá trị là bao nhiêu?`,
  'cau-tao-so': (p) => `Viết số ${fmt(p.n)} thành tổng theo các hàng`,
  'lien-truoc-sau': (p) => `Tìm số liền trước và số liền sau của ${fmt(p.n)}`,
  'chan-le': (p) => `Số ${fmt(p.n)} là số chẵn hay số lẻ?`,
  'so-sanh': (p) => `So sánh hai số: ${fmt(p.a)} và ${fmt(p.b)}`,
  'lon-nhat': (p) => `Sắp xếp các số ${p.nums.map(fmt).join('; ')} từ bé đến lớn`,
  'lam-tron': (p) => `Làm tròn số ${fmt(p.n)} đến hàng ${p.place}`,
  'bieu-thuc-chu': (p) => `Tính giá trị của biểu thức ${p.expr} với a = ${p.a}, b = ${p.b}`,
  'cong-tru': (p) => `Đặt tính rồi tính: ${fmt(p.a)} ${p.op} ${fmt(p.b)}`,
  nhan: (p) => `Đặt tính rồi tính: ${fmt(p.a)} × ${p.b}`,
  chia: (p) => `Đặt tính rồi tính: ${fmt(p.a)} : ${p.b}`,
  'tinh-chat': (p) => `Tính bằng cách thuận tiện: ${p.form.replaceAll('x', p.x)}`,
  'tong-hieu': (p) => `Tìm hai số, biết tổng là ${fmt(p.sum)} và hiệu là ${fmt(p.diff)}`,
  'trung-binh-cong': (p) => `Tìm số trung bình cộng của ${p.nums.join('; ')}`,
  'rut-ve-don-vi': (p) => `${p.a} hộp có ${p.total} cái bánh. ${p.b} hộp như thế có bao nhiêu cái bánh?`,
  'yen-ta-tan': (p) => `${p.v} ${p.from} = ? ${p.to}`,
  'dien-tich-don-vi': (p) => `${p.v} ${p.from} = ? ${p.to}`,
  'giay-the-ki': (p) => `${p.m} phút ${p.s} giây = ? giây. Năm ${p.year} thuộc thế kỉ nào?`,
  goc: (p) => `Góc có số đo ${p.deg}° là góc nhọn, góc vuông, góc tù hay góc bẹt?`,
  'hinh-hoc-nhan-biet': (p) => `${p.shape} có đặc điểm gì?`,
  'chu-vi-dien-tich': (p) => `Hình chữ nhật dài ${p.a} cm, rộng ${p.b} cm. Tính chu vi và diện tích.`,
  'day-so-lieu': (p) => `Em nhận xét gì về dãy số liệu: ${p.nums.join('; ')}?`,
  'khai-niem-ps': (p) => `Phân số ${Fr(p.f)} có tử số, mẫu số là bao nhiêu? Đọc thế nào?`,
  'ps-phep-chia': (p) => `Chia đều ${p.a} cái bánh cho ${p.b} bạn. Mỗi bạn được bao nhiêu cái bánh?`,
  'rut-gon': (p) => `Rút gọn phân số ${Fr(p.f)}`,
  'quy-dong': (p) => `Quy đồng mẫu số hai phân số ${Fr(p.f1)} và ${Fr(p.f2)}`,
  'so-sanh-ps': (p) => `So sánh hai phân số ${Fr(p.f1)} và ${Fr(p.f2)}`,
  'cong-ps': (p) => `Tính: ${Fr(p.f1)} + ${Fr(p.f2)}`,
  'tru-ps': (p) => `Tính: ${Fr(p.f1)} − ${Fr(p.f2)}`,
  'nhan-ps': (p) => `Tính: ${Fr(p.f1)} × ${Fr(p.f2)}`,
  'chia-ps': (p) => `Tính: ${Fr(p.f1)} : ${Fr(p.f2)}`,
  'ps-cua-so': (p) => `Tìm ${Fr(p.f)} của ${p.x}`,
}

export const vnDate = (d) => `${DAYS[d.getDay()]}, ngày ${d.getDate()} tháng ${d.getMonth() + 1} năm ${d.getFullYear()}`

// ---------- Dựng dòng thời gian ----------
export function buildBoardTimeline(opts) {
  const { topic, chapter, values, questions } = opts
  const sc = SCRIPTS[topic.id]
  const k = SPEED[opts.speed] ?? 1
  const S = { is3d: false, color: chapter.color }
  const clips = opts.clips || null
  const vd = (txt) => clips?.get(txt)?.duration ?? 0
  const wt = (str) => clamp(String(str).length * 0.045, 0.8, 2.6) * k // thời gian viết phấn
  const name = opts.name
  const scenes = []
  const add = (s) => scenes.push({ say: [], writes: [], ...s })
  const line = (text, at) => ({ at, text })

  // dãy dòng viết lần lượt, mỗi dòng đủ thời gian để viết và đọc
  const slots = (items, start, base) => {
    let cur = start
    const at = items.map((it) => {
      const a = cur
      cur += Math.max(base * k, wt(it) + 0.9 * k, vd(it) + 0.7)
      return a
    })
    return { at, end: cur }
  }

  // 1. Mở bài
  const date = opts.date || vnDate(new Date())
  const hello = `Chào ${name}! Hôm nay chúng mình học bài: ${topic.title}.`
  add({ type: 'b-intro', dur: Math.max(7 * k, 1 + vd(hello) + 1.2), date, part: 'Mở bài', caption: hello, say: [line(hello, 1)], writes: [0.3, 0.3 + wt(date), 0.6 + wt(date) + 0.5 * k] })

  // 2. Thử thách
  const steps = sc.steps(values)
  const ch = CHALLENGE[topic.id]
  const problem = ch ? ch(values) : steps[0]
  const ask = `Thử thách cho ${name}: ${problem}${/[.?!]$/.test(problem) ? '' : '.'} Em hãy thử làm trước nhé!`
  const tThink = 0.9 + Math.max(vd(ask), wt(problem)) + 0.4
  const think = Math.max(5, opts.thinkSec)
  add({ type: 'b-challenge', dur: tThink + think + 2.2 * k, problem, tThink, think, part: 'Thử thách', caption: ask, say: [line(ask, 0.8)], writes: [0.3, 0.9] })

  // 3. Cùng giải
  const lines = ch || steps.length < 2 ? steps : steps.slice(1)
  const solveIntro = 'Bây giờ cô trò mình cùng giải nhé!'
  const L = slots(lines, Math.max(1.2 * k, 0.3 + vd(solveIntro) + 0.3), 2.6)
  add({ type: 'b-solve', dur: L.end + 2 * k, lines, at: L.at, part: 'Cùng giải', caption: 'Cùng giải từng bước nhé!', say: [line(solveIntro, 0.3), ...lines.map((l, i) => line(l, L.at[i]))], writes: L.at })

  // 4. Hình minh hoạ
  const figTitle = resolve(sc.figCaption, values) || ''
  const look = `${figTitle ? figTitle + '. ' : ''}Em hãy nhìn hình cô dán trên bảng nhé!`
  add({ type: 'b-figure', dur: Math.max(10 * k, 0.6 + vd(look) + 3), fig: sc.figure(values), title: figTitle, part: 'Quan sát', caption: 'Em hãy nhìn hình trên bảng nhé! 👀', say: [line(look, 0.6)], writes: [0.3] })

  // 5. Ghi nhớ
  const remIntro = 'Các em hãy ghi nhớ nhé!'
  const B = slots(sc.bullets, Math.max(1.4 * k, 0.3 + vd(remIntro) + 0.3), 3.2)
  add({ type: 'b-remember', dur: B.end + 1.5 * k, bullets: sc.bullets, at: B.at, part: 'Ghi nhớ', caption: 'Ghi nhớ', say: [line(remIntro, 0.3), ...sc.bullets.map((b, i) => line(b, B.at[i]))], writes: B.at })

  // 6. Luyện tập
  questions.forEach((q, i) => {
    const qAsk = `Bài ${i + 1}. ${q.text}${q.type === 'choice' ? ' ' + q.choices.map((c, j) => `${LETTERS[j]}: ${c}`).join('; ') + '.' : ''}`
    const go = 'Em hãy tự làm ra giấy nhé!'
    const ans = `Đáp án là: ${answerText(q)}.${q.explain ? ' ' + q.explain : ''}`
    const read = Math.max(wt(q.text) + 1.4 * k, 0.3 + vd(qAsk) + 0.6)
    const qThink = Math.max(opts.thinkSec, vd(go) + 3.5)
    const reveal = Math.max((q.explain ? 7 : 5.5) * k, 0.5 + vd(ans) + 1.2)
    add({
      type: 'b-question', dur: read + qThink + reveal, read, think: qThink, q, idx: i, total: questions.length, part: 'Luyện tập', caption: '',
      say: [line(qAsk, 0.3), line(go, read + 0.1), line(ans, read + qThink + 0.5)], writes: [0.3, read + qThink + 0.2],
    })
  })

  // 7. Dặn dò
  const bye = `Hôm nay ${name} đã học xong bài ${topic.title}. Về nhà nhớ làm phiếu bài tập nhé! Hẹn gặp lại!`
  add({ type: 'b-outro', dur: Math.max(7.5 * k, 1.2 + vd(bye) + 1), part: 'Dặn dò', caption: bye, say: [line(bye, 1.2)], writes: [0.5, 1.6, 2.6] })

  let t = 0
  const events = []
  scenes.forEach((s, idx) => {
    s.start = t
    if (idx > 0) events.push({ at: t + 0.05, kind: 'erase' })
    for (const w of s.writes) events.push({ at: t + w, kind: 'chalk' })
    if (s.type === 'b-challenge') {
      for (let c = 1; c <= 3; c++) events.push({ at: t + s.tThink + s.think - c, kind: 'tick' })
      events.push({ at: t + s.tThink + s.think, kind: 'ding' })
    }
    if (s.type === 'b-question') {
      for (let c = 1; c <= Math.min(3, Math.floor(s.think)); c++) events.push({ at: t + s.read + s.think - c, kind: 'tick' })
      events.push({ at: t + s.read + s.think, kind: 'ding' })
    }
    if (s.type === 'b-outro') events.push({ at: t + 0.8, kind: 'fanfare' })
    for (const v of s.say) events.push({ at: t + v.at, kind: 'voice', text: v.text, buf: clips?.get(v.text) || null })
    t += s.dur
  })
  events.sort((a, b) => a.at - b.at)
  return { theme: 'board', scenes, duration: t, events, S, opts, music: opts.music, voiced: !!clips }
}

// ---------- Vẽ ----------
// Viết chữ phấn: hiện dần từ trái sang phải theo p (0 → 1)
function chalk(ctx, str, x, y, maxW, { size = 36, color = CHALK, align = 'left', p = 1, alpha = 1 } = {}) {
  const restore = swapFamily(CHALK_FONT)
  const L = layoutRich(ctx, str, maxW, size, 400)
  if (p > 0) {
    const total = L.lines.reduce((s, l) => s + l.w, 0) || 1
    let before = 0
    let head = null
    ctx.save()
    ctx.beginPath()
    L.lines.forEach((ln, i) => {
      const lx = align === 'center' ? x - ln.w / 2 : align === 'right' ? x - ln.w : x
      const ly = y + i * L.lineHeight
      const rev = clamp(p * total - before, 0, ln.w)
      if (rev > 0) {
        ctx.rect(lx - 6, ly - 6, rev + 12, L.lineHeight + 12)
        if (rev < ln.w) head = [lx + rev, ly + L.lineHeight / 2]
      }
      before += ln.w
    })
    ctx.clip()
    ctx.shadowColor = 'rgba(255,255,255,0.45)'
    ctx.shadowBlur = 4
    drawRich(ctx, str, x, y, maxW, { size, color, weight: 400, align, alpha: 0.96 * alpha })
    ctx.restore()
    if (head && p < 1) {
      // viên phấn đang viết
      ctx.save()
      ctx.translate(head[0] + 6, head[1] + 4)
      ctx.rotate(-0.6)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(-4, -26, 9, 30)
      ctx.restore()
    }
  }
  restore()
  return L.height
}

const chalkHeight = (ctx, str, maxW, size) => {
  const restore = swapFamily(CHALK_FONT)
  const h = layoutRich(ctx, str, maxW, size, 400).height
  restore()
  return h
}

// Nét vẽ phấn (đường, khung, vòng tròn) hiện dần theo p
function chalkStroke(ctx, pathFn, len, p, color = CHALK, width = 4) {
  if (p <= 0) return
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.globalAlpha *= 0.9
  ctx.shadowColor = 'rgba(255,255,255,0.4)'
  ctx.shadowBlur = 3
  ctx.setLineDash([len * clamp(p), len + 10])
  ctx.beginPath()
  pathFn()
  ctx.stroke()
  ctx.restore()
}

function boardBackground(ctx) {
  // khung gỗ
  const wood = ctx.createLinearGradient(0, 0, 0, H)
  wood.addColorStop(0, '#9a6a45')
  wood.addColorStop(1, '#7a4f31')
  ctx.fillStyle = wood
  ctx.fillRect(0, 0, W, H)
  // mặt bảng
  const g = ctx.createLinearGradient(0, 22, W, BOARD_BOTTOM)
  g.addColorStop(0, '#2f6049')
  g.addColorStop(1, '#244a39')
  ctx.fillStyle = g
  ctx.fillRect(22, 18, W - 44, BOARD_BOTTOM - 18)
  // vết phấn mờ đã lau
  ctx.save()
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.018 + rnd(i + 40) * 0.02})`
    ctx.beginPath()
    ctx.ellipse(40 + rnd(i) * (W - 80), 40 + rnd(i + 9) * (BOARD_BOTTOM - 80), 60 + rnd(i + 3) * 140, 18 + rnd(i + 5) * 40, rnd(i + 7) - 0.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
  // máng phấn
  ctx.fillStyle = '#6b4329'
  ctx.fillRect(10, BOARD_BOTTOM, W - 20, 16)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(900, BOARD_BOTTOM - 6, 34, 8)
  ctx.fillStyle = YELLOW
  ctx.fillRect(944, BOARD_BOTTOM - 6, 26, 8)
  ctx.fillStyle = PINK
  ctx.fillRect(980, BOARD_BOTTOM - 6, 30, 8)
  // dải phụ đề phía dưới
  ctx.fillStyle = '#3a271c'
  ctx.fillRect(0, BOARD_BOTTOM + 16, W, H - BOARD_BOTTOM - 16)
}

function eraser(ctx, x, y) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(-0.08)
  ctx.fillStyle = 'rgba(255,255,255,0.10)'
  ctx.fillRect(-W, -38, W, 76)
  rrect(ctx, -70, -34, 140, 68, 10)
  ctx.fillStyle = '#5b6cff'
  ctx.fill()
  ctx.fillStyle = '#d9d4c7'
  ctx.fillRect(-70, 14, 140, 20)
  ctx.restore()
}

function boardHeader(ctx, tl, s) {
  chalk(ctx, `Toán · ${tl.opts.topic.title}`, 60, 30, 820, { size: 26, alpha: 0.75 })
  if (s.part) chalk(ctx, s.part, W - 60, 30, 300, { size: 30, color: YELLOW, align: 'right' })
  chalkStroke(ctx, () => { ctx.moveTo(50, 84); ctx.lineTo(W - 50, 84) }, W, 1, 'rgba(246,243,234,0.35)', 2)
}

function strip(ctx, tl, s, t) {
  const speaking = tl.events.some((e) => e.kind === 'voice' && e.buf && t >= e.at && t < e.at + e.buf.duration)
  const bob = speaking ? Math.sin(t * 14) * 3 : Math.sin(t * 2) * 1.5
  setFont(ctx, 54, 400)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(TEACHER, 66, 664 + bob)
  if (s.caption) drawRich(ctx, s.caption, 120 + (W - 160) / 2, 630, W - 180, { size: 25, color: '#fff7e6', align: 'center' })
  // tiến độ
  ctx.fillStyle = 'rgba(255,255,255,0.12)'
  ctx.fillRect(0, H - 5, W, 5)
  ctx.fillStyle = YELLOW
  ctx.fillRect(0, H - 5, (W * t) / tl.duration, 5)
}

function sceneIntro(ctx, tl, s, lt) {
  const [w0, w1, w2] = s.writes
  const k = SPEED[tl.opts.speed] ?? 1
  chalk(ctx, s.date, 70, 40, 700, { size: 32, p: seg(lt, w0, w0 + 1.4 * k) })
  chalk(ctx, 'Toán', W / 2, 120, 400, { size: 64, color: YELLOW, align: 'center', p: seg(lt, w1, w1 + 0.5) })
  chalkStroke(ctx, () => { ctx.moveTo(W / 2 - 70, 210); ctx.lineTo(W / 2 + 70, 210) }, 140, seg(lt, w1 + 0.4, w1 + 0.8), YELLOW, 5)
  const th = chalk(ctx, tl.opts.topic.title, W / 2, 240, 1000, { size: 66, align: 'center', p: seg(lt, w2, w2 + 1.6 * k) })
  chalk(ctx, `Chào ${tl.opts.name}! ${tl.opts.avatar || ''}`, W / 2, 270 + th + 30, 900, { size: 48, color: PINK, align: 'center', p: seg(lt, w2 + 1.8 * k, w2 + 2.6 * k) })
  // hình vẽ phấn trang trí: mặt trời và ngôi sao
  const sp = seg(lt, 0.5, 2)
  chalkStroke(ctx, () => { ctx.arc(140, 470, 40, 0, Math.PI * 2) }, 260, sp, YELLOW, 4)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    chalkStroke(ctx, () => { ctx.moveTo(140 + Math.cos(a) * 54, 470 + Math.sin(a) * 54); ctx.lineTo(140 + Math.cos(a) * 72, 470 + Math.sin(a) * 72) }, 20, seg(sp, 0.5 + i * 0.05, 0.7 + i * 0.05), YELLOW, 4)
  }
  starPath(ctx, W - 150, 470, 50, seg(lt, 1.5, 3), BLUE)
}

function starPath(ctx, cx, cy, R, p, color) {
  chalkStroke(ctx, () => {
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const r = i % 2 ? R * 0.45 : R
      const x = cx + Math.cos(a) * r
      const y = cy + Math.sin(a) * r
      if (i) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
    }
  }, R * 8, p, color, 4)
}

function countdown(ctx, cx, cy, left, frac, r = 64) {
  chalkStroke(ctx, () => { ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac) }, Math.PI * 2 * r, 1, left <= 3 ? PINK : YELLOW, 7)
  chalk(ctx, String(left), cx, cy - 36, 200, { size: 64, color: left <= 3 ? PINK : CHALK, align: 'center' })
}

function sceneChallenge(ctx, tl, s, lt) {
  const k = SPEED[tl.opts.speed] ?? 1
  chalk(ctx, '🧩 Thử thách', 70, 100, 600, { size: 48, color: YELLOW, p: seg(lt, 0.3, 0.9) })
  const size = s.problem.length > 60 ? 42 : s.problem.length > 36 ? 50 : 58
  const h = chalk(ctx, s.problem, W / 2, 200, 1050, { size, align: 'center', p: seg(lt, 0.9, 0.9 + clamp(s.problem.length * 0.045, 0.8, 2.6) * k) })
  const cy = Math.max(440, 200 + h + 140)
  // khung quanh đề bài
  chalkStroke(ctx, () => rrect(ctx, 110, 180, W - 220, h + 40, 24), 2 * (W - 220 + h + 40), seg(lt, 1.2, 2.4), 'rgba(246,243,234,0.6)', 3)
  const end = s.tThink + s.think
  if (lt >= s.tThink && lt < end) {
    countdown(ctx, W / 2, cy, Math.ceil(end - lt), (end - lt) / s.think)
    chalk(ctx, 'Em thử làm ra giấy nhé…', W / 2, cy + 80, 800, { size: 32, color: BLUE, align: 'center' })
  }
  if (lt >= end) chalk(ctx, 'Hết giờ! Cùng xem cách giải nhé 👉', W / 2, cy - 30, 1000, { size: 44, color: PINK, align: 'center', p: seg(lt, end, end + 1) })
}

function sceneSolve(ctx, tl, s, lt) {
  const k = SPEED[tl.opts.speed] ?? 1
  chalk(ctx, '✏️ Cùng giải', 70, 100, 600, { size: 44, color: YELLOW, p: seg(lt, 0.2, 0.8) })
  const size = 36
  const maxW = 1060
  const hs = s.lines.map((l) => chalkHeight(ctx, l, maxW, size) + 14)
  const shown = s.at.filter((a) => lt >= a).length
  const top = 170
  const avail = 400
  let total = 0
  for (let i = 0; i < shown; i++) total += hs[i]
  let prevTotal = 0
  for (let i = 0; i < shown - 1; i++) prevTotal += hs[i]
  const st = shown ? easeInOut(seg(lt, s.at[shown - 1], s.at[shown - 1] + 0.5)) : 0
  const scroll = lerp(Math.max(0, prevTotal - avail), Math.max(0, total - avail), st)
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, top - 8, W, avail + 20)
  ctx.clip()
  let y = top - scroll
  s.lines.forEach((l, i) => {
    const t0 = s.at[i]
    if (lt < t0) return
    const last = i === s.lines.length - 1
    const p = seg(lt, t0, t0 + clamp(l.length * 0.045, 0.8, 2.6) * k)
    chalk(ctx, `${last ? '⇒ ' : `${i + 1}) `}${l}`, 90, y, maxW, { size, color: last ? YELLOW : CHALK, p })
    if (last && p >= 1) {
      chalkStroke(ctx, () => rrect(ctx, 76, y - 6, Math.min(maxW + 40, W - 150), hs[i], 14), 2 * (W + hs[i]), seg(lt, t0 + 1.4 * k, t0 + 2.2 * k), YELLOW, 4)
    }
    y += hs[i]
  })
  ctx.restore()
}

function paper(ctx, x, y, w, h, rot = -0.015) {
  ctx.save()
  ctx.translate(x + w / 2, y + h / 2)
  ctx.rotate(rot)
  ctx.shadowColor = 'rgba(0,0,0,0.35)'
  ctx.shadowBlur = 18
  ctx.shadowOffsetY = 8
  ctx.fillStyle = '#fffdf6'
  ctx.fillRect(-w / 2, -h / 2, w, h)
  ctx.shadowColor = 'transparent'
  // nam châm
  ;[[-w / 2 + 30, '#ff6b6b'], [w / 2 - 30, '#5b6cff']].forEach(([mx, c]) => {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.arc(mx, -h / 2 + 10, 16, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.45)'
    ctx.beginPath()
    ctx.arc(mx - 5, -h / 2 + 5, 5, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.restore()
}

function sceneFigure(ctx, tl, s, lt) {
  if (s.title) chalk(ctx, s.title, W / 2, 96, 1100, { size: 36, color: YELLOW, align: 'center', p: seg(lt, 0.3, 1.4) })
  const a = easeBack(seg(lt, 0.2, 0.8))
  ctx.save()
  ctx.translate(W / 2, 360)
  ctx.scale(a, a)
  ctx.translate(-W / 2, -360)
  paper(ctx, 120, 150, W - 240, 420)
  ctx.save()
  ctx.translate(W / 2, 360)
  ctx.rotate(-0.015)
  ctx.translate(-W / 2, -360)
  drawFigure(ctx, s.fig, seg(lt, 0.8, s.dur - 1.8), { x: 150, y: 180, w: W - 300, h: 370 }, tl.S)
  ctx.restore()
  ctx.restore()
}

function sceneRemember(ctx, tl, s, lt) {
  const k = SPEED[tl.opts.speed] ?? 1
  const bx = 70
  const by = 120
  const bw = W - 140
  const maxH = 450
  let size = 36
  const maxW = bw - 110
  let hs = s.bullets.map((b) => chalkHeight(ctx, b, maxW, size) + 16)
  while (hs.reduce((a, b) => a + b, 0) > maxH - 60 && size > 24) {
    size -= 2
    hs = s.bullets.map((b) => chalkHeight(ctx, b, maxW, size) + 16)
  }
  const bh = Math.min(maxH, Math.max(220, hs.reduce((a, b) => a + b, 0) + 70))
  chalkStroke(ctx, () => rrect(ctx, bx, by, bw, bh, 26), 2 * (bw + bh), seg(lt, 0, 1.2), YELLOW, 5)
  // nhãn GHI NHỚ đè lên khung
  ctx.fillStyle = '#2b5845'
  ctx.fillRect(W / 2 - 130, by - 26, 260, 52)
  chalk(ctx, '★ GHI NHỚ ★', W / 2, by - 30, 400, { size: 44, color: YELLOW, align: 'center', p: seg(lt, 0.4, 1.2) })
  let y = by + 40
  s.bullets.forEach((b, i) => {
    const t0 = s.at[i]
    if (lt >= t0) {
      chalk(ctx, '•', bx + 36, y, 40, { size, color: PINK })
      chalk(ctx, b, bx + 70, y, maxW, { size, p: seg(lt, t0, t0 + clamp(b.length * 0.045, 0.8, 2.6) * k) })
    }
    y += hs[i]
  })
}

function questionVisual(q) {
  if (!q.visual) return null
  if (q.visual.kind === 'fraction') return { kind: 'fracBars', items: [{ n: q.visual.n, d: q.visual.d, label: ' ' }] }
  if (q.visual.kind === 'angle') return { kind: 'angle', deg: q.visual.deg }
  return null
}

function sceneQuestion(ctx, tl, s, lt) {
  const k = SPEED[tl.opts.speed] ?? 1
  const q = s.q
  const revealT = s.read + s.think
  const revealed = lt >= revealT
  chalk(ctx, `📝 Bài ${s.idx + 1}/${s.total}`, 70, 100, 500, { size: 42, color: YELLOW, p: seg(lt, 0, 0.5) })
  let y = 165
  y += chalk(ctx, q.text, 80, y, 1000, { size: 38, p: seg(lt, 0.3, 0.3 + clamp(q.text.length * 0.045, 0.8, 2.6) * k) }) + 12
  const vis = questionVisual(q)
  if (vis) {
    paper(ctx, 330, y + 4, 620, 128, 0.01)
    drawFigure(ctx, vis, revealed ? 1 : Math.min(0.7, seg(lt, 0.5, 2)), { x: 350, y: y + 14, w: 580, h: 108 }, tl.S)
    y += 142
  }
  if (lt >= s.read && !revealed) {
    countdown(ctx, W - 140, 160, Math.ceil(revealT - lt), (revealT - lt) / s.think, 56)
  }
  if (q.type === 'choice') {
    const cw = 540
    q.choices.forEach((c, i) => {
      const x = 90 + (i % 2) * (cw + 30)
      const yy = y + Math.floor(i / 2) * 70
      const p = seg(lt, 1 + i * 0.35, 1.6 + i * 0.35)
      const correct = c === q.answer
      chalk(ctx, `${LETTERS[i]}. ${c}`, x, yy, cw - 20, { size: 36, color: revealed && !correct ? 'rgba(246,243,234,0.45)' : CHALK, p })
      if (revealed && correct) {
        const hgt = chalkHeight(ctx, `${LETTERS[i]}. ${c}`, cw - 20, 36)
        chalkStroke(ctx, () => ctx.ellipse(x + 22, yy + hgt / 2, 36, hgt / 2 + 8, 0, 0, Math.PI * 2), 260, seg(lt, revealT, revealT + 0.6), YELLOW, 5)
      }
    })
    y += Math.ceil(q.choices.length / 2) * 70
  } else {
    const ah = chalkHeight(ctx, answerText(q), 900, 42)
    const uy = y + Math.max(50, 26 + ah / 2 + 4)
    chalk(ctx, 'Đáp số:', 90, y, 300, { size: 38, p: seg(lt, 1, 1.4) })
    chalkStroke(ctx, () => { ctx.moveTo(230, uy); ctx.lineTo(560, uy) }, 330, seg(lt, 1.2, 1.6), 'rgba(246,243,234,0.6)', 3)
    if (revealed) chalk(ctx, answerText(q), 240, y + 26 - ah / 2, 900, { size: 42, color: YELLOW, p: seg(lt, revealT + 0.1, revealT + 0.9) })
    y += Math.max(70, ah / 2 + 60)
  }
  if (revealed) {
    chalk(ctx, '✓', W - 200, 150, 100, { size: 90, color: '#9dff9d', p: seg(lt, revealT + 0.3, revealT + 0.7) })
    if (q.explain) chalk(ctx, `💡 ${q.explain}`, 80, Math.min(y, 525), 1100, { size: 30, color: BLUE, p: seg(lt, revealT + 0.8, revealT + 0.8 + clamp(q.explain.length * 0.03, 0.8, 3) * k) })
  }
  s.caption = revealed ? 'Em làm đúng chưa? 🎉' : lt >= s.read ? 'Em hãy tự làm ra giấy nhé!' : 'Đọc kĩ đề bài nào…'
}

function sceneOutro(ctx, tl, s, lt) {
  ;[-1, 0, 1].forEach((i) => starPath(ctx, W / 2 + i * 150, 170 - (i === 0 ? 30 : 0), i === 0 ? 62 : 48, seg(lt, 0.3 + (i + 1) * 0.35, 1 + (i + 1) * 0.35), YELLOW))
  const [w0, w1, w2] = s.writes
  chalk(ctx, 'Hẹn gặp lại!', W / 2, 260, 900, { size: 76, color: YELLOW, align: 'center', p: seg(lt, w0, w0 + 1) })
  chalk(ctx, `Giỏi lắm ${tl.opts.name}! ${tl.opts.avatar || ''}`, W / 2, 380, 900, { size: 46, color: PINK, align: 'center', p: seg(lt, w1, w1 + 0.9) })
  chalk(ctx, '🏠 Bài về nhà: làm phiếu bài tập trên web', W / 2, 460, 1000, { size: 38, align: 'center', p: seg(lt, w2, w2 + 1.4) })
  const a = easeOut(seg(lt, 3, 3.6))
  if (a > 0) {
    ctx.save()
    ctx.globalAlpha = a
    setFont(ctx, 80, 400)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('👋', W - 160, 470 + Math.sin(lt * 6) * 6)
    ctx.restore()
  }
}

const DRAW = { 'b-intro': sceneIntro, 'b-challenge': sceneChallenge, 'b-solve': sceneSolve, 'b-figure': sceneFigure, 'b-remember': sceneRemember, 'b-question': sceneQuestion, 'b-outro': sceneOutro }

export const BOARD_LABEL = { 'b-intro': 'Mở bài', 'b-challenge': 'Thử thách', 'b-solve': 'Cùng giải', 'b-figure': 'Quan sát', 'b-remember': 'Ghi nhớ', 'b-outro': 'Dặn dò' }

export function renderBoardFrame(ctx, tl, t) {
  t = clamp(t, 0, tl.duration - 0.001)
  let s = tl.scenes[0]
  for (const sc of tl.scenes) if (t >= sc.start) s = sc
  const lt = t - s.start
  const idx = tl.scenes.indexOf(s)
  ctx.save()
  ctx.clearRect(0, 0, W, H)
  boardBackground(ctx)
  ctx.save()
  ctx.beginPath()
  ctx.rect(22, 18, W - 44, BOARD_BOTTOM - 18)
  ctx.clip()
  // chữ hiện sau khi lau bảng, mờ dần ở cuối cảnh
  ctx.save()
  ctx.globalAlpha = Math.min(idx > 0 ? seg(lt, 0.25, 0.55) : 1, 1 - seg(lt, s.dur - 0.25, s.dur)) + 0.0001
  if (s.type !== 'b-intro') boardHeader(ctx, tl, s)
  DRAW[s.type](ctx, tl, s, lt)
  ctx.restore()
  if (idx > 0 && lt < 0.7) eraser(ctx, lerp(-120, W + 220, easeInOut(seg(lt, 0, 0.65))), 330)
  ctx.restore()
  strip(ctx, tl, s, t)
  ctx.restore()
}
