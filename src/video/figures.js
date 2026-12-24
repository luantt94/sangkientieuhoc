// Hình minh hoạ động cho video. Mỗi hình: { w, h, draw(ctx, p) } với p = tiến độ 0 → 1.
import {
  INK, seg, lerp, easeOut, easeBack, easeInOut, shade, setFont, rrect, solid, box, ball, text, drawRich, arrow, clamp,
} from './canvasKit.js'
import { fmt } from '../lib/utils.js'

const YELLOW = '#ffc93c'
const BLUE = '#5b6cff'
const GREEN = '#2fbf71'
const RED = '#ff5d5d'
const ORANGE = '#ff8a3d'
const PALETTE = [BLUE, ORANGE, GREEN, '#e84393', '#9b59b6', '#13a89e']

const HANG = [
  ['Trăm', 'triệu'], ['Chục', 'triệu'], ['Triệu', ''],
  ['Trăm', 'nghìn'], ['Chục', 'nghìn'], ['Nghìn', ''],
  ['Trăm', ''], ['Chục', ''], ['Đơn vị', ''],
]
const LOP_COLORS = ['#c9a7ff', '#8ec5ff', '#ffd27a']

// ---------- Số ----------
function placeValue({ number, highlight }, S) {
  const digits = String(number).padStart(9, ' ').split('')
  const cw = 108
  const first = digits.findIndex((d) => d !== ' ')
  return {
    w: cw * 9 + 10, h: 300,
    draw(ctx, p) {
      ;['Lớp triệu', 'Lớp nghìn', 'Lớp đơn vị'].forEach((l, i) => {
        const a = easeOut(seg(p, i * 0.08, i * 0.08 + 0.2))
        ctx.save()
        ctx.globalAlpha = a
        box(ctx, S, 5 + i * cw * 3, 0, cw * 3 - 8, 52, LOP_COLORS[i], { depth: 6, r: 12 })
        text(ctx, S, l, 5 + i * cw * 3 + (cw * 3 - 8) / 2, 26, { size: 26 })
        ctx.restore()
      })
      HANG.forEach(([a, b], i) => {
        const al = easeOut(seg(p, 0.15 + i * 0.02, 0.35 + i * 0.02))
        ctx.save()
        ctx.globalAlpha = al
        box(ctx, S, 5 + i * cw, 62, cw - 8, 66, shade(LOP_COLORS[Math.floor(i / 3)], 0.55), { depth: 4, r: 10 })
        text(ctx, S, a, 5 + i * cw + (cw - 8) / 2, b ? 84 : 95, { size: 20, weight: 700 })
        if (b) text(ctx, S, b, 5 + i * cw + (cw - 8) / 2, 108, { size: 18, weight: 700 })
        ctx.restore()
      })
      digits.forEach((d, i) => {
        const x = 5 + i * cw
        const isHl = highlight === i
        const glow = isHl ? 0.5 + 0.5 * Math.sin(p * 30) : 0
        const cellColor = isHl && p > 0.7 ? shade(YELLOW, glow * 0.3) : '#ffffff'
        box(ctx, S, x, 140, cw - 8, 130, cellColor, { depth: 8, r: 14, stroke: '#d8d0bf', lineWidth: 2 })
        if (d === ' ') return
        const k = i - first
        const t = easeBack(seg(p, 0.35 + k * 0.045, 0.5 + k * 0.045))
        if (t <= 0) return
        const y = lerp(60, 205, t)
        text(ctx, S, d, x + (cw - 8) / 2, y, { size: 78, depth: 6, color: isHl && p > 0.7 ? '#7a4f00' : INK, alpha: clamp(t * 1.5) })
      })
    },
  }
}

function numberLine({ start, step = 1, count = 5, marks = {} }, S) {
  const Wd = 1050
  const gap = (Wd - 80) / (count - 1)
  return {
    w: Wd, h: 230,
    draw(ctx, p) {
      const lp = easeInOut(seg(p, 0, 0.3))
      ctx.strokeStyle = INK
      ctx.lineWidth = 6
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(10, 120)
      ctx.lineTo(10 + (Wd - 20) * lp, 120)
      ctx.stroke()
      if (lp > 0.95) arrow(ctx, Wd - 40, 120, Wd - 5, 120, INK, 6)
      for (let i = 0; i < count; i++) {
        const v = start + i * step
        const x = 40 + i * gap
        const a = easeOut(seg(p, 0.2 + i * 0.05, 0.35 + i * 0.05))
        if (a <= 0) continue
        ctx.globalAlpha = a
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.moveTo(x, 104)
        ctx.lineTo(x, 136)
        ctx.stroke()
        const m = marks[v]
        text(ctx, S, fmt(v), x, 172, { size: m ? 30 : 26, color: m ? (m.color || '#c48a00') : INK, weight: m ? 900 : 700 })
        ctx.globalAlpha = 1
        if (m) {
          const b = easeBack(seg(p, 0.5 + i * 0.05, 0.65 + i * 0.05))
          if (b > 0) {
            ball(ctx, S, x, 120 - 40 * (1 - b), 16 * b, m.color || YELLOW)
            if (m.label) text(ctx, S, m.label, x, 60, { size: 24, color: m.color || '#c48a00', alpha: b })
          }
        }
      }
    },
  }
}

