// Tiện ích dùng chung cho bộ sinh câu hỏi

export const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
export const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Định dạng số kiểu Việt Nam: 1 234 567
export const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')

export const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b))
export const lcm = (a, b) => (a / gcd(a, b)) * b

export const simplify = ([n, d]) => {
  const g = gcd(n, d) || 1
  return [n / g, d / g]
}
export const fracStr = ([n, d]) => `${n}/${d}`

// Tạo câu hỏi trắc nghiệm: đáp án đúng + các phương án nhiễu (không trùng)
export const choiceQ = (text, correct, distractors, extra = {}) => {
  const opts = [String(correct)]
  for (const d of distractors) {
    const s = String(d)
    if (!opts.includes(s) && opts.length < 4) opts.push(s)
  }
  return { type: 'choice', text, answer: String(correct), choices: shuffle(opts), ...extra }
}

export const inputQ = (text, answer, extra = {}) => ({
  type: 'input',
  text,
  answer: String(answer),
  ...extra,
})

// Chuẩn hoá câu trả lời học sinh nhập
const normalize = (s) => String(s).trim().toLowerCase().replace(/\s+/g, '').replace(',', '.')

const parseFrac = (s) => {
  const m = normalize(s).match(/^(-?\d+)(?:\/(\d+))?$/)
  if (!m) return null
  const d = m[2] ? Number(m[2]) : 1
  if (d === 0) return null
  return [Number(m[1]), d]
}

export const checkAnswer = (q, given) => {
  if (q.type === 'choice') return given === q.answer
  if (q.answerType === 'fraction') {
    const a = parseFrac(given)
    const b = parseFrac(q.answer)
    if (!a || !b) return false
    if (q.requireSimplest) {
      const [sn, sd] = simplify(a)
      if (sn !== a[0] || sd !== a[1]) return false
    }
    return a[0] * b[1] === b[0] * a[1]
  }
  return normalize(given) === normalize(q.answer)
}

// Đáp án để hiển thị (phân số dạng đứng)
export const answerText = (q) => (q.answerType === 'fraction' && q.answer.includes('/') ? `[[${q.answer}]]` : q.answer)

// Chuyển giá trị ô nhập phân số thành câu trả lời để chấm ("5/" → "5")
export const fractionValue = (v) => {
  const [n = '', d = ''] = String(v || '').split('/')
  if (n === '') return ''
  return d === '' ? n : `${n}/${d}`
}
