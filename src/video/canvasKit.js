// Công cụ vẽ trên canvas cho video: chữ (có phân số), khối 2D/3D, hiệu ứng chuyển động

export const W = 1280
export const H = 720
export const FONT = '"Nunito Variable", "Nunito", "Segoe UI", system-ui, sans-serif'
export const INK = '#2b2d42'

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const seg = (p, a, b) => clamp((p - a) / (b - a))
export const lerp = (a, b, t) => a + (b - a) * t
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3)
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const easeBack = (t) => {
  t = clamp(t)
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

// Làm sáng (amt > 0) hoặc tối (amt < 0) một màu hex
export function shade(hex, amt) {
  const h = hex.replace('#', '')
  const num = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  let r = (num >> 16) & 255
  let g = (num >> 8) & 255
  let b = num & 255
  const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)
  r = f(r)
  g = f(g)
  b = f(b)
  return `rgb(${r},${g},${b})`
}

export const CHALK_FONT = '"Patrick Hand", "Nunito Variable", "Segoe UI", sans-serif'
let family = FONT

// Tạm đổi kiểu chữ cho các hàm vẽ chữ (ví dụ chữ phấn); trả về hàm khôi phục
export function swapFamily(f) {
  const prev = family
  family = f
  return () => {
    family = prev
  }
}

export function setFont(ctx, size, weight = 700) {
  ctx.font = `${weight} ${size}px ${family}`
}

export function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2))
}

// Vẽ một hình đặc; ở chế độ 3D có độ dày và bóng đổ
export function solid(ctx, S, pathFn, color, { depth = 10, stroke, lineWidth = 3, side } = {}) {
  const d = S.is3d ? depth : 0
  if (d > 0) {
    ctx.save()
    ctx.fillStyle = side || shade(color, -0.32)
    ctx.shadowColor = 'rgba(30,30,60,.28)'
    ctx.shadowBlur = 16
    ctx.shadowOffsetY = 8
    ctx.save()
    ctx.translate(d * 0.45, d)
    pathFn()
    ctx.fill()
    ctx.restore()
    ctx.shadowColor = 'transparent'
    for (let i = d - 1; i >= 1; i--) {
      ctx.save()
      ctx.translate(i * 0.45, i)
      pathFn()
      ctx.fill()
      ctx.restore()
    }
    ctx.restore()
  }
  pathFn()
  ctx.fillStyle = color
  ctx.fill()
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = lineWidth
    ctx.stroke()
  }
}

export function box(ctx, S, x, y, w, h, color, opts = {}) {
  solid(ctx, S, () => rrect(ctx, x, y, w, h, opts.r ?? 14), color, opts)
}

// Quả cầu (3D) hoặc hình tròn (2D)
export function ball(ctx, S, x, y, r, color) {
  if (S.is3d) {
    ctx.save()
    ctx.fillStyle = 'rgba(30,30,60,.22)'
    ctx.beginPath()
    ctx.ellipse(x + r * 0.2, y + r * 0.95, r * 0.9, r * 0.28, 0, 0, Math.PI * 2)
    ctx.fill()
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r)
    g.addColorStop(0, shade(color, 0.6))
    g.addColorStop(0.55, color)
    g.addColorStop(1, shade(color, -0.35))
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  } else {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.lineWidth = 2.5
    ctx.stroke()
  }
}

// Chữ thường; ở chế độ 3D có độ dày
export function text(ctx, S, str, x, y, { size = 32, color = INK, weight = 800, align = 'center', depth = 0, baseline = 'middle', alpha = 1 } = {}) {
  ctx.save()
  ctx.globalAlpha *= alpha
  setFont(ctx, size, weight)
  ctx.textAlign = align
  ctx.textBaseline = baseline
  const d = S.is3d ? depth : 0
  if (d > 0) {
    ctx.fillStyle = shade(color.startsWith('#') ? color : '#2b2d42', -0.45)
    for (let i = d; i >= 1; i--) ctx.fillText(str, x + i * 0.5, y + i)
  }
  ctx.fillStyle = color
  ctx.fillText(str, x, y)
  ctx.restore()
}

// ---------- Chữ có phân số [[tử/mẫu]] và tự xuống dòng ----------
const TOKEN = /(\[\[[^\]/]+\/[^\]]+\]\])/g