function round({ low, high, value }, S) {
  const Wd = 1000
  const X = (v) => 60 + ((v - low) / (high - low)) * (Wd - 120)
  const nearer = value - low >= (high - low) / 2 ? high : low
  return {
    w: Wd, h: 240,
    draw(ctx, p) {
      ctx.strokeStyle = INK
      ctx.lineWidth = 6
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(30, 130)
      ctx.lineTo(30 + (Wd - 60) * easeInOut(seg(p, 0, 0.2)), 130)
      ctx.stroke()
      ;[low, (low + high) / 2, high].forEach((v, i) => {
        const a = seg(p, 0.15 + i * 0.05, 0.3 + i * 0.05)
        ctx.globalAlpha = a
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.moveTo(X(v), 112)
        ctx.lineTo(X(v), 148)
        ctx.stroke()
        const win = v === nearer && p > 0.75
        text(ctx, S, fmt(v), X(v), 186, { size: win ? 34 : 28, color: win ? GREEN : i === 1 ? '#9aa' : INK, weight: win ? 900 : 700 })
        ctx.globalAlpha = 1
      })
      const mv = easeOut(seg(p, 0.35, 0.6))
      if (mv > 0) {
        const x = lerp(X(low), X(value), mv)
        ball(ctx, S, x, 130, 18, RED)
        text(ctx, S, fmt(value), x, 72, { size: 32, color: RED, depth: 3 })
      }
      const ar = easeOut(seg(p, 0.65, 0.85))
      if (ar > 0) {
        ctx.setLineDash([10, 8])
        arrow(ctx, X(value), 100, lerp(X(value), X(nearer), ar), 100, GREEN, 5)
        ctx.setLineDash([])
      }
    },
  }
}

function dotPairs({ n }, S) {
  const pairs = Math.ceil(n / 2)
  return {
    w: pairs * 110 + 20, h: 250,
    draw(ctx, p) {
      for (let i = 0; i < n; i++) {
        const col = Math.floor(i / 2)
        const row = i % 2
        const t = easeBack(seg(p, 0.05 + i * 0.04, 0.2 + i * 0.04))
        const alone = n % 2 === 1 && i === n - 1
        if (t > 0) ball(ctx, S, 65 + col * 110, 65 + row * 110 - (1 - t) * 60, 36 * t, alone && p > 0.7 ? RED : BLUE)
      }
      const pt = seg(p, 0.55, 0.75)
      for (let i = 0; i < Math.floor(n / 2); i++) {
        if (pt <= i / pairs) continue
        ctx.save()
        ctx.strokeStyle = GREEN
        ctx.lineWidth = 5
        ctx.setLineDash([10, 7])
        rrect(ctx, 18 + i * 110, 15, 94, 210, 47)
        ctx.stroke()
        ctx.restore()
      }
    },
  }
}

function dotGrid({ rows, cols }, S) {
  const g = 70
  const size = Math.max(rows, cols) * g + 40
  return {
    w: size + 260, h: size,
    draw(ctx, p) {
      const rot = easeInOut(seg(p, 0.45, 0.65)) * (Math.PI / 2)
      const cx = size / 2
      const cy = size / 2
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rot)
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c
          const t = easeBack(seg(p, 0.02 + i * 0.012, 0.15 + i * 0.012))
          if (t > 0) ball(ctx, S, (c - (cols - 1) / 2) * g, (r - (rows - 1) / 2) * g, 24 * t, p > 0.55 ? ORANGE : BLUE)
        }
      }
      ctx.restore()
      const lbl = p < 0.5 ? `${rows} × ${cols} = ${rows * cols}` : `${cols} × ${rows} = ${rows * cols}`
      text(ctx, S, lbl, size + 130, cy, { size: 42, color: p < 0.5 ? BLUE : ORANGE, depth: 4, alpha: seg(p, 0.2, 0.3) })
    },
  }
}

function groups({ groups: G, per, active, emoji = '🍬' }, S) {
  const showPer = Math.min(per, 8)
  const cols = showPer > 4 ? 4 : 2
  const rowsN = Math.ceil(showPer / cols)
  const gw = cols * 56 + 30
  const gh = rowsN * 56 + 70
  return {
    w: G * (gw + 24), h: gh + 20,
    draw(ctx, p) {
      for (let g = 0; g < G; g++) {
        const x = g * (gw + 24)
        const on = g < active && p > 0.6
        const a = easeBack(seg(p, g * 0.06, 0.2 + g * 0.06))
        if (a <= 0) continue
        ctx.save()
        ctx.translate(x + gw / 2, gh / 2)
        ctx.scale(a, a)
        ctx.translate(-gw / 2, -gh / 2)
        box(ctx, S, 0, 0, gw, gh, on ? '#dff7ea' : '#ffffff', { depth: 8, stroke: on ? GREEN : '#d8d0bf', lineWidth: on ? 5 : 3, r: 20 })
        for (let i = 0; i < showPer; i++) {
          const t = seg(p, 0.2 + (g * per + i) * 0.008, 0.3 + (g * per + i) * 0.008)
          if (t <= 0) continue
          ctx.globalAlpha = t
          setFont(ctx, 40, 400)
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(emoji, 43 + (i % cols) * 56, 40 + Math.floor(i / cols) * 56)
          ctx.globalAlpha = 1
        }
        text(ctx, S, per > showPer ? `${per} cái` : `${per}`, gw / 2, gh - 22, { size: 24, color: on ? GREEN : '#888' })
        ctx.restore()
      }
    },
  }
}

// ---------- Phép tính ----------
function column({ a, b, op, result, partials }, S) {
  const rows = [String(a), String(b), ...(partials || []).map(String), String(result)]
  const shift = (i) => (partials && i >= 2 && i < 2 + partials.length ? i - 2 : 0)
  const width = Math.max(...rows.map((r, i) => r.length + shift(i))) + 1
  const cw = 62
  const rh = 78
  const nLines = rows.length + (partials ? 1 : 0)
  return {
    w: width * cw + 40, h: nLines * rh + 40,
    draw(ctx, p) {
      let y = 20
      const drawNum = (str, row, sh, color, revealFrom, revealTo, rightToLeft) => {
        const chars = str.split('')
        chars.forEach((ch, k) => {
          const col = width - sh - (chars.length - k)
          const order = rightToLeft ? chars.length - 1 - k : k
          const t = easeBack(seg(p, revealFrom + ((revealTo - revealFrom) * order) / chars.length, revealFrom + ((revealTo - revealFrom) * (order + 1)) / chars.length))
          if (t <= 0) return
          text(ctx, S, ch, 30 + col * cw + cw / 2, y + rh / 2 + (1 - t) * -30, { size: 58, color, depth: 5, alpha: clamp(t * 1.4), weight: 800 })
        })
        void row
      }
      drawNum(rows[0], 0, 0, INK, 0, 0.12)
      y += rh
      drawNum(rows[1], 1, 0, INK, 0.1, 0.22)
      text(ctx, S, op, 30 + cw / 2, y + rh / 2, { size: 54, color: RED, alpha: seg(p, 0.2, 0.26) })
      y += rh
      const line = (yy, a0) => {
        const lt = easeOut(seg(p, a0, a0 + 0.08))
        if (lt <= 0) return
        ctx.fillStyle = INK
        ctx.fillRect(30, yy - 8, width * cw * lt, 5)
      }
      line(y, 0.26)
      if (partials) {
        partials.forEach((pp, i) => {
          drawNum(String(pp), 2 + i, i, BLUE, 0.32 + i * 0.2, 0.5 + i * 0.2, true)
          y += rh
        })
        line(y, 0.72)
        drawNum(String(result), 0, 0, GREEN, 0.75, 0.95, true)
      } else {
        drawNum(String(result), 0, 0, GREEN, 0.32, 0.9, true)
      }
    },
  }
}

