// Danh sách chủ đề luyện tập — bám theo giáo án Toán 4 (35 tuần)
// Mỗi chủ đề có hàm gen() sinh ngẫu nhiên một câu hỏi.
// Phân số trong đề viết dạng [[a/b]] để hiển thị dạng phân số đứng.

import {
  rand, pick, shuffle, fmt, gcd, lcm, simplify, fracStr, choiceQ, inputQ,
} from './utils.js'
import { docSo } from './docSo.js'

// Lời giải cộng/trừ phân số: quy đồng rồi tính
const addSteps = (a, b, op) => {
  const calc = op === '+' ? (x, y) => x + y : (x, y) => x - y
  if (a[1] === b[1]) {
    const r = [calc(a[0], b[0]), a[1]]
    const s = simplify(r)
    return `Cùng mẫu số, giữ nguyên mẫu: ${F(...a)} ${op} ${F(...b)} = ${F(...r)}` + (s[1] !== r[1] ? ` = ${F(...s)}.` : '.')
  }
  const d = lcm(a[1], b[1])
  const x = a[0] * (d / a[1])
  const y = b[0] * (d / b[1])
  const r = [calc(x, y), d]
  const s = simplify(r)
  return `Quy đồng mẫu số: ${F(x, d)} ${op} ${F(y, d)} = ${F(...r)}` + (s[1] !== r[1] ? ` = ${F(...s)}.` : '.')
}

const F = (n, d) => (d === 1 ? String(n) : `[[${n}/${d}]]`)
const fracQ = (text, [n, d], explain, simplest = true) => {
  const [sn, sd] = simplify([n, d])
  return inputQ(text, sd === 1 ? sn : fracStr([sn, sd]), {
    answerType: 'fraction',
    requireSimplest: simplest,
    placeholder: 'ví dụ: 3/4',
    explain,
  })
}

const HANG = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn', 'triệu', 'chục triệu', 'trăm triệu']

// Phân số ngẫu nhiên, tử < mẫu (hoặc cho phép lớn hơn)
const randFrac = (maxD = 10, proper = true) => {
  const d = rand(2, maxD)
  const n = proper ? rand(1, d - 1) : rand(1, d * 2)
  return [n, d]
}