function tokenize(str) {
  const out = []
  for (const part of String(str).split(TOKEN)) {
    const m = part.match(/^\[\[([^\]/]+)\/([^\]]+)\]\]$/)
    if (m) out.push({ type: 'frac', n: m[1], d: m[2] })
    else for (const w of part.split(/( )/)) if (w !== '') out.push({ type: 'text', s: w })
  }
  return out
}

function measure(ctx, tok, size, weight) {
  if (tok.type === 'text') {
    setFont(ctx, size, weight)
    return ctx.measureText(tok.s).width
  }
  setFont(ctx, size * 0.78, weight)
  return Math.max(ctx.measureText(tok.n).width, ctx.measureText(tok.d).width) + size * 0.3
}

export function layoutRich(ctx, str, maxW, size, weight = 700) {
  const toks = tokenize(str)
  const lines = [[]]
  let lineW = 0
  for (const t of toks) {
    const w = measure(ctx, t, size, weight)
    if (t.type === 'text' && t.s === ' ') {
      if (lines.at(-1).length) {
        lines.at(-1).push({ ...t, w })
        lineW += w
      }
      continue
    }
    if (lineW + w > maxW && lines.at(-1).length) {
      while (lines.at(-1).length && lines.at(-1).at(-1).s === ' ') lines.at(-1).pop()
      lines.push([])
      lineW = 0
    }
    lines.at(-1).push({ ...t, w })
    lineW += w
  }
  const hasFrac = toks.some((t) => t.type === 'frac')
  const lh = size * (hasFrac ? 2.05 : 1.35)
  return {
    lines: lines.map((items) => ({ items, w: items.reduce((s, i) => s + i.w, 0) })),
    lineHeight: lh,
    height: lines.length * lh,
  }
}

export function drawRich(ctx, str, x, y, maxW, { size = 30, color = INK, weight = 700, align = 'left', alpha = 1 } = {}) {
  const L = layoutRich(ctx, str, maxW, size, weight)
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.fillStyle = color
  ctx.strokeStyle = color
  ctx.textBaseline = 'middle'
  L.lines.forEach((line, li) => {
    let cx = align === 'center' ? x - line.w / 2 : align === 'right' ? x - line.w : x
    const cy = y + li * L.lineHeight + L.lineHeight / 2
    for (const it of line.items) {
      if (it.type === 'text') {
        setFont(ctx, size, weight)
        ctx.textAlign = 'left'
        ctx.fillText(it.s, cx, cy)
      } else {
        const mid = cx + it.w / 2
        setFont(ctx, size * 0.78, weight)
        ctx.textAlign = 'center'
        ctx.fillText(it.n, mid, cy - size * 0.48)
        ctx.fillText(it.d, mid, cy + size * 0.52)
        ctx.lineWidth = Math.max(2, size / 14)
        ctx.beginPath()
        ctx.moveTo(cx + size * 0.1, cy + 1)
        ctx.lineTo(cx + it.w - size * 0.1, cy + 1)
        ctx.stroke()
      }
      cx += it.w
    }
  })
  ctx.restore()
  return L.height
}

// Khối lập phương nhìn nghiêng (trang trí nền 3D)
export function isoCube(ctx, x, y, s, color, alpha = 1) {
  ctx.save()
  ctx.globalAlpha = alpha
  const h = s * 0.5
  ctx.fillStyle = shade(color, 0.25)
  ctx.beginPath()
  ctx.moveTo(x, y - h); ctx.lineTo(x + s, y); ctx.lineTo(x, y + h); ctx.lineTo(x - s, y); ctx.closePath()
  ctx.fill()
  ctx.fillStyle = shade(color, -0.1)
  ctx.beginPath()
  ctx.moveTo(x - s, y); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h + s); ctx.lineTo(x - s, y + s); ctx.closePath()
  ctx.fill()
  ctx.fillStyle = shade(color, -0.3)
  ctx.beginPath()
  ctx.moveTo(x + s, y); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h + s); ctx.lineTo(x + s, y + s); ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export function arrow(ctx, x1, y1, x2, y2, color = INK, width = 4) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2 - Math.cos(a) * 10, y2 - Math.sin(a) * 10)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - 18 * Math.cos(a - 0.45), y2 - 18 * Math.sin(a - 0.45))
  ctx.lineTo(x2 - 18 * Math.cos(a + 0.45), y2 - 18 * Math.sin(a + 0.45))
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}