function longDiv({ dividend, divisor }, S) {
  const s = String(dividend)
  const steps = []
  let cur = 0
  let q = ''
  for (let i = 0; i < s.length; i++) {
    cur = cur * 10 + Number(s[i])
    if (q === '' && cur < divisor && i < s.length - 1) continue
    const digit = Math.floor(cur / divisor)
    q += digit
    const rem = cur - digit * divisor
    steps.push({ upto: i, rem })
    cur = rem
  }
  const lines = steps.map((st, k) => (k < steps.length - 1 ? { t: String(st.rem) + s[steps[k + 1].upto], end: steps[k + 1].upto } : { t: String(st.rem), end: st.upto }))
  const cw = 56
  const rh = 72
  const leftW = s.length * cw + 20
  const rightW = Math.max(String(divisor).length, q.length) * cw + 30
  return {
    w: leftW + rightW + 20, h: (lines.length + 1) * rh + 30,
    draw(ctx, p) {
      const n = steps.length
      const charAt = (str, endIdx, color, t, y) => {
        str.split('').forEach((ch, k) => {
          const col = endIdx - (str.length - 1 - k)
          text(ctx, S, ch, 10 + col * cw + cw / 2, y, { size: 54, color, depth: 4, alpha: t })
        })
      }
      charAt(s, s.length - 1, INK, seg(p, 0, 0.08), rh / 2 + 10)
      text(ctx, S, String(divisor), leftW + 20 + rightW / 2 - 10, rh / 2 + 10, { size: 54, alpha: seg(p, 0.04, 0.1), depth: 4 })
      ctx.fillStyle = INK
      ctx.fillRect(leftW, 6, 5, (lines.length + 1) * rh * easeOut(seg(p, 0.08, 0.15)))
      ctx.fillRect(leftW, rh + 8, rightW * easeOut(seg(p, 0.1, 0.16)), 5)
      for (let k = 0; k < n; k++) {
        const a = 0.18 + (k / n) * 0.75
        const b = 0.18 + ((k + 1) / n) * 0.75
        const tq = easeBack(seg(p, a, a + (b - a) * 0.4))
        if (tq > 0) text(ctx, S, q[k], leftW + 30 + k * cw + cw / 2, rh * 1.6 + 10, { size: 54, color: GREEN, depth: 4, alpha: clamp(tq) })
        const tl = easeOut(seg(p, a + (b - a) * 0.4, b))
        if (tl > 0) charAt(lines[k].t, lines[k].end, k === n - 1 ? RED : '#6b7090', tl, rh * (k + 1) + rh / 2 + 10)
      }
    },
  }
}

function tape({ big, small, sum, diff, bigLabel = 'Số lớn', smallLabel = 'Số bé' }, S) {
  const scale = 640 / big
  const ws = small * scale
  const wb = big * scale
  return {
    w: 1060, h: 280,
    draw(ctx, p) {
      text(ctx, S, bigLabel, 0, 80, { size: 32, align: 'left' })
      text(ctx, S, smallLabel, 0, 200, { size: 32, align: 'left' })
      const g1 = easeOut(seg(p, 0.05, 0.3))
      const g2 = easeOut(seg(p, 0.25, 0.45))
      box(ctx, S, 170, 55, ws * g1, 50, BLUE, { depth: 10, r: 8 })
      box(ctx, S, 170, 175, ws * g1, 50, BLUE, { depth: 10, r: 8 })
      if (g2 > 0) box(ctx, S, 170 + ws + 4, 55, (wb - ws - 4) * g2, 50, ORANGE, { depth: 10, r: 8 })
      const ta = seg(p, 0.45, 0.6)
      text(ctx, S, `Hiệu ${diff}`, 170 + ws + (wb - ws) / 2, 28, { size: 28, color: ORANGE, alpha: ta, depth: 2 })
      const tb = easeOut(seg(p, 0.6, 0.8))
      if (tb > 0) {
        ctx.save()
        ctx.globalAlpha = tb
        ctx.strokeStyle = INK
        ctx.lineWidth = 5
        ctx.beginPath()
        const bx = 180 + wb + 20
        ctx.moveTo(bx, 55)
        ctx.quadraticCurveTo(bx + 40, 55, bx + 40, 140)
        ctx.quadraticCurveTo(bx + 40, 225, bx, 225)
        ctx.stroke()
        text(ctx, S, `Tổng ${sum}`, bx + 60, 140, { size: 34, align: 'left', depth: 3 })
        ctx.restore()
      }
      // gợi ý "bớt phần hơn"
      const cut = seg(p, 0.82, 0.95)
      if (cut > 0) {
        ctx.save()
        ctx.globalAlpha = cut
        ctx.setLineDash([10, 8])
        ctx.strokeStyle = RED
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.moveTo(170 + ws + 2, 40)
        ctx.lineTo(170 + ws + 2, 245)
        ctx.stroke()
        ctx.restore()
      }
    },
  }
}

