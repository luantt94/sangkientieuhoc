// Đọc số tự nhiên bằng chữ tiếng Việt (đến hàng trăm triệu)

const CS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín']

function docBaChuSo(n, full) {
  const h = Math.floor(n / 100)
  const t = Math.floor((n % 100) / 10)
  const u = n % 10
  const parts = []
  if (full || h > 0) parts.push(`${CS[h]} trăm`)
  if (t === 0) {
    if (u > 0) parts.push(full || h > 0 ? `linh ${CS[u]}` : CS[u])
  } else if (t === 1) {
    parts.push('mười')
    if (u === 5) parts.push('lăm')
    else if (u > 0) parts.push(CS[u])
  } else {
    parts.push(`${CS[t]} mươi`)
    if (u === 1) parts.push('mốt')
    else if (u === 5) parts.push('lăm')
    else if (u > 0) parts.push(CS[u])
  }
  return parts.join(' ')
}

export function docSo(n) {
  if (n === 0) return 'không'
  const groups = [
    [Math.floor(n / 1e9), 'tỉ'],
    [Math.floor((n % 1e9) / 1e6), 'triệu'],
    [Math.floor((n % 1e6) / 1e3), 'nghìn'],
    [n % 1e3, ''],
  ]
  const out = []
  let started = false
  for (const [g, name] of groups) {
    if (g === 0) continue
    out.push(docBaChuSo(g, started) + (name ? ` ${name}` : ''))
    started = true
  }
  return out.join(' ')
}
