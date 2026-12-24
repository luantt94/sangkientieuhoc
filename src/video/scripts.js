// Kịch bản video cho từng chủ đề.
// params: thông tin người dùng nhập; bullets: ý ghi nhớ; figure(p): hình động; steps(p): lời giải ví dụ.
// Kiểu tham số: number | fraction ([tử, mẫu]) | list (dãy số cách nhau bởi ;) | select
import { fmt, gcd, lcm, simplify } from '../lib/utils.js'
import { docSo } from '../lib/docSo.js'

const F = (n, d) => (d === 1 ? String(n) : `[[${n}/${d}]]`)
const HANG = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn', 'triệu', 'chục triệu', 'trăm triệu']
const lopOf = (place) => (place < 3 ? 'lớp đơn vị' : place < 6 ? 'lớp nghìn' : 'lớp triệu')
const ROMAN = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
const roman = (n) => {
  let s = ''
  for (const [v, r] of ROMAN) while (n >= v) { s += r; n -= v }
  return s
}
const docPS = (n, d) => `${docSo(n)} phần ${d === 4 ? 'tư' : docSo(d)}`
const num = (key, label, def, min, max) => ({ key, label, type: 'number', def, min, max })
const frac = (key, label, def, maxD = 20) => ({ key, label, type: 'fraction', def, maxD })
const list = (key, label, def, minLen, maxLen, maxVal) => ({ key, label, type: 'list', def, minLen, maxLen, maxVal })
const select = (key, label, options, def) => ({ key, label, type: 'select', options, def: def ?? options[0] })

// Lời giải cộng/trừ phân số
function fracAddSteps(a, b, op) {
  const calc = op === '+' ? (x, y) => x + y : (x, y) => x - y
  const lines = []
  let x = a[0]
  let y = b[0]
  let d = a[1]
  if (a[1] !== b[1]) {
    d = lcm(a[1], b[1])
    x = a[0] * (d / a[1])
    y = b[0] * (d / b[1])
    lines.push(`Hai phân số khác mẫu số → quy đồng, mẫu số chung là ${d}`)
    lines.push(`${F(...a)} = ${F(x, d)};   ${F(...b)} = ${F(y, d)}`)
  } else {
    lines.push(`Hai phân số cùng mẫu số ${d} → giữ nguyên mẫu số`)
  }
  const r = [calc(x, y), d]
  lines.push(`${F(x, d)} ${op} ${F(y, d)} = [[${x} ${op} ${y}/${d}]] = ${F(...r)}`)
  const s = simplify(r)
  if (s[1] !== r[1]) lines.push(`Rút gọn: ${F(...r)} = ${F(...s)}`)
  return lines
}