function bars({ data, avg, level }, S) {
  const max = Math.max(...data.map((d) => d[1]), avg || 0)
  const bw = 100
  const gap = 60
  const Wd = data.length * (bw + gap) + 120
  const base = 360
  const hOf = (v) => (v / max) * 290
  return {
    w: Wd, h: 420,
    draw(ctx, p) {
      ctx.fillStyle = INK
      ctx.fillRect(40, base, (Wd - 60) * easeOut(seg(p, 0, 0.15)), 5)
      const lv = level ? easeInOut(seg(p, 0.6, 0.85)) : 0
      data.forEach(([label, v], i) => {
        const grow = easeOut(seg(p, 0.1 + i * 0.07, 0.35 + i * 0.07))
        const target = lerp(v, avg ?? v, lv)
        const h = hOf(target) * grow
        const x = 80 + i * (bw + gap)
        const c = PALETTE[i % PALETTE.length]
        if (S.is3d) {
          const d = 22
          ctx.fillStyle = shade(c, -0.3)
          ctx.beginPath()
          ctx.moveTo(x + bw, base - h); ctx.lineTo(x + bw + d, base - h - d * 0.6); ctx.lineTo(x + bw + d, base - d * 0.6); ctx.lineTo(x + bw, base); ctx.closePath()
          ctx.fill()
          ctx.fillStyle = shade(c, 0.3)
          ctx.beginPath()
          ctx.moveTo(x, base - h); ctx.lineTo(x + d, base - h - d * 0.6); ctx.lineTo(x + bw + d, base - h - d * 0.6); ctx.lineTo(x + bw, base - h); ctx.closePath()
          ctx.fill()
          ctx.fillStyle = c
          ctx.fillRect(x, base - h, bw, h)
        } else {
          ctx.fillStyle = c
          rrect(ctx, x, base - h, bw, h, 8)
          ctx.fill()
        }
        if (grow > 0.9) text(ctx, S, String(Math.round(target * 10) / 10), x + bw / 2, base - h - 30, { size: 30 })
        text(ctx, S, label, x + bw / 2, base + 32, { size: 24, weight: 700 })
      })
      if (avg !== undefined) {
        const a = seg(p, 0.45, 0.55)
        if (a > 0) {
          ctx.save()
          ctx.globalAlpha = a
          ctx.setLineDash([14, 10])
          ctx.strokeStyle = RED
          ctx.lineWidth = 4
          ctx.beginPath()
          ctx.moveTo(40, base - hOf(avg))
          ctx.lineTo(Wd - 20, base - hOf(avg))
          ctx.stroke()
          ctx.restore()
          text(ctx, S, `TBC = ${avg}`, Wd - 20, base - hOf(avg) - 22, { size: 26, color: RED, align: 'right', alpha: a })
        }
      }
    },
  }
}

// ---------- Đo lường ----------
function ladder({ units, factor, from, to }, S) {
  const step = 150
  const fi = units.indexOf(from)
  const ti = units.indexOf(to)
  return {
    w: units.length * step + 120, h: units.length * 90 + 40,
    draw(ctx, p) {
      units.forEach((u, i) => {
        const t = easeBack(seg(p, i * 0.08, 0.2 + i * 0.08))
        if (t <= 0) return
        const x = i * step
        const y = i * 90
        const inPath = i >= Math.min(fi, ti) && i <= Math.max(fi, ti) && p > 0.5
        ctx.save()
        ctx.globalAlpha = clamp(t)
        box(ctx, S, x, y + (1 - t) * 30, 130, 70, inPath ? YELLOW : BLUE, { depth: 12, r: 16 })
        text(ctx, S, u, x + 65, y + 35 + (1 - t) * 30, { size: 34, color: inPath ? '#5a3d00' : '#fff', depth: 2 })
        ctx.restore()
        if (i < units.length - 1) {
          const at = seg(p, 0.3 + i * 0.05, 0.4 + i * 0.05)
          if (at > 0) {
            ctx.globalAlpha = at
            arrow(ctx, x + 120, y + 78, x + step + 30, y + 98, RED, 4)
            text(ctx, S, `× ${factor}`, x + step + 60, y + 70, { size: 24, color: RED, align: 'left' })
            ctx.globalAlpha = 1
          }
        }
      })
    },
  }
}

function grid10({ label = '1 dm² = 100 cm²', small = '1 cm²' }, S) {
  const c = 38
  return {
    w: c * 10 + 330, h: c * 10 + 30,
    draw(ctx, p) {
      const n = Math.floor(seg(p, 0.1, 0.75) * 100)
      for (let i = 0; i < 100; i++) {
        const x = (i % 10) * c
        const y = Math.floor(i / 10) * c
        ctx.fillStyle = i === 0 ? ORANGE : i < n ? '#ffe9a8' : '#fffdf5'
        ctx.fillRect(x + 1, y + 1, c - 2, c - 2)
      }
      ctx.strokeStyle = '#c9b98f'
      ctx.lineWidth = 1
      for (let i = 0; i <= 10; i++) {
        ctx.beginPath(); ctx.moveTo(i * c, 0); ctx.lineTo(i * c, c * 10); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(0, i * c); ctx.lineTo(c * 10, i * c); ctx.stroke()
      }
      ctx.strokeStyle = INK
      ctx.lineWidth = 5
      ctx.strokeRect(0, 0, c * 10, c * 10)
      text(ctx, S, `Đếm: ${Math.max(1, n)} ô`, c * 10 + 40, 120, { size: 32, align: 'left', alpha: seg(p, 0.1, 0.15) })
      text(ctx, S, `← ${small}`, c + 14, c / 2, { size: 22, color: ORANGE, align: 'left', alpha: seg(p, 0.05, 0.1) })
      text(ctx, S, label, c * 10 + 40, 200, { size: 36, align: 'left', color: GREEN, depth: 3, alpha: seg(p, 0.78, 0.88) })
    },
  }
}