export const CHAPTERS = [
  {
    id: 'so-tu-nhien',
    title: 'Số tự nhiên',
    icon: '🔢',
    color: '#4f7cff',
    topics: [
      {
        id: 'doc-viet-so',
        title: 'Đọc, viết số',
        weeks: 'Tuần 1, 5–6',
        gen() {
          const n = pick([rand(10000, 99999), rand(100000, 999999), rand(1000000, 99999999)])
          if (Math.random() < 0.5) {
            const s = String(n).split('')
            const swap = () => {
              const a = [...s]
              const i = rand(0, a.length - 2)
              ;[a[i], a[i + 1]] = [a[i + 1], a[i]]
              return Number(a.join(''))
            }
            return choiceQ(
              `Số ${fmt(n)} đọc là:`,
              docSo(n),
              [docSo(swap()), docSo(n + pick([10, 100, 1000])), docSo(swap()), docSo(n + 1)],
            )
          }
          return inputQ(`Viết số: "${docSo(n)}"`, n, {
            placeholder: 'Nhập số',
            explain: `Số cần viết là ${fmt(n)}.`,
          })
        },
      },
      {
        id: 'hang-lop',
        title: 'Hàng và lớp, giá trị chữ số',
        weeks: 'Tuần 5–6',
        gen() {
          const n = rand(100000, 99999999)
          const s = String(n)
          const pos = rand(0, s.length - 1)
          const digit = Number(s[pos])
          const place = s.length - 1 - pos
          if (Math.random() < 0.5 || digit === 0) {
            return choiceQ(
              `Trong số ${fmt(n)}, chữ số ở vị trí thứ ${pos + 1} (tính từ trái sang) là ${digit}. Chữ số đó thuộc hàng nào?`,
              HANG[place],
              shuffle(HANG.filter((h) => h !== HANG[place])),
            )
          }
          const value = digit * 10 ** place
          return inputQ(
            `Trong số ${fmt(n)}, chữ số ${digit} ở hàng ${HANG[place]} có giá trị là bao nhiêu?`,
            value,
            { explain: `Chữ số ${digit} ở hàng ${HANG[place]} có giá trị ${fmt(value)}.` },
          )
        },
      },
      {
        id: 'cau-tao-so',
        title: 'Viết số thành tổng',
        weeks: 'Tuần 1, 6',
        gen() {
          const n = rand(10000, 999999)
          const parts = String(n)
            .split('')
            .map((d, i, a) => Number(d) * 10 ** (a.length - 1 - i))
            .filter((x) => x > 0)
          if (Math.random() < 0.5) {
            return inputQ(`${parts.map(fmt).join(' + ')} = ?`, n, {
              explain: `Gộp các hàng lại ta được ${fmt(n)}.`,
            })
          }
          const wrong1 = [...parts]
          wrong1[0] = wrong1[0] / 10
          const wrong2 = [...parts]
          wrong2[wrong2.length - 1] = wrong2[wrong2.length - 1] * 10
          return choiceQ(
            `Viết số ${fmt(n)} thành tổng:`,
            parts.map(fmt).join(' + '),
            [wrong1.map(fmt).join(' + '), wrong2.map(fmt).join(' + '), parts.slice(1).map(fmt).join(' + ')],
          )
        },
      },
      {
        id: 'lien-truoc-sau',
        title: 'Số liền trước, liền sau',
        weeks: 'Tuần 1, 7',
        gen() {
          const n = pick([rand(10000, 99999), rand(100000, 9999999), rand(1, 99) * 1000])
          const after = Math.random() < 0.5
          return inputQ(
            `Số liền ${after ? 'sau' : 'trước'} của ${fmt(n)} là số nào?`,
            after ? n + 1 : n - 1,
            { explain: `Số liền ${after ? 'sau' : 'trước'} hơn kém số đã cho 1 đơn vị: ${fmt(after ? n + 1 : n - 1)}.` },
          )
        },
      },
      {
        id: 'chan-le',
        title: 'Số chẵn, số lẻ',
        weeks: 'Tuần 2',
        gen() {
          const r = Math.random()
          if (r < 0.5) {
            const n = rand(100, 999999)
            return choiceQ(`Số ${fmt(n)} là số chẵn hay số lẻ?`, n % 2 === 0 ? 'Số chẵn' : 'Số lẻ', ['Số chẵn', 'Số lẻ'], {
              explain: `Chữ số tận cùng là ${n % 10} nên đó là ${n % 2 === 0 ? 'số chẵn' : 'số lẻ'}.`,
            })
          }
          const even = Math.random() < 0.5
          const nums = shuffle([rand(50, 999) * 2, rand(50, 999) * 2 + 1, rand(50, 999) * 2 + 1, rand(50, 999) * 2])
          const odd = nums.filter((x) => x % 2 === 1)
          const evs = nums.filter((x) => x % 2 === 0)
          const correct = even ? evs[0] : odd[0]
          return choiceQ(`Số nào dưới đây là số ${even ? 'chẵn' : 'lẻ'}?`, fmt(correct), (even ? odd : evs).map(fmt).concat(fmt(correct + 2)))
        },
      },
      {
        id: 'so-sanh',
        title: 'So sánh số',
        weeks: 'Tuần 1, 7',
        gen() {
          const a = rand(10000, 9999999)
          const b = pick([a, a + pick([1, 10, 100, -1, -10, -1000]), rand(10000, 9999999)])
          const sign = a > b ? '>' : a < b ? '<' : '='
          return choiceQ(`Chọn dấu thích hợp:  ${fmt(a)} ☐ ${fmt(b)}`, sign, ['>', '<', '='])
        },
      },
      {
        id: 'lon-nhat',
        title: 'Số lớn nhất, bé nhất',
        weeks: 'Tuần 1, 7',
        gen() {
          const base = rand(10000, 999999)
          const nums = new Set([base])
          while (nums.size < 4) nums.add(base + pick([-1, 1]) * pick([1, 9, 10, 90, 100, 900, 1000]) * rand(1, 5))
          const arr = [...nums]
          const max = Math.random() < 0.5
          const ans = max ? Math.max(...arr) : Math.min(...arr)
          return choiceQ(`Số ${max ? 'lớn nhất' : 'bé nhất'} trong các số sau là:`, fmt(ans), arr.map(fmt))
        },
      },
      {
        id: 'lam-tron',
        title: 'Làm tròn số',
        weeks: 'Tuần 1, 7',
        gen() {
          const n = rand(10000, 9999999)
          const [unit, name] = pick([
            [1000, 'nghìn'],
            [10000, 'chục nghìn'],
            [100000, 'trăm nghìn'],
          ])
          const r = Math.round(n / unit) * unit
          return inputQ(`Làm tròn số ${fmt(n)} đến hàng ${name}.`, r, {
            explain: `Xét chữ số ngay sau hàng ${name}: nếu bé hơn 5 thì làm tròn xuống, còn lại làm tròn lên. Kết quả: ${fmt(r)}.`,
          })
        },
      },
      {
        id: 'bieu-thuc-chu',
        title: 'Biểu thức chứa chữ',
        weeks: 'Tuần 2',
        gen() {
          const a = rand(2, 50)
          const b = rand(2, 20)
          const c = rand(2, 9)
          const forms = [
            [`a + b × ${c}`, a + b * c],
            [`(a + b) × ${c}`, (a + b) * c],
            [`a × ${c} − b`, a * c - b],
            [`a + b + ${c * 10}`, a + b + c * 10],
          ]
          const [expr, v] = pick(forms.filter(([, val]) => val >= 0))
          return inputQ(`Tính giá trị của biểu thức ${expr} với a = ${a}, b = ${b}.`, v, {
            explain: `Thay a = ${a}, b = ${b} vào biểu thức rồi tính (nhân chia trước, cộng trừ sau): ${v}.`,
          })
        },
      },
    ],
  },
  {
    id: 'phep-tinh',
    title: 'Phép tính với số tự nhiên',
    icon: '➕',
    color: '#ff7a45',
    topics: [
      {
        id: 'cong-tru',
        title: 'Cộng, trừ số có nhiều chữ số',
        weeks: 'Tuần 11–12',
        gen() {
          const a = rand(10000, 999999)
          const b = rand(1000, 999999)
          if (Math.random() < 0.5) return inputQ(`${fmt(a)} + ${fmt(b)} = ?`, a + b, { explain: `Đặt tính rồi cộng từ phải sang trái: ${fmt(a + b)}.` })
          const [x, y] = a >= b ? [a, b] : [b, a]
          return inputQ(`${fmt(x)} − ${fmt(y)} = ?`, x - y, { explain: `Đặt tính rồi trừ từ phải sang trái: ${fmt(x - y)}.` })
        },
      },
      {
        id: 'nhan',
        title: 'Phép nhân',
        weeks: 'Tuần 19–21',
        gen() {
          const kind = rand(0, 2)
          let a, b
          if (kind === 0) [a, b] = [rand(1000, 99999), rand(2, 9)]
          else if (kind === 1) [a, b] = [rand(100, 9999), rand(11, 99)]
          else [a, b] = [rand(10, 9999), pick([10, 100, 1000])]
          return inputQ(`${fmt(a)} × ${fmt(b)} = ?`, a * b, { explain: `${fmt(a)} × ${fmt(b)} = ${fmt(a * b)}.` })
        },
      },
      {
        id: 'chia',
        title: 'Phép chia',
        weeks: 'Tuần 19–22',
        gen() {
          const b = Math.random() < 0.5 ? rand(2, 9) : rand(11, 99)
          const q = rand(12, 9999)
          if (Math.random() < 0.3) {
            const r = rand(1, b - 1)
            return inputQ(`${fmt(b * q + r)} : ${b} được thương là bao nhiêu? (bỏ qua số dư)`, q, {
              explain: `${fmt(b * q + r)} : ${b} = ${fmt(q)} (dư ${r}).`,
            })
          }
          return inputQ(`${fmt(b * q)} : ${b} = ?`, q, { explain: `${fmt(b * q)} : ${b} = ${fmt(q)}.` })
        },
      },
      {
        id: 'tinh-chat',
        title: 'Tính bằng cách thuận tiện',
        weeks: 'Tuần 12, 20',
        gen() {
          const forms = [
            () => {
              const x = rand(11, 99)
              const [p, q] = pick([[25, 4], [5, 2], [50, 2], [125, 8], [20, 5]])
              return [`${p} × ${x} × ${q}`, p * x * q, `${p} × ${q} = ${p * q}, rồi nhân với ${x}.`]
            },
            () => {
              const p = rand(11, 89)
              const q = 100 - p
              const x = rand(100, 999)
              return [`${p} + ${x} + ${q}`, p + x + q, `${p} + ${q} = 100, rồi cộng với ${x}.`]
            },
            () => {
              const x = rand(11, 99)
              const p = rand(11, 89)
              const q = 100 - p
              return [`${x} × ${p} + ${x} × ${q}`, x * 100, `${x} × (${p} + ${q}) = ${x} × 100.`]
            },
          ]
          const [expr, v, how] = pick(forms)()
          return inputQ(`Tính bằng cách thuận tiện: ${expr} = ?`, v, { explain: `Gợi ý: ${how} Kết quả: ${fmt(v)}.` })
        },
      },
      {
        id: 'tong-hieu',
        title: 'Tìm hai số biết tổng và hiệu',
        weeks: 'Tuần 12–13',
        gen() {
          const small = rand(10, 500)
          const diff = rand(2, 200)
          const big = small + diff
          const sum = small + big
          const askBig = Math.random() < 0.5
          const ctx = pick([
            [`Tổng của hai số là ${sum}, hiệu của hai số là ${diff}.`, 'số lớn', 'số bé'],
            [`Hai lớp trồng được ${sum} cây. Lớp 4A trồng nhiều hơn lớp 4B ${diff} cây.`, 'số cây lớp 4A', 'số cây lớp 4B'],
            [`Bố và con có tổng số tuổi là ${sum}. Bố hơn con ${diff} tuổi.`, 'tuổi bố', 'tuổi con'],
          ])
          if (ctx[1] === 'tuổi bố' && (small > 60 || diff < 20)) return this.gen()
          return inputQ(`${ctx[0]} Tìm ${askBig ? ctx[1] : ctx[2]}.`, askBig ? big : small, {
            explain: `Số lớn = (${sum} + ${diff}) : 2 = ${big}; Số bé = (${sum} − ${diff}) : 2 = ${small}.`,
          })
        },
      },
      {
        id: 'trung-binh-cong',
        title: 'Tìm số trung bình cộng',
        weeks: 'Tuần 23',
        gen() {
          const k = rand(2, 5)
          const avg = rand(10, 200)
          const nums = Array.from({ length: k - 1 }, () => avg + rand(-avg + 1, avg))
          nums.push(avg * k - nums.reduce((s, x) => s + x, 0))
          if (nums.some((x) => x <= 0)) return this.gen()
          return inputQ(`Tìm số trung bình cộng của các số: ${nums.join('; ')}.`, avg, {
            explain: `(${nums.join(' + ')}) : ${k} = ${avg * k} : ${k} = ${avg}.`,
          })
        },
      },
      {
        id: 'rut-ve-don-vi',
        title: 'Bài toán rút về đơn vị',
        weeks: 'Tuần 23',
        gen() {
          const [thing, unit] = pick([
            ['hộp bánh', 'cái bánh'],
            ['thùng sữa', 'hộp sữa'],
            ['túi', 'kg gạo'],
            ['bao', 'kg xi măng'],
          ])
          const per = rand(3, 25)
          const a = rand(2, 9)
          let b = rand(2, 12)
          if (b === a) b++
          return inputQ(`${a} ${thing} như nhau có ${a * per} ${unit}. Hỏi ${b} ${thing} như thế có bao nhiêu ${unit}?`, b * per, {
            explain: `1 ${thing}: ${a * per} : ${a} = ${per} ${unit}. ${b} ${thing}: ${per} × ${b} = ${b * per} ${unit}.`,
          })
        },
      },
    ],
  },
  {
    id: 'do-luong',
    title: 'Đo lường',
    icon: '⚖️',
    color: '#13a89e',
    topics: [
      {
        id: 'yen-ta-tan',
        title: 'Yến, tạ, tấn',
        weeks: 'Tuần 8',
        gen() {
          const units = [
            ['tấn', 1000],
            ['tạ', 100],
            ['yến', 10],
            ['kg', 1],
          ]
          const i = rand(0, 2)
          const j = rand(i + 1, 3)
          const k = rand(1, 9) * (Math.random() < 0.3 ? 10 : 1)
          const factor = units[i][1] / units[j][1]
          if (Math.random() < 0.5) return inputQ(`${k} ${units[i][0]} = ? ${units[j][0]}`, k * factor, { explain: `1 ${units[i][0]} = ${factor} ${units[j][0]}, nên ${k} ${units[i][0]} = ${k * factor} ${units[j][0]}.` })
          return inputQ(`${k * factor} ${units[j][0]} = ? ${units[i][0]}`, k, { explain: `1 ${units[i][0]} = ${factor} ${units[j][0]}, nên ${k * factor} ${units[j][0]} = ${k} ${units[i][0]}.` })
        },
      },
      {
        id: 'dien-tich-don-vi',
        title: 'Đơn vị đo diện tích',
        weeks: 'Tuần 9',
        gen() {
          const pairs = [
            ['m²', 'dm²', 100],
            ['dm²', 'cm²', 100],
            ['cm²', 'mm²', 100],
            ['m²', 'cm²', 10000],
          ]
          const [big, small, f] = pick(pairs)
          const k = rand(1, 99)
          if (Math.random() < 0.5) return inputQ(`${k} ${big} = ? ${small}`, k * f, { explain: `1 ${big} = ${fmt(f)} ${small}.` })
          return inputQ(`${fmt(k * f)} ${small} = ? ${big}`, k, { explain: `1 ${big} = ${fmt(f)} ${small}.` })
        },
      },
      {
        id: 'giay-the-ki',
        title: 'Giây, thế kỉ',
        weeks: 'Tuần 9–10',
        gen() {
          const r = rand(0, 3)
          if (r === 0) {
            const m = rand(1, 10)
            return inputQ(`${m} phút = ? giây`, m * 60, { explain: `1 phút = 60 giây.` })
          }
          if (r === 1) {
            const m = rand(1, 5)
            const s = rand(1, 59)
            return inputQ(`${m} phút ${s} giây = ? giây`, m * 60 + s, { explain: `${m} × 60 + ${s} = ${m * 60 + s} giây.` })
          }
          if (r === 2) {
            const c = rand(1, 9)
            return inputQ(`${c} thế kỉ = ? năm`, c * 100, { explain: `1 thế kỉ = 100 năm.` })
          }
          const y = rand(101, 2099)
          const c = Math.ceil(y / 100)
          return inputQ(`Năm ${y} thuộc thế kỉ thứ mấy? (viết bằng số)`, c, {
            explain: `Thế kỉ thứ ${c} gồm các năm từ ${(c - 1) * 100 + 1} đến ${c * 100}.`,
          })
        },
      },
    ],
  },
  {
    id: 'hinh-hoc',
    title: 'Hình học',
    icon: '📐',
    color: '#9b59b6',
    topics: [
      {
        id: 'goc',
        title: 'Góc nhọn, góc tù, góc bẹt',
        weeks: 'Tuần 3–5',
        gen() {
          const deg = pick([rand(10, 89), 90, rand(91, 179), 180])
          const kind = deg < 90 ? 'Góc nhọn' : deg === 90 ? 'Góc vuông' : deg < 180 ? 'Góc tù' : 'Góc bẹt'
          return choiceQ(`Góc có số đo ${deg}° là góc gì?`, kind, ['Góc nhọn', 'Góc vuông', 'Góc tù', 'Góc bẹt'], {
            visual: { kind: 'angle', deg },
            explain: 'Góc nhọn < 90°, góc vuông = 90°, 90° < góc tù < 180°, góc bẹt = 180°.',
          })
        },
      },
      {
        id: 'hinh-hoc-nhan-biet',
        title: 'Vuông góc, song song, hình bình hành, hình thoi',
        weeks: 'Tuần 13–15',
        gen() {
          const qs = [
            ['Hình nào có hai cặp cạnh đối diện song song và bốn cạnh bằng nhau?', 'Hình thoi', ['Hình bình hành', 'Hình thang', 'Hình tam giác']],
            ['Hình bình hành có đặc điểm nào?', 'Hai cặp cạnh đối diện song song và bằng nhau', ['Bốn cạnh bằng nhau và bốn góc vuông', 'Chỉ có một cặp cạnh song song', 'Có ba cạnh']],
            ['Hai đường thẳng vuông góc tạo thành mấy góc vuông chung đỉnh?', '4', ['2', '1', '3']],
            ['Hai đường thẳng song song thì:', 'Không bao giờ cắt nhau', ['Cắt nhau tạo 4 góc vuông', 'Cắt nhau tại một điểm', 'Luôn tạo góc nhọn']],
            ['Hình chữ nhật có mấy cặp cạnh song song?', '2', ['1', '3', '4']],
            ['Dụng cụ nào dùng để kiểm tra góc vuông?', 'Ê-ke', ['Com-pa', 'Thước đo độ dài', 'Bút chì']],
            ['Dụng cụ nào dùng để đo độ lớn của góc?', 'Thước đo góc', ['Ê-ke', 'Com-pa', 'Cân đĩa']],
          ]
          const [t, a, d] = pick(qs)
          return choiceQ(t, a, d)
        },
      },
      {
        id: 'chu-vi-dien-tich',
        title: 'Chu vi, diện tích hình chữ nhật, hình vuông',
        weeks: 'Tuần 35',
        gen() {
          const square = Math.random() < 0.35
          const a = rand(5, 60)
          const b = square ? a : rand(2, a - 1 || 2)
          const area = Math.random() < 0.5
          const shape = square ? `Hình vuông có cạnh ${a} cm.` : `Hình chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm.`
          if (area) {
            return inputQ(`${shape} Tính diện tích (cm²).`, a * b, {
              explain: square ? `Diện tích = cạnh × cạnh = ${a} × ${a} = ${a * a} cm².` : `Diện tích = dài × rộng = ${a} × ${b} = ${a * b} cm².`,
            })
          }
          return inputQ(`${shape} Tính chu vi (cm).`, square ? a * 4 : (a + b) * 2, {
            explain: square ? `Chu vi = cạnh × 4 = ${a} × 4 = ${a * 4} cm.` : `Chu vi = (dài + rộng) × 2 = (${a} + ${b}) × 2 = ${(a + b) * 2} cm.`,
          })
        },
      },
    ],
  },
  {
    id: 'thong-ke',
    title: 'Thống kê và xác suất',
    icon: '📊',
    color: '#e84393',
    topics: [
      {
        id: 'day-so-lieu',
        title: 'Dãy số liệu, số lần xuất hiện',
        weeks: 'Tuần 24–25',
        gen() {
          const data = Array.from({ length: rand(6, 9) }, () => rand(20, 45))
          const r = rand(0, 2)
          if (r === 0) return inputQ(`Chiều cao (cm) của một số cây con: ${data.join('; ')}. Cây cao nhất là bao nhiêu cm?`, Math.max(...data))
          if (r === 1) return inputQ(`Dãy số liệu: ${data.join('; ')}. Dãy có bao nhiêu số liệu?`, data.length)
          const colors = ['đỏ', 'xanh', 'vàng']
          const seq = Array.from({ length: rand(8, 12) }, () => pick(colors))
          const c = pick(colors)
          const cnt = seq.filter((x) => x === c).length
          return inputQ(`Bạn An lấy bóng từ hộp và ghi lại màu: ${seq.join(', ')}. Bóng màu ${c} xuất hiện bao nhiêu lần?`, cnt)
        },
      },
    ],
  },
  {
    id: 'phan-so',
    title: 'Phân số',
    icon: '🍕',
    color: '#f1a10d',
    topics: [
      {
        id: 'khai-niem-ps',
        title: 'Khái niệm phân số',
        weeks: 'Tuần 25',
        gen() {
          const d = rand(2, 10)
          const n = rand(1, d - 1)
          if (Math.random() < 0.6) {
            return inputQ(`Hình dưới được chia thành ${d} phần bằng nhau. Phân số chỉ phần đã tô màu là?`, `${n}/${d}`, {
              answerType: 'fraction',
              placeholder: 'ví dụ: 3/4',
              visual: { kind: 'fraction', n, d },
              explain: `Tô ${n} phần trong ${d} phần bằng nhau: ${F(n, d)}.`,
            })
          }
          return choiceQ(`Trong phân số ${F(n, d)}, mẫu số là:`, d, [n, n + d, d + 1])
        },
      },
      {
        id: 'ps-phep-chia',
        title: 'Phân số và phép chia',
        weeks: 'Tuần 26',
        gen() {
          const a = rand(1, 20)
          const b = rand(2, 12)
          return inputQ(`Viết thương của phép chia ${a} : ${b} dưới dạng phân số.`, `${a}/${b}`, {
            answerType: 'fraction',
            placeholder: 'ví dụ: 3/4',
            explain: `${a} : ${b} = ${F(a, b)} (số bị chia là tử số, số chia là mẫu số).`,
          })
        },
      },
      {
        id: 'rut-gon',
        title: 'Rút gọn phân số',
        weeks: 'Tuần 26–27',
        gen() {
          const [n, d] = simplify(randFrac(10))
          const k = rand(2, 9)
          return fracQ(`Rút gọn phân số ${F(n * k, d * k)} thành phân số tối giản.`, [n, d], `Chia cả tử và mẫu cho ${k}: ${F(n, d)}.`)
        },
      },
      {
        id: 'quy-dong',
        title: 'Quy đồng mẫu số',
        weeks: 'Tuần 27',
        gen() {
          const d1 = rand(2, 9)
          let d2 = d1 * rand(2, 4)
          if (Math.random() < 0.4) d2 = rand(2, 9)
          if (d2 === d1) d2 += 1
          const n1 = rand(1, d1 - 1)
          const n2 = rand(1, d2 - 1)
          const m = lcm(d1, d2)
          return inputQ(`Quy đồng mẫu số hai phân số ${F(n1, d1)} và ${F(n2, d2)}. Mẫu số chung bé nhất là bao nhiêu?`, m, {
            explain: `Mẫu số chung bé nhất của ${d1} và ${d2} là ${m}: ${F(n1, d1)} = ${F(n1 * (m / d1), m)}, ${F(n2, d2)} = ${F(n2 * (m / d2), m)}.`,
          })
        },
      },
      {
        id: 'so-sanh-ps',
        title: 'So sánh phân số',
        weeks: 'Tuần 27–28',
        gen() {
          const a = randFrac(10, Math.random() < 0.7)
          let b = randFrac(10, Math.random() < 0.7)
          if (Math.random() < 0.3) b = [a[0] + rand(-1, 1) || 1, a[1]]
          const l = a[0] * b[1]
          const r = b[0] * a[1]
          const sign = l > r ? '>' : l < r ? '<' : '='
          return choiceQ(`Chọn dấu thích hợp:  ${F(...a)}  ☐  ${F(...b)}`, sign, ['>', '<', '='], {
            explain: `Quy đồng: ${F(l, a[1] * b[1])} và ${F(r, a[1] * b[1])}.`,
          })
        },
      },
      {
        id: 'cong-ps',
        title: 'Cộng phân số',
        weeks: 'Tuần 28–29',
        gen() {
          const a = randFrac(9)
          const b = Math.random() < 0.5 ? [rand(1, 9), a[1]] : randFrac(9)
          const res = [a[0] * b[1] + b[0] * a[1], a[1] * b[1]]
          return fracQ(`Tính: ${F(...a)} + ${F(...b)} = ? (viết dạng tối giản)`, res, addSteps(a, b, '+'))
        },
      },
      {
        id: 'tru-ps',
        title: 'Trừ phân số',
        weeks: 'Tuần 29–30',
        gen() {
          let a = randFrac(9, false)
          let b = Math.random() < 0.5 ? [rand(1, 9), a[1]] : randFrac(9)
          if (a[0] * b[1] < b[0] * a[1]) [a, b] = [b, a]
          const res = [a[0] * b[1] - b[0] * a[1], a[1] * b[1]]
          if (res[0] === 0) return this.gen()
          return fracQ(`Tính: ${F(...a)} − ${F(...b)} = ? (viết dạng tối giản)`, res, addSteps(a, b, '−'))
        },
      },
      {
        id: 'nhan-ps',
        title: 'Nhân phân số',
        weeks: 'Tuần 30–31',
        gen() {
          const a = randFrac(9, false)
          const b = Math.random() < 0.3 ? [rand(2, 9), 1] : randFrac(9, false)
          const res = [a[0] * b[0], a[1] * b[1]]
          const bs = b[1] === 1 ? b[0] : F(...b)
          return fracQ(`Tính: ${F(...a)} × ${bs} = ? (viết dạng tối giản)`, res, `Nhân tử với tử, mẫu với mẫu: ${F(res[0], res[1])} = ${F(...simplify(res))}.`)
        },
      },
      {
        id: 'chia-ps',
        title: 'Chia phân số',
        weeks: 'Tuần 31–32',
        gen() {
          const a = randFrac(9, false)
          const b = randFrac(9, false)
          const res = [a[0] * b[1], a[1] * b[0]]
          return fracQ(`Tính: ${F(...a)} : ${F(...b)} = ? (viết dạng tối giản)`, res, `Nhân với phân số đảo ngược: ${F(...a)} × ${F(b[1], b[0])} = ${F(...simplify(res))}.`)
        },
      },
      {
        id: 'ps-cua-so',
        title: 'Tìm phân số của một số',
        weeks: 'Tuần 32',
        gen() {
          const d = rand(2, 9)
          const n = rand(1, d - 1)
          const x = d * rand(2, 15)
          const g = gcd(n, d)
          if (g > 1) return this.gen()
          return inputQ(`Tìm ${F(n, d)} của ${x}.`, (x / d) * n, {
            explain: `${x} × ${F(n, d)} = ${(x / d) * n}.`,
          })
        },
      },
    ],
  },
]

export const ALL_TOPICS = CHAPTERS.flatMap((c) => c.topics.map((t) => ({ ...t, chapter: c })))

export const findTopic = (id) => ALL_TOPICS.find((t) => t.id === id)

// Sinh bộ câu hỏi, tránh trùng đề
export function makeQuiz(topics, count = 10) {
  const qs = []
  const seen = new Set()
  let guard = 0
  while (qs.length < count && guard++ < count * 20) {
    const t = pick(topics)
    const q = t.gen.call(t)
    if (seen.has(q.text)) continue
    seen.add(q.text)
    qs.push({ ...q, topicTitle: t.title })
  }
  return qs
}