export const SCRIPTS = {
  // ===== SỐ TỰ NHIÊN =====
  'doc-viet-so': {
    params: [num('n', 'Số muốn đọc', 32516408, 1000, 999999999)],
    bullets: [
      'Tách số thành từng lớp, mỗi lớp 3 chữ số, tính từ phải sang trái.',
      'Đọc từ trái sang phải: đọc số của từng lớp rồi thêm tên lớp (triệu, nghìn).',
      'Viết số: viết lần lượt từng lớp, hàng nào không có thì viết chữ số 0.',
    ],
    figure: (p) => ({ kind: 'placeValue', number: p.n }),
    figCaption: 'Đặt các chữ số vào bảng hàng – lớp',
    steps: (p) => {
      const g = fmt(p.n).split('\u00a0')
      const names = g.length === 3 ? ['triệu', 'nghìn', ''] : g.length === 2 ? ['nghìn', ''] : ['']
      return [
        `Số cần đọc: ${fmt(p.n)}`,
        `Tách thành các lớp: ${g.join('  |  ')}`,
        ...g.map((x, i) => (names[i] ? `${x} ${names[i]} → ${docSo(Number(x))} ${names[i]}` : `${x} → ${Number(x) === 0 ? '(bỏ qua)' : docSo(Number(x))}`)),
        `Đọc là: ${docSo(p.n)}`,
      ]
    },
  },
  'hang-lop': {
    params: [num('n', 'Số', 4725380, 10, 999999999), num('digit', 'Chữ số cần tìm', 7, 0, 9)],
    validate: (p) => (String(p.n).includes(String(p.digit)) ? null : `Số ${fmt(p.n)} không có chữ số ${p.digit}.`),
    bullets: [
      'Lớp đơn vị: hàng đơn vị, hàng chục, hàng trăm.',
      'Lớp nghìn: hàng nghìn, hàng chục nghìn, hàng trăm nghìn.',
      'Lớp triệu: hàng triệu, hàng chục triệu, hàng trăm triệu.',
      'Giá trị của chữ số phụ thuộc vào hàng của nó.',
    ],
    figure: (p) => {
      const s = String(p.n)
      return { kind: 'placeValue', number: p.n, highlight: 9 - s.length + s.indexOf(String(p.digit)) }
    },
    figCaption: (p) => `Tìm chữ số ${p.digit} trong bảng hàng – lớp`,
    steps: (p) => {
      const s = String(p.n)
      const place = s.length - 1 - s.indexOf(String(p.digit))
      return [
        `Số: ${fmt(p.n)}`,
        `Chữ số ${p.digit} đứng ở hàng ${HANG[place]}`,
        `Hàng ${HANG[place]} thuộc ${lopOf(place)}`,
        `Giá trị của chữ số ${p.digit} là ${fmt(p.digit * 10 ** place)}`,
      ]
    },
  },
  'cau-tao-so': {
    params: [num('n', 'Số', 47352, 10, 999999999)],
    bullets: ['Mỗi số viết được thành tổng giá trị các chữ số của nó.', 'Chữ số 0 có giá trị bằng 0 nên không cần viết vào tổng.'],
    figure: (p) => ({ kind: 'placeValue', number: p.n }),
    figCaption: 'Mỗi chữ số đứng ở một hàng',
    steps: (p) => {
      const s = String(p.n)
      const parts = s.split('').map((d, i) => Number(d) * 10 ** (s.length - 1 - i)).filter((x) => x > 0)
      return [
        `Số: ${fmt(p.n)}`,
        ...s.split('').map((d, i) => ({ d, place: s.length - 1 - i })).filter((x) => x.d !== '0').slice(0, 5).map((x) => `${x.d} ở hàng ${HANG[x.place]} → ${fmt(Number(x.d) * 10 ** x.place)}`),
        `${fmt(p.n)} = ${parts.map(fmt).join(' + ')}`,
      ]
    },
  },
  'lien-truoc-sau': {
    params: [num('n', 'Số', 99999, 1, 999999998)],
    bullets: ['Số liền sau = số đó + 1.', 'Số liền trước = số đó − 1.', 'Hai số tự nhiên liên tiếp hơn kém nhau 1 đơn vị.'],
    figure: (p) => ({
      kind: 'numberLine', start: Math.max(0, p.n - 2), count: 5,
      marks: { [p.n - 1]: { label: 'liền trước', color: '#5b6cff' }, [p.n]: { label: 'số đã cho' }, [p.n + 1]: { label: 'liền sau', color: '#2fbf71' } },
    }),
    figCaption: 'Trên tia số: liền trước ở bên trái, liền sau ở bên phải',
    steps: (p) => [
      `Số đã cho: ${fmt(p.n)}`,
      `Số liền trước: ${fmt(p.n)} − 1 = ${fmt(p.n - 1)}`,
      `Số liền sau: ${fmt(p.n)} + 1 = ${fmt(p.n + 1)}`,
    ],
  },
  'chan-le': {
    params: [num('n', 'Số', 3458, 2, 999999999)],
    bullets: ['Số chẵn có chữ số tận cùng là 0, 2, 4, 6, 8.', 'Số lẻ có chữ số tận cùng là 1, 3, 5, 7, 9.', 'Hai số chẵn (hoặc hai số lẻ) liên tiếp hơn kém nhau 2.'],
    figure: (p) => ({ kind: 'dotPairs', n: p.n % 10 || 10 }),
    figCaption: (p) => `Ghép đôi ${p.n % 10 || 10} chấm tròn: ${(p.n % 10) % 2 ? 'còn thừa 1 → lẻ' : 'vừa đủ đôi → chẵn'}`,
    steps: (p) => {
      const u = p.n % 10
      const even = u % 2 === 0
      return [
        `Chữ số tận cùng của ${fmt(p.n)} là ${u}`,
        `${u} thuộc nhóm ${even ? '0, 2, 4, 6, 8' : '1, 3, 5, 7, 9'}`,
        `Vậy ${fmt(p.n)} là số ${even ? 'chẵn' : 'lẻ'}`,
        `Hai số ${even ? 'chẵn' : 'lẻ'} kề bên: ${fmt(p.n - 2)} và ${fmt(p.n + 2)}`,
      ]
    },
  },
  'so-sanh': {
    params: [num('a', 'Số thứ nhất', 6538210, 0, 999999999), num('b', 'Số thứ hai', 6529999, 0, 999999999)],
    bullets: [
      'Số nào có nhiều chữ số hơn thì lớn hơn.',
      'Cùng số chữ số: so sánh từng cặp chữ số từ trái sang phải.',
      'Gặp cặp đầu tiên khác nhau, số có chữ số lớn hơn thì lớn hơn.',
    ],
    figure: (p) => ({ kind: 'compare', a: p.a, b: p.b }),
    figCaption: 'So sánh từng cặp chữ số từ trái sang phải',
    steps: (p) => {
      const sa = String(p.a)
      const sb = String(p.b)
      const sign = p.a > p.b ? '>' : p.a < p.b ? '<' : '='
      if (sa.length !== sb.length) {
        return [
          `${fmt(p.a)} có ${sa.length} chữ số, ${fmt(p.b)} có ${sb.length} chữ số`,
          'Số nào nhiều chữ số hơn thì lớn hơn',
          `Vậy ${fmt(p.a)} ${sign} ${fmt(p.b)}`,
        ]
      }
      const i = [...sa].findIndex((c, k) => c !== sb[k])
      if (i < 0) return [`Hai số có các chữ số giống hệt nhau`, `Vậy ${fmt(p.a)} = ${fmt(p.b)}`]
      return [
        `Hai số đều có ${sa.length} chữ số`,
        'So sánh từng cặp chữ số từ trái sang phải',
        `Cặp khác nhau đầu tiên ở hàng ${HANG[sa.length - 1 - i]}: ${sa[i]} ${sign} ${sb[i]}`,
        `Vậy ${fmt(p.a)} ${sign} ${fmt(p.b)}`,
      ]
    },
  },
  'lon-nhat': {
    params: [list('nums', 'Các số (cách nhau bởi dấu ;)', '48000; 50000; 46000; 47500', 3, 5, 999999999)],
    bullets: ['So sánh các số để tìm số lớn nhất, số bé nhất.', 'Từ bé đến lớn: viết số bé nhất trước.', 'Từ lớn đến bé: viết số lớn nhất trước.'],
    figure: (p) => ({ kind: 'sortCards', nums: p.nums }),
    figCaption: 'Sắp xếp các số từ bé đến lớn',
    steps: (p) => {
      const s = [...p.nums].sort((x, y) => x - y)
      return [
        `Các số: ${p.nums.map(fmt).join('; ')}`,
        `Từ bé đến lớn: ${s.map(fmt).join('; ')}`,
        `Từ lớn đến bé: ${[...s].reverse().map(fmt).join('; ')}`,
        `Số lớn nhất: ${fmt(s.at(-1))}. Số bé nhất: ${fmt(s[0])}`,
      ]
    },
  },
  'lam-tron': {
    params: [num('n', 'Số', 42680, 100, 999999999), select('place', 'Làm tròn đến hàng', ['trăm', 'nghìn', 'chục nghìn', 'trăm nghìn'], 'nghìn')],
    bullets: [
      'Xét chữ số ngay bên phải hàng cần làm tròn.',
      'Bé hơn 5 → giữ nguyên chữ số hàng làm tròn.',
      'Từ 5 trở lên → cộng thêm 1 vào chữ số hàng làm tròn.',
      'Các chữ số bên phải hàng làm tròn thay bằng 0.',
    ],
    figure: (p) => {
      const unit = { trăm: 100, nghìn: 1000, 'chục nghìn': 10000, 'trăm nghìn': 100000 }[p.place]
      const low = Math.floor(p.n / unit) * unit
      return { kind: 'round', low, high: low + unit, value: p.n }
    },
    figCaption: 'Số đã cho gần mốc nào hơn?',
    steps: (p) => {
      const idx = { trăm: 2, nghìn: 3, 'chục nghìn': 4, 'trăm nghìn': 5 }[p.place]
      const unit = 10 ** idx
      const digit = Math.floor(p.n / (unit / 10)) % 10
      const r = Math.round(p.n / unit) * unit
      return [
        `Làm tròn ${fmt(p.n)} đến hàng ${p.place}`,
        `Chữ số hàng ${HANG[idx - 1]} là ${digit}`,
        digit < 5 ? `${digit} < 5 → giữ nguyên chữ số hàng ${p.place}` : `${digit} ≥ 5 → cộng thêm 1 vào hàng ${p.place}`,
        `Kết quả: ${fmt(r)}`,
      ]
    },
  },
  'bieu-thuc-chu': {
    params: [num('a', 'Giá trị của a', 15, 0, 999), num('b', 'Giá trị của b', 5, 0, 999), select('expr', 'Biểu thức', ['(a + b) × 2', 'a + b × 3', 'a × 4 − b', 'a − b + 10'])],
    validate: (p) => (p.expr === 'a − b + 10' && p.a < p.b ? 'Với biểu thức a − b, hãy chọn a ≥ b.' : null),
    bullets: ['Biểu thức chứa chữ gồm số, dấu phép tính và chữ.', 'Thay chữ bằng số để tính được một giá trị của biểu thức.', 'Thứ tự: trong ngoặc → nhân, chia → cộng, trừ.'],
    figure: (p) => {
      const f = EXPR[p.expr]
      return { kind: 'table', headers: ['a', 'b', p.expr], rows: [0, 1, 2].map((k) => [p.a + k, p.b, f.v(p.a + k, p.b)]) }
    },
    figCaption: 'Mỗi lần thay chữ bằng số được một giá trị',
    steps: (p) => EXPR[p.expr].steps(p.a, p.b),
  },

  // ===== PHÉP TÍNH =====
  'cong-tru': {
    params: [num('a', 'Số thứ nhất', 367589, 0, 9999999), select('op', 'Phép tính', ['+', '−']), num('b', 'Số thứ hai', 42816, 0, 9999999)],
    validate: (p) => (p.op === '−' && p.a < p.b ? 'Với phép trừ, số thứ nhất phải lớn hơn hoặc bằng số thứ hai.' : null),
    bullets: ['Đặt tính: các chữ số cùng hàng thẳng cột.', 'Tính từ phải sang trái, bắt đầu từ hàng đơn vị.', 'Cộng được 10 trở lên thì nhớ 1 sang hàng bên trái.', 'Trừ không được thì lấy thêm 10, rồi nhớ 1 sang hàng bên trái.'],
    figure: (p) => ({ kind: 'column', a: p.a, b: p.b, op: p.op, result: p.op === '+' ? p.a + p.b : p.a - p.b }),
    figCaption: 'Đặt tính rồi tính từ phải sang trái',
    steps: (p) => {
      const sa = String(p.a).split('').reverse().map(Number)
      const sb = String(p.b).split('').reverse().map(Number)
      const out = []
      let carry = 0
      for (let i = 0; i < Math.max(sa.length, sb.length); i++) {
        const da = sa[i] ?? 0
        const db = sb[i] ?? 0
        if (p.op === '+') {
          const s = da + db + carry
          if (i >= sa.length && i >= sb.length) break
          out.push(`Hàng ${HANG[i]}: ${da} + ${db}${carry ? ' + 1 (nhớ)' : ''} = ${s}, viết ${s % 10}${s >= 10 ? ', nhớ 1' : ''}`)
          carry = s >= 10 ? 1 : 0
        } else {
          const sub = db + carry
          const pre = carry ? `${db} thêm 1 bằng ${sub}; ` : ''
          if (da < sub) {
            out.push(`Hàng ${HANG[i]}: ${pre}${da} không trừ được ${sub}, lấy ${da + 10} − ${sub} = ${da + 10 - sub}, nhớ 1`)
            carry = 1
          } else {
            out.push(`Hàng ${HANG[i]}: ${pre}${da} − ${sub} = ${da - sub}`)
            carry = 0
          }
        }
      }
      if (p.op === '+' && carry) out.push('Viết 1 (nhớ) ở hàng tiếp theo')
      const r = p.op === '+' ? p.a + p.b : p.a - p.b
      return [`Đặt tính ${fmt(p.a)} ${p.op} ${fmt(p.b)}`, ...out, `Kết quả: ${fmt(p.a)} ${p.op} ${fmt(p.b)} = ${fmt(r)}`]
    },
  },
  nhan: {
    params: [num('a', 'Thừa số thứ nhất', 157, 1, 99999), num('b', 'Thừa số thứ hai (1–2 chữ số)', 23, 1, 99)],
    bullets: ['Nhân với số có một chữ số: nhân lần lượt từ phải sang trái, nhớ sang hàng tiếp theo.', 'Nhân với số có hai chữ số: tính hai tích riêng, tích riêng thứ hai viết lùi sang trái một cột.', 'Cộng các tích riêng để được kết quả.'],
    figure: (p) => (p.b >= 10
      ? { kind: 'column', a: p.a, b: p.b, op: '×', partials: [p.a * (p.b % 10), p.a * Math.floor(p.b / 10)], result: p.a * p.b }
      : { kind: 'column', a: p.a, b: p.b, op: '×', result: p.a * p.b }),
    figCaption: (p) => (p.b >= 10 ? 'Hai tích riêng – tích thứ hai lùi sang trái một cột' : 'Nhân từ phải sang trái'),
    steps: (p) => {
      if (p.b >= 10) {
        const u = p.b % 10
        const t = Math.floor(p.b / 10)
        return [
          `Đặt tính ${fmt(p.a)} × ${p.b}`,
          `Tích riêng thứ nhất: ${fmt(p.a)} × ${u} = ${fmt(p.a * u)}`,
          `Tích riêng thứ hai: ${fmt(p.a)} × ${t} = ${fmt(p.a * t)} (viết lùi sang trái một cột)`,
          `Cộng hai tích riêng: ${fmt(p.a * u)} + ${fmt(p.a * t * 10)} = ${fmt(p.a * p.b)}`,
        ]
      }
      const ds = String(p.a).split('').reverse().map(Number)
      const out = []
      let carry = 0
      ds.forEach((d, i) => {
        const s = p.b * d + carry
        const last = i === ds.length - 1
        out.push(`${p.b} × ${d} = ${p.b * d}${carry ? `, thêm ${carry} bằng ${s}` : ''}, viết ${last ? s : s % 10}${!last && s >= 10 ? `, nhớ ${Math.floor(s / 10)}` : ''}`)
        carry = Math.floor(s / 10)
      })
      return [`Đặt tính ${fmt(p.a)} × ${p.b}`, ...out, `Kết quả: ${fmt(p.a)} × ${p.b} = ${fmt(p.a * p.b)}`]
    },
  },
  chia: {
    params: [num('a', 'Số bị chia', 672, 1, 99999), num('b', 'Số chia (1–2 chữ số)', 21, 2, 99)],
    bullets: ['Chia lần lượt từ trái sang phải: chia → nhân → trừ → hạ.', 'Số chia có hai chữ số: ước lượng thương bằng cách làm tròn.', 'Số dư luôn bé hơn số chia.'],
    figure: (p) => ({ kind: 'longDiv', dividend: p.a, divisor: p.b }),
    figCaption: 'Đặt tính chia, ghi số dư sau mỗi lượt',
    steps: (p) => {
      const s = String(p.a)
      const out = []
      let cur = 0
      let started = false
      for (let i = 0; i < s.length; i++) {
        cur = cur * 10 + Number(s[i])
        if (!started && cur < p.b && i < s.length - 1) continue
        if (started) out.push(`Hạ ${s[i]} được ${cur}`)
        started = true
        const q = Math.floor(cur / p.b)
        const r = cur - q * p.b
        out.push(`${cur} chia ${p.b} được ${q}, viết ${q}; ${q} × ${p.b} = ${q * p.b}; ${cur} − ${q * p.b} = ${r}`)
        cur = r
      }
      const Q = Math.floor(p.a / p.b)
      const R = p.a % p.b
      return [`Đặt tính ${fmt(p.a)} : ${p.b}`, ...out, `Vậy ${fmt(p.a)} : ${p.b} = ${fmt(Q)}${R ? ` (dư ${R})` : ''}`]
    },
  },
  'tinh-chat': {
    params: [num('x', 'Số x', 37, 1, 999), select('form', 'Dạng bài', ['25 × x × 4', '2 × x × 5', '68 + x + 32', 'x × 64 + x × 36'])],
    bullets: ['Giao hoán: đổi chỗ các số hạng (thừa số), kết quả không đổi.', 'Kết hợp: nhóm các số thành số tròn chục, tròn trăm để tính nhanh.', 'Nhân một số với một tổng: a × (b + c) = a × b + a × c.'],
    figure: () => ({ kind: 'dotGrid', rows: 3, cols: 5 }),
    figCaption: 'Xoay hình: 3 × 5 = 5 × 3 (tính chất giao hoán)',
    steps: (p) => {
      const x = p.x
      switch (p.form) {
        case '25 × x × 4': return [`25 × ${x} × 4`, `= (25 × 4) × ${x}`, `= 100 × ${x}`, `= ${fmt(100 * x)}`]
        case '2 × x × 5': return [`2 × ${x} × 5`, `= (2 × 5) × ${x}`, `= 10 × ${x}`, `= ${fmt(10 * x)}`]
        case '68 + x + 32': return [`68 + ${x} + 32`, `= (68 + 32) + ${x}`, `= 100 + ${x}`, `= ${fmt(100 + x)}`]
        default: return [`${x} × 64 + ${x} × 36`, `= ${x} × (64 + 36)`, `= ${x} × 100`, `= ${fmt(100 * x)}`]
      }
    },
  },
  'tong-hieu': {
    params: [num('sum', 'Tổng hai số', 70, 3, 99999), num('diff', 'Hiệu hai số', 10, 1, 99998)],
    validate: (p) => (p.diff >= p.sum ? 'Hiệu phải bé hơn tổng.' : (p.sum + p.diff) % 2 ? 'Tổng và hiệu phải cùng chẵn hoặc cùng lẻ để hai số là số tự nhiên.' : null),
    bullets: ['Số lớn = (Tổng + Hiệu) : 2', 'Số bé = (Tổng − Hiệu) : 2', 'Nên vẽ sơ đồ đoạn thẳng trước khi giải.'],
    figure: (p) => ({ kind: 'tape', big: (p.sum + p.diff) / 2, small: (p.sum - p.diff) / 2, sum: p.sum, diff: p.diff }),
    figCaption: 'Bớt phần hơn (hiệu) thì hai đoạn bằng nhau',
    steps: (p) => {
      const big = (p.sum + p.diff) / 2
      const small = p.sum - big
      return [
        `Tổng: ${p.sum}; Hiệu: ${p.diff}`,
        `Số lớn = (${p.sum} + ${p.diff}) : 2 = ${big}`,
        `Số bé = ${p.sum} − ${big} = ${small}`,
        `Thử lại: ${big} + ${small} = ${p.sum}; ${big} − ${small} = ${p.diff} ✓`,
      ]
    },
  },
  'trung-binh-cong': {
    params: [list('nums', 'Các số (cách nhau bởi dấu ;)', '3; 5; 7', 2, 6, 9999)],
    validate: (p) => (p.nums.reduce((s, x) => s + x, 0) % p.nums.length ? 'Tổng các số phải chia hết cho số các số hạng (để trung bình cộng là số tự nhiên).' : null),
    bullets: ['Muốn tìm trung bình cộng: tính tổng các số rồi chia cho số các số hạng.', 'Trung bình cộng giống như "san đều" các số cho bằng nhau.'],
    figure: (p) => {
      const avg = p.nums.reduce((s, x) => s + x, 0) / p.nums.length
      return { kind: 'bars', data: p.nums.map((v, i) => [`Số ${i + 1}`, v]), avg, level: true }
    },
    figCaption: 'San đều các cột cho bằng nhau',
    steps: (p) => {
      const S = p.nums.reduce((s, x) => s + x, 0)
      return [
        `Tổng: ${p.nums.join(' + ')} = ${S}`,
        `Có ${p.nums.length} số hạng`,
        `Trung bình cộng: ${S} : ${p.nums.length} = ${S / p.nums.length}`,
      ]
    },
  },
  'rut-ve-don-vi': {
    params: [num('a', 'Số hộp ban đầu', 3, 2, 20), num('total', 'Số bánh trong các hộp đó', 12, 2, 999), num('b', 'Số hộp cần tính', 5, 1, 99)],
    validate: (p) => (p.total % p.a ? 'Số bánh phải chia hết cho số hộp.' : null),
    bullets: ['Bước 1 – rút về đơn vị: tìm giá trị một phần (phép chia).', 'Bước 2: tìm giá trị nhiều phần (phép nhân).'],
    figure: (p) => ({ kind: 'groups', groups: Math.min(p.a, 6), per: p.total / p.a, active: 1, emoji: '🍪' }),
    figCaption: (p) => `${p.a} hộp có ${p.total} cái bánh → mỗi hộp ${p.total / p.a} cái`,
    steps: (p) => {
      const per = p.total / p.a
      return [`${p.a} hộp có ${p.total} cái bánh. ${p.b} hộp có bao nhiêu cái bánh?`, `Bước 1 – 1 hộp: ${p.total} : ${p.a} = ${per} (cái bánh)`, `Bước 2 – ${p.b} hộp: ${per} × ${p.b} = ${per * p.b} (cái bánh)`, `Đáp số: ${per * p.b} cái bánh`]
    },
  },

  // ===== ĐO LƯỜNG =====
  'yen-ta-tan': {
    params: [num('v', 'Số đo', 3, 1, 99999), select('from', 'Đơn vị ban đầu', ['tấn', 'tạ', 'yến', 'kg'], 'tạ'), select('to', 'Đổi sang', ['tấn', 'tạ', 'yến', 'kg'], 'kg')],
    validate: (p) => unitCheck(p, ['tấn', 'tạ', 'yến', 'kg'], 10),
    bullets: ['1 yến = 10 kg', '1 tạ = 10 yến = 100 kg', '1 tấn = 10 tạ = 1 000 kg', 'Hai đơn vị liền nhau hơn kém nhau 10 lần.'],
    figure: (p) => ({ kind: 'ladder', units: ['tấn', 'tạ', 'yến', 'kg'], factor: 10, from: p.from, to: p.to }),
    figCaption: 'Bậc thang đơn vị: xuống một bậc nhân 10',
    steps: (p) => unitSteps(p, ['tấn', 'tạ', 'yến', 'kg'], 10),
  },
  'dien-tich-don-vi': {
    params: [num('v', 'Số đo', 5, 1, 99999), select('from', 'Đơn vị ban đầu', ['m²', 'dm²', 'cm²', 'mm²'], 'm²'), select('to', 'Đổi sang', ['m²', 'dm²', 'cm²', 'mm²'], 'dm²')],
    validate: (p) => unitCheck(p, ['m²', 'dm²', 'cm²', 'mm²'], 100),
    bullets: ['1 m² = 100 dm²', '1 dm² = 100 cm²', '1 cm² = 100 mm²', 'Hai đơn vị diện tích liền nhau hơn kém nhau 100 lần.'],
    figure: () => ({ kind: 'grid10', label: '1 dm² = 100 cm²', small: '1 cm²' }),
    figCaption: 'Hình vuông cạnh 1 dm gồm 100 ô vuông 1 cm²',
    steps: (p) => unitSteps(p, ['m²', 'dm²', 'cm²', 'mm²'], 100),
  },
  'giay-the-ki': {
    params: [num('m', 'Số phút', 2, 0, 59), num('s', 'Số giây', 15, 0, 59), num('year', 'Năm', 1945, 1, 2100)],
    bullets: ['1 phút = 60 giây', '1 thế kỉ = 100 năm', 'Từ năm 1 đến năm 100 là thế kỉ I; từ năm 2001 đến năm 2100 là thế kỉ XXI.'],
    figure: () => ({ kind: 'clock' }),
    figCaption: 'Kim giây chạy một vòng là 60 giây = 1 phút',
    steps: (p) => {
      const c = Math.ceil(p.year / 100)
      return [
        `${p.m} phút = ${p.m} × 60 = ${p.m * 60} giây`,
        `${p.m} phút ${p.s} giây = ${p.m * 60} + ${p.s} = ${p.m * 60 + p.s} giây`,
        `Năm ${p.year} thuộc thế kỉ ${roman(c)} (thế kỉ thứ ${c})`,
        `vì thế kỉ ${roman(c)} gồm các năm từ ${(c - 1) * 100 + 1} đến ${c * 100}`,
      ]
    },
  },

  // ===== HÌNH HỌC =====
  goc: {
    params: [num('deg', 'Số đo góc (độ)', 130, 1, 180)],
    bullets: ['Đơn vị đo góc là độ (°), đo bằng thước đo góc.', 'Góc nhọn < 90°; góc vuông = 90°.', 'Góc tù: lớn hơn 90° và bé hơn 180°.', 'Góc bẹt = 180°.'],
    figure: (p) => ({ kind: 'angle', deg: p.deg }),
    figCaption: (p) => `Mở góc từ 0° đến ${p.deg}°`,
    steps: (p) => {
      const k = p.deg < 90 ? 'góc nhọn' : p.deg === 90 ? 'góc vuông' : p.deg < 180 ? 'góc tù' : 'góc bẹt'
      return [
        `Góc có số đo ${p.deg}°`,
        p.deg < 90 ? `${p.deg}° < 90°` : p.deg === 90 ? `${p.deg}° = 90°` : p.deg < 180 ? `90° < ${p.deg}° < 180°` : `${p.deg}° = 180°`,
        `Vậy đây là ${k}`,
      ]
    },
  },
  'hinh-hoc-nhan-biet': {
    params: [select('shape', 'Hình muốn học', ['Hai đường thẳng vuông góc', 'Hai đường thẳng song song', 'Hình bình hành', 'Hình thoi'])],
    bullets: ['Hai đường thẳng vuông góc tạo thành 4 góc vuông chung đỉnh.', 'Hai đường thẳng song song không bao giờ cắt nhau.', 'Hình bình hành: hai cặp cạnh đối diện song song và bằng nhau.', 'Hình thoi: hai cặp cạnh đối diện song song, bốn cạnh bằng nhau.'],
    figure: (p) => ({ kind: 'shape', shapeKind: SHAPE_KIND[p.shape] }),
    figCaption: (p) => p.shape,
    steps: (p) => SHAPE_STEPS[p.shape],
  },
  'chu-vi-dien-tich': {
    params: [num('a', 'Chiều dài (cm)', 5, 1, 20), num('b', 'Chiều rộng (cm)', 3, 1, 20)],
    validate: (p) => (p.b > p.a ? 'Chiều rộng không được lớn hơn chiều dài.' : null),
    bullets: ['Hình chữ nhật: Chu vi = (dài + rộng) × 2; Diện tích = dài × rộng.', 'Hình vuông: Chu vi = cạnh × 4; Diện tích = cạnh × cạnh.', 'Các số đo phải cùng đơn vị.'],
    figure: (p) => ({ kind: 'rectGrid', w: p.a, h: p.b }),
    figCaption: 'Đếm số ô vuông 1 cm² bên trong hình',
    steps: (p) => (p.a === p.b
      ? [`Hình vuông cạnh ${p.a} cm`, `Chu vi: ${p.a} × 4 = ${p.a * 4} (cm)`, `Diện tích: ${p.a} × ${p.a} = ${p.a * p.a} (cm²)`]
      : [`Hình chữ nhật dài ${p.a} cm, rộng ${p.b} cm`, `Chu vi: (${p.a} + ${p.b}) × 2 = ${(p.a + p.b) * 2} (cm)`, `Diện tích: ${p.a} × ${p.b} = ${p.a * p.b} (cm²)`]),
  },

  // ===== THỐNG KÊ =====
  'day-so-lieu': {
    params: [list('nums', 'Dãy số liệu (cách nhau bởi dấu ;)', '132; 128; 140; 135; 128', 3, 8, 9999)],
    bullets: ['Dãy số liệu là các số ghi lại khi thu thập thông tin.', 'Có thể đếm số các số liệu, tìm số lớn nhất, bé nhất, sắp xếp dãy.', 'Số lần xuất hiện: đếm xem một giá trị xuất hiện bao nhiêu lần.'],
    figure: (p) => ({ kind: 'bars', data: p.nums.map((v, i) => [`${i + 1}`, v]) }),
    figCaption: 'Biểu diễn dãy số liệu bằng biểu đồ cột',
    steps: (p) => {
      const s = [...p.nums].sort((x, y) => x - y)
      const cnt = {}
      p.nums.forEach((v) => (cnt[v] = (cnt[v] || 0) + 1))
      const [mv, mc] = Object.entries(cnt).sort((x, y) => y[1] - x[1])[0]
      return [
        `Dãy số liệu: ${p.nums.join('; ')}`,
        `Dãy có ${p.nums.length} số liệu`,
        `Lớn nhất: ${s.at(-1)}; bé nhất: ${s[0]}`,
        `Sắp xếp từ bé đến lớn: ${s.join('; ')}`,
        `Số ${mv} xuất hiện ${mc} lần`,
      ]
    },
  },

  // ===== PHÂN SỐ =====
  'khai-niem-ps': {
    params: [frac('f', 'Phân số', [3, 4], 12)],
    validate: (p) => (p.f[0] > p.f[1] ? 'Hãy chọn tử số không lớn hơn mẫu số để tô trên một hình.' : null),
    bullets: ['Phân số gồm tử số (trên gạch ngang) và mẫu số (dưới gạch ngang).', 'Mẫu số: hình được chia thành bao nhiêu phần bằng nhau.', 'Tử số: đã tô màu bao nhiêu phần.'],
    figure: (p) => ({ kind: 'fracShow', n: p.f[0], d: p.f[1] }),
    figCaption: (p) => `Chia ${p.f[1]} phần bằng nhau, tô ${p.f[0]} phần`,
    steps: (p) => [`Chia hình thành ${p.f[1]} phần bằng nhau → mẫu số là ${p.f[1]}`, `Tô màu ${p.f[0]} phần → tử số là ${p.f[0]}`, `Phân số chỉ phần tô màu: ${F(p.f[0], p.f[1])}`, `Đọc là: ${docPS(p.f[0], p.f[1])}`],
  },
  'ps-phep-chia': {
    params: [num('a', 'Số cái bánh', 3, 1, 6), num('b', 'Số bạn', 4, 2, 8)],
    bullets: ['Thương của phép chia số tự nhiên có thể viết thành phân số.', 'Số bị chia là tử số, số chia là mẫu số.', 'Mọi số tự nhiên viết được thành phân số có mẫu số là 1.'],
    figure: (p) => ({ kind: 'pies', count: p.a, d: p.b }),
    figCaption: (p) => `Chia đều ${p.a} cái bánh cho ${p.b} bạn`,
    steps: (p) => [`Chia đều ${p.a} cái bánh cho ${p.b} bạn`, `Mỗi cái bánh chia thành ${p.b} phần, mỗi bạn lấy 1 phần của mỗi cái`, `${p.a} : ${p.b} = ${F(p.a, p.b)}`, `Mỗi bạn được ${F(p.a, p.b)} cái bánh`],
  },
  'rut-gon': {
    params: [frac('f', 'Phân số cần rút gọn', [18, 24], 99)],
    validate: (p) => (gcd(p.f[0], p.f[1]) === 1 ? 'Phân số này đã tối giản rồi, hãy nhập phân số khác (ví dụ 18/24).' : null),
    bullets: ['Chia cả tử số và mẫu số cho cùng một số lớn hơn 1.', 'Làm đến khi không chia tiếp được → phân số tối giản.'],
    figure: (p) => {
      const s = simplify(p.f)
      return { kind: 'fracBars', items: [{ n: p.f[0], d: p.f[1] }, { n: s[0], d: s[1], color: '#2fbf71' }] }
    },
    figCaption: 'Phần tô màu bằng nhau – hai phân số bằng nhau',
    steps: (p) => {
      const g = gcd(p.f[0], p.f[1])
      const s = simplify(p.f)
      return [`${p.f[0]} và ${p.f[1]} cùng chia hết cho ${g}`, `${F(...p.f)} = [[${p.f[0]} : ${g}/${p.f[1]} : ${g}]] = ${F(...s)}`, `${F(...s)} là phân số tối giản`]
    },
  },
  'quy-dong': {
    params: [frac('f1', 'Phân số thứ nhất', [2, 3], 20), frac('f2', 'Phân số thứ hai', [5, 6], 20)],
    validate: (p) => (p.f1[1] === p.f2[1] ? 'Hai phân số đã cùng mẫu số, hãy chọn mẫu số khác nhau.' : null),
    bullets: ['Quy đồng: làm cho các phân số có cùng mẫu số mà giá trị không đổi.', 'Nếu mẫu số này chia hết cho mẫu số kia: lấy mẫu số lớn làm mẫu số chung.', 'Nhân cả tử và mẫu với cùng một số.'],
    figure: (p) => {
      const m = lcm(p.f1[1], p.f2[1])
      return { kind: 'fracBars', items: [{ n: p.f1[0], d: p.f1[1] }, { n: p.f1[0] * (m / p.f1[1]), d: m }, { n: p.f2[0], d: p.f2[1], color: '#5b6cff' }, { n: p.f2[0] * (m / p.f2[1]), d: m, color: '#5b6cff' }] }
    },
    figCaption: 'Sau khi quy đồng, các phần có cùng kích thước',
    steps: (p) => {
      const m = lcm(p.f1[1], p.f2[1])
      const k1 = m / p.f1[1]
      const k2 = m / p.f2[1]
      return [
        m === Math.max(p.f1[1], p.f2[1]) ? `${m} chia hết cho ${Math.min(p.f1[1], p.f2[1])} → chọn mẫu số chung là ${m}` : `Mẫu số chung bé nhất của ${p.f1[1]} và ${p.f2[1]} là ${m}`,
        k1 === 1 ? `Giữ nguyên ${F(...p.f1)}` : `${F(...p.f1)} = [[${p.f1[0]} × ${k1}/${p.f1[1]} × ${k1}]] = ${F(p.f1[0] * k1, m)}`,
        k2 === 1 ? `Giữ nguyên ${F(...p.f2)}` : `${F(...p.f2)} = [[${p.f2[0]} × ${k2}/${p.f2[1]} × ${k2}]] = ${F(p.f2[0] * k2, m)}`,
      ]
    },
  },
  'so-sanh-ps': {
    params: [frac('f1', 'Phân số thứ nhất', [2, 3], 20), frac('f2', 'Phân số thứ hai', [3, 4], 20)],
    bullets: ['Cùng mẫu số: phân số nào có tử số lớn hơn thì lớn hơn.', 'Khác mẫu số: quy đồng rồi so sánh tử số.'],
    figure: (p) => ({ kind: 'fracBars', items: [{ n: p.f1[0], d: p.f1[1] }, { n: p.f2[0], d: p.f2[1], color: '#5b6cff' }] }),
    figCaption: 'Phần tô màu dài hơn thì phân số lớn hơn',
    steps: (p) => {
      const l = p.f1[0] * p.f2[1]
      const r = p.f2[0] * p.f1[1]
      const sign = l > r ? '>' : l < r ? '<' : '='
      if (p.f1[1] === p.f2[1]) return [`Hai phân số cùng mẫu số ${p.f1[1]}`, `So sánh tử số: ${p.f1[0]} ${sign} ${p.f2[0]}`, `Vậy ${F(...p.f1)} ${sign} ${F(...p.f2)}`]
      const m = lcm(p.f1[1], p.f2[1])
      const a = p.f1[0] * (m / p.f1[1])
      const b = p.f2[0] * (m / p.f2[1])
      return [`Quy đồng mẫu số, mẫu số chung là ${m}`, `${F(...p.f1)} = ${F(a, m)};   ${F(...p.f2)} = ${F(b, m)}`, `So sánh tử số: ${a} ${sign} ${b}`, `Vậy ${F(...p.f1)} ${sign} ${F(...p.f2)}`]
    },
  },
  'cong-ps': {
    params: [frac('f1', 'Phân số thứ nhất', [1, 2], 20), frac('f2', 'Phân số thứ hai', [1, 3], 20)],
    bullets: ['Cùng mẫu số: cộng hai tử số, giữ nguyên mẫu số.', 'Khác mẫu số: quy đồng rồi cộng.', 'Rút gọn kết quả nếu được.'],
    figure: (p) => {
      const m = lcm(p.f1[1], p.f2[1])
      const items = [{ n: p.f1[0] * (m / p.f1[1]), d: m, label: `${F(...p.f1)} = ${F(p.f1[0] * (m / p.f1[1]), m)}` }, { n: p.f2[0] * (m / p.f2[1]), d: m, color: '#5b6cff', label: `${F(...p.f2)} = ${F(p.f2[0] * (m / p.f2[1]), m)}` }]
      const sn = items[0].n + items[1].n
      if (sn <= m) items.push({ n: sn, d: m, color: '#2fbf71', label: `Tổng: ${F(sn, m)}` })
      return { kind: 'fracBars', items }
    },
    figCaption: 'Ghép phần tô màu của hai phân số',
    steps: (p) => fracAddSteps(p.f1, p.f2, '+'),
  },
  'tru-ps': {
    params: [frac('f1', 'Phân số bị trừ', [3, 4], 20), frac('f2', 'Phân số trừ', [1, 2], 20)],
    validate: (p) => (p.f1[0] * p.f2[1] < p.f2[0] * p.f1[1] ? 'Phân số bị trừ phải lớn hơn hoặc bằng phân số trừ.' : null),
    bullets: ['Cùng mẫu số: lấy tử số trừ tử số, giữ nguyên mẫu số.', 'Khác mẫu số: quy đồng rồi trừ.'],
    figure: (p) => {
      const m = lcm(p.f1[1], p.f2[1])
      const a = p.f1[0] * (m / p.f1[1])
      const b = p.f2[0] * (m / p.f2[1])
      return { kind: 'fracBars', items: [{ n: a, d: m, label: `${F(...p.f1)} = ${F(a, m)}` }, { n: b, d: m, color: '#ff5d5d', label: `bớt ${F(b, m)}` }, { n: a - b, d: m, color: '#2fbf71', label: `Còn ${F(a - b, m)}` }] }
    },
    figCaption: 'Bớt đi phần của phân số trừ',
    steps: (p) => fracAddSteps(p.f1, p.f2, '−'),
  },
  'nhan-ps': {
    params: [frac('f1', 'Phân số thứ nhất', [2, 3], 10), frac('f2', 'Phân số thứ hai', [3, 4], 10)],
    validate: (p) => (p.f1[0] > p.f1[1] || p.f2[0] > p.f2[1] ? 'Để vẽ được mô hình, hãy chọn phân số có tử số không lớn hơn mẫu số.' : null),
    bullets: ['Nhân hai phân số: tử số nhân tử số, mẫu số nhân mẫu số.', 'Nhân phân số với số tự nhiên: nhân số đó với tử số, giữ nguyên mẫu số.'],
    figure: (p) => ({ kind: 'areaModel', a: p.f1[0], b: p.f1[1], c: p.f2[0], d: p.f2[1] }),
    figCaption: 'Phần tô cam là kết quả của phép nhân',
    steps: (p) => {
      const r = [p.f1[0] * p.f2[0], p.f1[1] * p.f2[1]]
      const s = simplify(r)
      return [`${F(...p.f1)} × ${F(...p.f2)} = [[${p.f1[0]} × ${p.f2[0]}/${p.f1[1]} × ${p.f2[1]}]] = ${F(...r)}`, ...(s[1] !== r[1] ? [`Rút gọn: ${F(...r)} = ${F(...s)}`] : [])]
    },
  },
  'chia-ps': {
    params: [frac('f1', 'Phân số bị chia', [2, 3], 20), frac('f2', 'Phân số chia', [4, 5], 20)],
    validate: (p) => (p.f2[0] === 0 ? 'Phân số chia phải khác 0.' : null),
    bullets: ['Phân số đảo ngược: đổi chỗ tử số và mẫu số.', 'Chia hai phân số: nhân phân số thứ nhất với phân số thứ hai đảo ngược.'],
    figure: (p) => ({ kind: 'flip', a: p.f1, b: p.f2 }),
    figCaption: 'Lật ngược phân số thứ hai rồi nhân',
    steps: (p) => {
      const r = [p.f1[0] * p.f2[1], p.f1[1] * p.f2[0]]
      const s = simplify(r)
      return [`Phân số đảo ngược của ${F(...p.f2)} là ${F(p.f2[1], p.f2[0])}`, `${F(...p.f1)} : ${F(...p.f2)} = ${F(...p.f1)} × ${F(p.f2[1], p.f2[0])}`, `= [[${p.f1[0]} × ${p.f2[1]}/${p.f1[1]} × ${p.f2[0]}]] = ${F(...r)}`, ...(s[1] !== r[1] ? [`Rút gọn: ${F(...r)} = ${F(...s)}`] : [])]
    },
  },
  'ps-cua-so': {
    params: [frac('f', 'Phân số', [2, 3], 10), num('x', 'Số', 12, 2, 9999)],
    validate: (p) => (p.x % p.f[1] ? `Số ${p.x} phải chia hết cho mẫu số ${p.f[1]}.` : p.f[0] > p.f[1] ? 'Hãy chọn tử số không lớn hơn mẫu số.' : null),
    bullets: ['Muốn tìm phân số của một số, ta lấy số đó nhân với phân số.', 'Hay: chia số đó cho mẫu số rồi nhân với tử số.'],
    figure: (p) => ({ kind: 'groups', groups: p.f[1], per: p.x / p.f[1], active: p.f[0], emoji: '🍬' }),
    figCaption: (p) => `Chia ${p.x} thành ${p.f[1]} phần bằng nhau, lấy ${p.f[0]} phần`,
    steps: (p) => [`Tìm ${F(...p.f)} của ${p.x}`, `1 phần: ${p.x} : ${p.f[1]} = ${p.x / p.f[1]}`, `${p.f[0]} phần: ${p.x / p.f[1]} × ${p.f[0]} = ${(p.x / p.f[1]) * p.f[0]}`, `Vậy ${F(...p.f)} của ${p.x} là ${(p.x / p.f[1]) * p.f[0]}`],
  },
}