function clock(_, S) {
  return {
    w: 380, h: 340,
    draw(ctx, p) {
      const cx = 170
      const cy = 170
      if (S.is3d) {
        ctx.fillStyle = '#c9c4ff'
        ctx.beginPath(); ctx.arc(cx + 6, cy + 12, 150, 0, Math.PI * 2); ctx.fill()
      }
      ctx.fillStyle = '#fff'
      ctx.strokeStyle = INK
      ctx.lineWidth = 8
      ctx.beginPath(); ctx.arc(cx, cy, 150, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2
        const r1 = i % 5 === 0 ? 122 : 134
        ctx.lineWidth = i % 5 === 0 ? 5 : 2
        ctx.beginPath()
        ctx.moveTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a))
        ctx.lineTo(cx + 142 * Math.cos(a), cy + 142 * Math.sin(a))
        ctx.stroke()
      }
      const secs = seg(p, 0.1, 0.9) * 60
      const hand = (frac, len, w, color) => {
        const a = frac * Math.PI * 2 - Math.PI / 2
        ctx.strokeStyle = color
        ctx.lineWidth = w
        ctx.lineCap = 'round'
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + len * Math.cos(a), cy + len * Math.sin(a)); ctx.stroke()
      }
      hand(10 / 12, 70, 10, INK)
      hand((10 + secs / 60) / 60, 105, 7, INK)
      hand(secs / 60, 128, 4, RED)
      ctx.fillStyle = RED
      ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill()
      text(ctx, S, `${Math.floor(secs)} giây`, cx, 330, { size: 30, color: RED })
    },
  }
}

// ---------- Hình học ----------
function angle({ deg }, S) {
  const kind = deg < 90 ? 'Góc nhọn' : deg === 90 ? 'Góc vuông' : deg < 180 ? 'Góc tù' : 'Góc bẹt'
  return {
    w: 760, h: 380,
    draw(ctx, p) {
      const cx = 380
      const cy = 300
      const r = 260
      const cur = deg * easeInOut(seg(p, 0.15, 0.7))
      const rad = (cur * Math.PI) / 180
      ctx.lineCap = 'round'
      const arm = (a, color) => {
        if (S.is3d) {
          ctx.strokeStyle = shade(color, -0.4)
          ctx.lineWidth = 14
          ctx.beginPath(); ctx.moveTo(cx + 4, cy + 7); ctx.lineTo(cx + 4 + r * Math.cos(a), cy + 7 - r * Math.sin(a)); ctx.stroke()
        }
        ctx.strokeStyle = color
        ctx.lineWidth = 12
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + r * Math.cos(a), cy - r * Math.sin(a)); ctx.stroke()
      }
      arm(0, BLUE)
      arm(rad, ORANGE)
      ctx.fillStyle = 'rgba(255,93,93,.18)'
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 90, 0, -rad, true); ctx.closePath(); ctx.fill()
      ctx.strokeStyle = RED
      ctx.lineWidth = 5
      ctx.beginPath(); ctx.arc(cx, cy, 90, 0, -rad, true); ctx.stroke()
      ball(ctx, S, cx, cy, 13, INK)
      const mid = -rad / 2
      text(ctx, S, `${Math.round(cur)}°`, cx + 140 * Math.cos(mid), cy + 140 * Math.sin(mid), { size: 40, color: RED, depth: 3 })
      const k = easeBack(seg(p, 0.75, 0.9))
      if (k > 0) {
        ctx.save()
        ctx.translate(cx, 40)
        ctx.scale(k, k)
        box(ctx, S, -150, -32, 300, 64, YELLOW, { depth: 10, r: 32 })
        text(ctx, S, kind, 0, 0, { size: 38, color: '#5a3d00' })
        ctx.restore()
      }
    },
  }
}

function shape({ shapeKind: kind }, S) {
  return {
    w: 760, h: 420,
    draw(ctx, p) {
      const t = easeInOut(seg(p, 0.05, 0.45))
      const lineSeg = (x1, y1, x2, y2, tt, color = INK, w = 9) => {
        if (tt <= 0) return
        if (S.is3d) {
          ctx.strokeStyle = shade(color, -0.5)
          ctx.lineWidth = w + 2
          ctx.beginPath(); ctx.moveTo(x1 + 4, y1 + 7); ctx.lineTo(lerp(x1, x2, tt) + 4, lerp(y1, y2, tt) + 7); ctx.stroke()
        }
        ctx.strokeStyle = color
        ctx.lineWidth = w
        ctx.lineCap = 'round'
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, tt), lerp(y1, y2, tt)); ctx.stroke()
      }
      const poly = (pts, fill) => {
        solid(ctx, S, () => {
          ctx.beginPath()
          pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
          ctx.closePath()
        }, fill, { depth: 14 })
        ctx.globalAlpha = 1
        for (let i = 0; i < pts.length; i++) {
          const [x1, y1] = pts[i]
          const [x2, y2] = pts[(i + 1) % pts.length]
          lineSeg(x1, y1, x2, y2, 1, INK, 6)
        }
      }
      const tick = (x, y, a, n, color) => {
        for (let k = 0; k < n; k++) {
          const ox = (k - (n - 1) / 2) * 10 * Math.cos(a)
          const oy = (k - (n - 1) / 2) * 10 * Math.sin(a)
          ctx.strokeStyle = color
          ctx.lineWidth = 5
          ctx.beginPath()
          ctx.moveTo(x + ox - 12 * Math.sin(a), y + oy + 12 * Math.cos(a))
          ctx.lineTo(x + ox + 12 * Math.sin(a), y + oy - 12 * Math.cos(a))
          ctx.stroke()
        }
      }
      const show = seg(p, 0.5, 0.65)
      if (kind === 'perp') {
        lineSeg(80, 270, 680, 270, t, BLUE)
        lineSeg(380, 30, 380, 400, t, ORANGE)
        if (show > 0) {
          ctx.globalAlpha = show
          ctx.strokeStyle = RED
          ctx.lineWidth = 5
          ;[[1, -1], [-1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
            ctx.beginPath(); ctx.moveTo(380 + 34 * sx, 270); ctx.lineTo(380 + 34 * sx, 270 + 34 * sy); ctx.lineTo(380, 270 + 34 * sy); ctx.stroke()
          })
          ctx.globalAlpha = 1
          text(ctx, S, '4 góc vuông chung đỉnh', 560, 60, { size: 30, color: RED, alpha: show })
        }
      } else if (kind === 'parallel') {
        lineSeg(60, 130, 700, 130, t, BLUE)
        lineSeg(60, 290, 700, 290, t, ORANGE)
        if (show > 0) {
          ctx.globalAlpha = show
          ctx.setLineDash([10, 10])
          for (const x of [200, 380, 560]) arrow(ctx, x, 140, x, 280, '#9aa', 3)
          ctx.setLineDash([])
          ctx.globalAlpha = 1
          text(ctx, S, 'Khoảng cách luôn bằng nhau – không bao giờ cắt nhau', 380, 380, { size: 26, color: RED, alpha: show })
        }
      } else if (kind === 'parallelogram') {
        const a = easeBack(seg(p, 0.05, 0.35))
        ctx.save(); ctx.translate(380, 210); ctx.scale(a, a); ctx.translate(-380, -210)
        poly([[220, 90], [620, 90], [540, 330], [140, 330]], '#dfe3ff')
        ctx.restore()
        if (show > 0) {
          ctx.globalAlpha = show
          tick(420, 90, 0, 1, RED); tick(340, 330, 0, 1, RED)
          tick(180, 210, Math.atan2(240, -80), 2, GREEN); tick(580, 210, Math.atan2(240, -80), 2, GREEN)
          ctx.globalAlpha = 1
          text(ctx, S, 'Cạnh đối diện song song và bằng nhau', 380, 390, { size: 28, color: RED, alpha: show })
        }
      } else if (kind === 'rhombus') {
        const a = easeBack(seg(p, 0.05, 0.35))
        ctx.save(); ctx.translate(380, 200); ctx.scale(a, a); ctx.translate(-380, -200)
        poly([[380, 20], [540, 200], [380, 380], [220, 200]], '#fff0c9')
        ctx.restore()
        if (show > 0) {
          ctx.globalAlpha = show
          tick(460, 110, Math.atan2(180, 160), 1, RED); tick(460, 290, Math.atan2(-180, 160), 1, RED)
          tick(300, 290, Math.atan2(180, 160), 1, RED); tick(300, 110, Math.atan2(-180, 160), 1, RED)
          ctx.globalAlpha = 1
          text(ctx, S, '4 cạnh bằng nhau', 650, 200, { size: 30, color: RED, alpha: show })
        }
      }
    },
  }
}

function rectGrid({ w, h }, S) {
  const u = Math.min(70, Math.floor(520 / Math.max(w, h * 1.4)))
  return {
    w: w * u + 220, h: h * u + 90,
    draw(ctx, p) {
      const n = w * h
      const filled = Math.floor(seg(p, 0.15, 0.7) * n)
      if (S.is3d) {
        ctx.fillStyle = 'rgba(30,30,60,.2)'
        ctx.fillRect(10, 14, w * u, h * u)
      }
      for (let i = 0; i < n; i++) {
        const x = (i % w) * u
        const y = Math.floor(i / w) * u
        ctx.fillStyle = i < filled ? (w === h ? '#c8f0d9' : '#d9ddff') : '#ffffff'
        ctx.fillRect(x, y, u, u)
        ctx.strokeStyle = '#aab'
        ctx.lineWidth = 1.5
        ctx.strokeRect(x, y, u, u)
        if (i < filled && n <= 60) text(ctx, S, String(i + 1), x + u / 2, y + u / 2, { size: Math.min(22, u * 0.4), color: '#6b7090', weight: 700 })
      }
      ctx.strokeStyle = INK
      ctx.lineWidth = 6
      ctx.strokeRect(0, 0, w * u, h * u)
      const lt = seg(p, 0.72, 0.85)
      text(ctx, S, `${w} cm`, (w * u) / 2, h * u + 40, { size: 34, alpha: lt })
      text(ctx, S, `${h} cm`, w * u + 20, (h * u) / 2, { size: 34, align: 'left', alpha: lt })
      text(ctx, S, `${filled || 0} ô vuông 1 cm²`, w * u + 20, (h * u) / 2 + 60, { size: 26, color: BLUE, align: 'left', alpha: seg(p, 0.15, 0.2) })
    },
  }
}

// ---------- Phân số ----------
function pie(ctx, S, cx, cy, r, n, d, color, t = 1, highlightSet) {
  const depth = S.is3d ? 22 : 0
  const ry = S.is3d ? r * 0.62 : r
  const isOn = (i) => (highlightSet ? highlightSet.has(i) : i < n * t)
  const slices = (yOff, sideShade, stroke) => {
    for (let i = 0; i < d; i++) {
      const a0 = (i / d) * Math.PI * 2 - Math.PI / 2
      const a1 = ((i + 1) / d) * Math.PI * 2 - Math.PI / 2
      const base = isOn(i) ? color : '#ffffff'
      ctx.beginPath()
      ctx.moveTo(cx, cy + yOff)
      ctx.ellipse(cx, cy + yOff, r, ry, 0, a0, a1)
      ctx.closePath()
      ctx.fillStyle = sideShade ? shade(base, sideShade) : base
      ctx.fill()
      if (stroke) {
        ctx.strokeStyle = INK
        ctx.lineWidth = 3
        ctx.stroke()
      }
    }
  }
  // độ dày của "chiếc bánh" ở chế độ 3D
  for (let l = depth; l > 0; l -= 2) slices(l, -0.3, false)
  slices(0, 0, true)
}

function fracShow({ n, d }, S) {
  return {
    w: 1000, h: 360,
    draw(ctx, p) {
      const a = easeBack(seg(p, 0, 0.2))
      ctx.save(); ctx.translate(170, 170); ctx.scale(a, a)
      pie(ctx, S, 0, 0, 150, n, d, YELLOW, seg(p, 0.25, 0.65))
      ctx.restore()
      const bw = 480
      const cell = bw / d
      for (let i = 0; i < d; i++) {
        const on = i < n * seg(p, 0.25, 0.65)
        box(ctx, S, 420 + i * cell, 110, cell - 4, 100, on ? YELLOW : '#ffffff', { depth: 10, r: 6, stroke: INK, lineWidth: 3 })
      }
      const ft = seg(p, 0.7, 0.85)
      drawRich(ctx, `[[${n}/${d}]]`, 660, 220, 300, { size: 64, align: 'center', weight: 900, alpha: ft })
      text(ctx, S, '← tử số: số phần tô màu', 730, 255, { size: 22, align: 'left', color: ORANGE, alpha: ft })
      text(ctx, S, '← mẫu số: số phần bằng nhau', 730, 322, { size: 22, align: 'left', color: BLUE, alpha: ft })
    },
  }
}