// Biểu thức chứa chữ
const EXPR = {
  '(a + b) × 2': { v: (a, b) => (a + b) * 2, steps: (a, b) => [`Biểu thức: (a + b) × 2`, `Thay a = ${a}, b = ${b}: (${a} + ${b}) × 2`, `= ${a + b} × 2`, `= ${(a + b) * 2}`] },
  'a + b × 3': { v: (a, b) => a + b * 3, steps: (a, b) => [`Biểu thức: a + b × 3`, `Thay a = ${a}, b = ${b}: ${a} + ${b} × 3`, `Nhân trước: = ${a} + ${b * 3}`, `= ${a + b * 3}`] },
  'a × 4 − b': { v: (a, b) => a * 4 - b, steps: (a, b) => [`Biểu thức: a × 4 − b`, `Thay a = ${a}, b = ${b}: ${a} × 4 − ${b}`, `Nhân trước: = ${a * 4} − ${b}`, `= ${a * 4 - b}`] },
  'a − b + 10': { v: (a, b) => a - b + 10, steps: (a, b) => [`Biểu thức: a − b + 10`, `Thay a = ${a}, b = ${b}: ${a} − ${b} + 10`, `Tính từ trái sang phải: = ${a - b} + 10`, `= ${a - b + 10}`] },
}

const SHAPE_KIND = {
  'Hai đường thẳng vuông góc': 'perp',
  'Hai đường thẳng song song': 'parallel',
  'Hình bình hành': 'parallelogram',
  'Hình thoi': 'rhombus',
}

const SHAPE_STEPS = {
  'Hai đường thẳng vuông góc': ['Hai đường thẳng cắt nhau', 'Tạo thành 4 góc vuông chung đỉnh', 'Dùng ê-ke để kiểm tra góc vuông'],
  'Hai đường thẳng song song': ['Hai đường thẳng không bao giờ cắt nhau', 'Khoảng cách giữa chúng luôn bằng nhau', 'Ví dụ: hai cạnh đối diện của hình chữ nhật'],
  'Hình bình hành': ['Có 4 cạnh', 'Hai cặp cạnh đối diện song song', 'Hai cặp cạnh đối diện bằng nhau'],
  'Hình thoi': ['Có 4 cạnh bằng nhau', 'Hai cặp cạnh đối diện song song', 'Hình thoi cũng là một hình bình hành đặc biệt'],
}

function unitCheck(p, units, f) {
  if (p.from === p.to) return 'Hãy chọn hai đơn vị khác nhau.'
  const fi = units.indexOf(p.from)
  const ti = units.indexOf(p.to)
  if (ti < fi) {
    const r = f ** (fi - ti)
    if (p.v % r) return `Để đổi ${p.from} sang ${p.to} ra số tự nhiên, số đo phải chia hết cho ${fmt(r)}.`
  }
  return null
}