function pies({ count, d }, S) {
  const r = Math.min(95, 520 / count / 1.1)
  return {
    w: count * (r * 2 + 30) + 20, h: r * 2 + 120,
    draw(ctx, p) {
      for (let k = 0; k < count; k++) {
        const t = easeBack(seg(p, k * 0.08, 0.25 + k * 0.08))
        if (t <= 0) continue
        ctx.save()
        ctx.translate(r + 10 + k * (r * 2 + 30), r + 20)
        ctx.scale(t, t)
        pie(ctx, S, 0, 0, r, 0, d, ORANGE, 1, p > 0.55 ? new Set([0]) : new Set())
        ctx.restore()
      }
      text(ctx, S, `Mỗi bạn nhận 1 phần của mỗi cái bánh`, (count * (r * 2 + 30)) / 2, r * 2 + 90, { size: 28, color: ORANGE, alpha: seg(p, 0.6, 0.7) })
    },
  }
}

function fracBars({ items }, S) {
  const bw = 640
  const rh = 96
  return {
    w: bw + 300, h: items.length * rh + 10,
    draw(ctx, p) {
      items.forEach((it, k) => {
        const a = seg(p, k * 0.18, k * 0.18 + 0.12)
        if (a <= 0) return
        ctx.save()
        ctx.globalAlpha = a
        const y = k * rh
        const cell = bw / it.d
        const fillT = seg(p, k * 0.18 + 0.05, k * 0.18 + 0.3)
        const showCells = it.d <= 30
        if (showCells) {
          for (let i = 0; i < it.d; i++) {
            const on = i < Math.min(it.n, it.d) * fillT
            box(ctx, S, i * cell, y, cell - 3, 64, on ? it.color || YELLOW : '#ffffff', { depth: 8, r: 5, stroke: INK, lineWidth: 2.5 })
          }
        } else {
          box(ctx, S, 0, y, bw, 64, '#ffffff', { depth: 8, r: 6, stroke: INK })
          box(ctx, S, 0, y, (bw * Math.min(it.n, it.d) * fillT) / it.d, 64, it.color || YELLOW, { depth: 0, r: 6 })
        }
        drawRich(ctx, it.label || `[[${it.n}/${it.d}]]`, bw + 30, y - 18, 270, { size: 38, weight: 900 })
        ctx.restore()
      })
    },
  }
}

function areaModel({ a, b, c, d }, S) {
  const Wd = 560
  const Hd = 380
  return {
    w: Wd + 360, h: Hd + 20,
    draw(ctx, p) {
      const cw = Wd / d
      const ch = Hd / b
      const colT = seg(p, 0.1, 0.4)
      const rowT = seg(p, 0.45, 0.75)
      if (S.is3d) {
        ctx.fillStyle = 'rgba(30,30,60,.2)'
        ctx.fillRect(10, 14, Wd, Hd)
      }
      for (let r = 0; r < b; r++) {
        for (let k = 0; k < d; k++) {
          const inCol = k < c && colT > k / c
          const inRow = r < a && rowT > r / a
          ctx.fillStyle = inCol && inRow ? ORANGE : inCol ? '#ffe3a3' : inRow ? '#dfe3ff' : '#ffffff'
          ctx.fillRect(k * cw, r * ch, cw, ch)
          ctx.strokeStyle = INK
          ctx.lineWidth = 2
          ctx.strokeRect(k * cw, r * ch, cw, ch)
        }
      }
      drawRich(ctx, `Cột vàng: [[${c}/${d}]]`, Wd + 30, 30, 330, { size: 32, color: '#b07d00', alpha: seg(p, 0.15, 0.25) })
      drawRich(ctx, `Hàng xanh: [[${a}/${b}]]`, Wd + 30, 130, 330, { size: 32, color: BLUE, alpha: seg(p, 0.5, 0.6) })
      drawRich(ctx, `Phần cam: [[${a * c}/${b * d}]]`, Wd + 30, 230, 330, { size: 34, color: ORANGE, weight: 900, alpha: seg(p, 0.8, 0.9) })
    },
  }
}

function flip({ a, b }, S) {
  return {
    w: 1000, h: 300,
    draw(ctx, p) {
      const card = (x, frac, color, scaleX = 1, label) => {
        ctx.save()
        ctx.translate(x, 150)
        ctx.scale(scaleX, 1)
        box(ctx, S, -80, -110, 160, 220, color, { depth: 14, r: 22 })
        drawRich(ctx, `[[${frac[0]}/${frac[1]}]]`, 0, -70, 150, { size: 76, align: 'center', weight: 900 })
        ctx.restore()
        if (label) text(ctx, S, label, x, 290, { size: 22, color: '#777' })
      }
      card(110, a, '#ffffff')
      const sign = p < 0.55 ? ':' : '×'
      text(ctx, S, sign, 250, 150, { size: 70, color: RED })
      const ft = seg(p, 0.3, 0.55)
      const sx = Math.cos(ft * Math.PI)
      const shown = ft < 0.5 ? b : [b[1], b[0]]
      card(390, shown, ft < 0.5 ? '#ffffff' : '#ffe3a3', Math.abs(sx) < 0.05 ? 0.05 : Math.abs(sx), ft >= 0.5 ? 'phân số đảo ngược' : '')
      const rt = seg(p, 0.65, 0.85)
      if (rt > 0) {
        text(ctx, S, '=', 540, 150, { size: 70, alpha: rt })
        const n = a[0] * b[1]
        const d = a[1] * b[0]
        drawRich(ctx, `[[${n}/${d}]]`, 680, 80, 260, { size: 76, align: 'center', weight: 900, color: GREEN, alpha: rt })
      }
    },
  }
}

// ---------- Khác ----------
function compare({ a, b }, S) {
  const sa = String(a)
  const sb = String(b)
  const len = Math.max(sa.length, sb.length)
  const cw = 92
  let diffIdx = -1
  if (sa.length === sb.length) for (let i = 0; i < len; i++) if (sa[i] !== sb[i]) { diffIdx = i; break }
  const sign = a > b ? '>' : a < b ? '<' : '='
  return {
    w: len * cw + 200, h: 330,
    draw(ctx, p) {
      const row = (s, y, t0) => {
        const pad = len - s.length
        s.split('').forEach((ch, i) => {
          const col = pad + i
          const t = easeBack(seg(p, t0 + col * 0.02, t0 + 0.12 + col * 0.02))
          if (t <= 0) return
          const scan = seg(p, 0.35, 0.75) * (diffIdx >= 0 ? diffIdx + 1 : len)
          const isDiff = col === diffIdx && p > 0.7
          const passed = col < scan
          box(ctx, S, col * cw, y, cw - 10, 110, isDiff ? YELLOW : passed ? '#e6f8ee' : '#ffffff', { depth: 10, r: 14, stroke: '#d8d0bf', lineWidth: 2 })
          text(ctx, S, ch, col * cw + (cw - 10) / 2, y + 56, { size: 66, alpha: clamp(t), depth: 4 })
        })
      }
      row(sa, 0, 0)
      row(sb, 190, 0.1)
      const st = easeBack(seg(p, 0.8, 0.95))
      if (st > 0) {
        ctx.save()
        ctx.translate(len * cw + 90, 165)
        ctx.scale(st, st)
        ball(ctx, S, 0, 0, 56, RED)
        text(ctx, S, sign === '>' ? '>' : sign === '<' ? '<' : '=', 0, 2, { size: 70, color: '#fff' })
        ctx.restore()
        text(ctx, S, sign === '=' ? 'bằng' : sign === '>' ? 'trên lớn hơn' : 'trên bé hơn', len * cw + 90, 260, { size: 22, color: RED, alpha: st })
      }
    },
  }
}

function sortCards({ nums }, S) {
  const sorted = [...nums].sort((x, y) => x - y)
  const cw = Math.min(240, 1060 / nums.length)
  return {
    w: nums.length * cw, h: 300,
    draw(ctx, p) {
      const mv = easeInOut(seg(p, 0.35, 0.7))
      const used = new Set()
      nums.forEach((v, i) => {
        let j = sorted.findIndex((s, k) => s === v && !used.has(k))
        used.add(j)
        const x = lerp(i, j, mv) * cw
        const lift = Math.sin(mv * Math.PI) * 60 * (i % 2 ? 1 : -1)
        const a = easeBack(seg(p, i * 0.06, 0.2 + i * 0.06))
        if (a <= 0) return
        const isMin = j === 0 && p > 0.75
        const isMax = j === nums.length - 1 && p > 0.75
        ctx.save()
        ctx.translate(x + cw / 2, 130 + lift)
        ctx.scale(a, a)
        box(ctx, S, -cw / 2 + 8, -55, cw - 16, 110, isMin ? '#dfe3ff' : isMax ? '#dff7ea' : '#ffffff', { depth: 12, r: 18, stroke: isMin ? BLUE : isMax ? GREEN : '#d8d0bf', lineWidth: 4 })
        text(ctx, S, fmt(v), 0, 0, { size: Math.min(40, cw / 5), depth: 3 })
        ctx.restore()
        if (isMin) text(ctx, S, 'bé nhất', x + cw / 2, 250, { size: 26, color: BLUE })
        if (isMax) text(ctx, S, 'lớn nhất', x + cw / 2, 250, { size: 26, color: GREEN })
      })
      text(ctx, S, 'Từ bé đến lớn →', 0, 20, { size: 24, color: '#777', align: 'left', alpha: seg(p, 0.7, 0.8) })
    },
  }
}

function table({ headers, rows }, S) {
  const cw = 260
  const rh = 72
  return {
    w: headers.length * cw, h: (rows.length + 1) * rh + 20,
    draw(ctx, p) {
      headers.forEach((h, i) => {
        box(ctx, S, i * cw, 0, cw - 8, rh - 8, BLUE, { depth: 8, r: 12 })
        text(ctx, S, h, i * cw + (cw - 8) / 2, (rh - 8) / 2, { size: 28, color: '#fff' })
      })
      rows.forEach((r, k) => {
        const t = easeOut(seg(p, 0.15 + k * 0.22, 0.3 + k * 0.22))
        if (t <= 0) return
        ctx.save()
        ctx.globalAlpha = t
        r.forEach((c, i) => {
          box(ctx, S, i * cw, (k + 1) * rh, cw - 8, rh - 8, '#ffffff', { depth: 6, r: 12, stroke: '#d8d0bf', lineWidth: 2 })
          text(ctx, S, String(c), i * cw + (cw - 8) / 2, (k + 1) * rh + (rh - 8) / 2, { size: 30 })
        })
        ctx.restore()
      })
    },
  }
}

const FIG = {
  placeValue, numberLine, round, dotPairs, dotGrid, groups, column, longDiv, tape, bars, ladder, grid10, clock,
  angle, shape, rectGrid, fracShow, pies, fracBars, areaModel, flip, compare, sortCards, table,
}

// Vẽ hình vào khung (x, y, w, h), tự co giãn cho vừa
export function drawFigure(ctx, spec, p, frame, S) {
  const make = FIG[spec.kind]
  if (!make) return
  const fig = make(spec, S)
  const s = Math.min(frame.w / fig.w, frame.h / fig.h, 1.25)
  ctx.save()
  ctx.translate(frame.x + (frame.w - fig.w * s) / 2, frame.y + (frame.h - fig.h * s) / 2)
  ctx.scale(s, s)
  fig.draw(ctx, clamp(p))
  ctx.restore()
}