function unitSteps(p, units, f) {
  const fi = units.indexOf(p.from)
  const ti = units.indexOf(p.to)
  const r = f ** Math.abs(fi - ti)
  if (ti > fi) return [`Đổi ${fmt(p.v)} ${p.from} sang ${p.to}`, `1 ${p.from} = ${fmt(r)} ${p.to}`, `Đơn vị lớn → đơn vị bé: nhân với ${fmt(r)}`, `${fmt(p.v)} ${p.from} = ${fmt(p.v)} × ${fmt(r)} = ${fmt(p.v * r)} ${p.to}`]
  return [`Đổi ${fmt(p.v)} ${p.from} sang ${p.to}`, `1 ${p.to} = ${fmt(r)} ${p.from}`, `Đơn vị bé → đơn vị lớn: chia cho ${fmt(r)}`, `${fmt(p.v)} ${p.from} = ${fmt(p.v)} : ${fmt(r)} = ${fmt(p.v / r)} ${p.to}`]
}

// ---------- Đọc & kiểm tra tham số ----------
export function defaultParams(id) {
  const sc = SCRIPTS[id]
  const out = {}
  for (const pd of sc?.params || []) out[pd.key] = pd.type === 'fraction' ? `${pd.def[0]}/${pd.def[1]}` : String(pd.def)
  return out
}

// Chuyển giá trị người dùng nhập (chuỗi) thành giá trị dùng được; trả về { values } hoặc { error }
export function parseParams(id, raw) {
  const sc = SCRIPTS[id]
  const values = {}
  for (const pd of sc.params) {
    const v = String(raw[pd.key] ?? '').trim().replace(/[\s.\u00a0]/g, pd.type === 'list' ? ' ' : '')
    if (pd.type === 'number') {
      if (!/^\d+$/.test(v)) return { error: `"${pd.label}": hãy nhập một số tự nhiên.` }
      const n = Number(v)
      if (n < pd.min || n > pd.max) return { error: `"${pd.label}": hãy nhập số từ ${fmt(pd.min)} đến ${fmt(pd.max)}.` }
      values[pd.key] = n
    } else if (pd.type === 'fraction') {
      const m = v.match(/^(\d+)\/(\d+)$/)
      if (!m) return { error: `"${pd.label}": hãy nhập đủ tử số và mẫu số.` }
      const n = Number(m[1])
      const d = Number(m[2])
      if (d < 1 || d > pd.maxD) return { error: `"${pd.label}": mẫu số từ 1 đến ${pd.maxD}.` }
      if (n < 1 || n > 99) return { error: `"${pd.label}": tử số từ 1 đến 99.` }
      values[pd.key] = [n, d]
    } else if (pd.type === 'list') {
      const parts = String(raw[pd.key] ?? '').split(/[;,]/).map((s) => s.trim().replace(/[\s.\u00a0]/g, '')).filter(Boolean)
      if (parts.some((s) => !/^\d+$/.test(s))) return { error: `"${pd.label}": chỉ nhập số tự nhiên, cách nhau bởi dấu ;` }
      const nums = parts.map(Number)
      if (nums.length < pd.minLen || nums.length > pd.maxLen) return { error: `"${pd.label}": nhập từ ${pd.minLen} đến ${pd.maxLen} số.` }
      if (nums.some((x) => x > pd.maxVal)) return { error: `"${pd.label}": mỗi số không quá ${fmt(pd.maxVal)}.` }
      values[pd.key] = nums
    } else {
      values[pd.key] = pd.options.includes(raw[pd.key]) ? raw[pd.key] : pd.def
    }
  }
  const err = sc.validate?.(values)
  return err ? { error: err } : { values }
}
