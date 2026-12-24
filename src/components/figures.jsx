// Bộ hình minh hoạ (SVG) dùng cho phần lý thuyết và câu hỏi
import { fmt } from '../lib/utils.js'

const INK = '#2b2d42'
const FILL = '#ffc93c'
const FILL2 = '#5b6cff'

// ---------- Phân số ----------
export function FracBar({ n, d, color = FILL, width = 300, label }) {
  const cell = width / d
  return (
    <svg viewBox={`0 0 ${width + 4} ${label ? 74 : 54}`} className="fig" style={{ maxWidth: width + 4 }} role="img" aria-label={`Thanh chia ${d} phần, tô ${n} phần`}>
      {Array.from({ length: d }, (_, i) => (
        <rect key={i} x={2 + i * cell} y={2} width={cell} height={50} fill={i < n ? color : '#fff'} stroke={INK} strokeWidth="2" />
      ))}
      {label && <text x={(width + 4) / 2} y={70} textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>{label}</text>}
    </svg>
  )
}

export function FracCircle({ n, d, color = FILL, size = 120 }) {
  const r = 50
  const c = 56
  const slices = Array.from({ length: d }, (_, i) => {
    const a0 = (i / d) * 2 * Math.PI - Math.PI / 2
    const a1 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2
    const large = 1 / d > 0.5 ? 1 : 0
    const p = d === 1
      ? `M ${c - r} ${c} A ${r} ${r} 0 1 1 ${c + r} ${c} A ${r} ${r} 0 1 1 ${c - r} ${c}`
      : `M ${c} ${c} L ${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)} Z`
    return <path key={i} d={p} fill={i < n ? color : '#fff'} stroke={INK} strokeWidth="2" />
  })
  return (
    <svg viewBox="0 0 112 112" className="fig" style={{ maxWidth: size }} role="img" aria-label={`Hình tròn chia ${d} phần, tô ${n} phần`}>
      {slices}
    </svg>
  )
}

// Mô hình diện tích cho phép nhân phân số: a/b × c/d
export function AreaModel({ a, b, c, d }) {
  const W = 240
  const H = 160
  const cw = W / d
  const ch = H / b
  const cells = []
  for (let r = 0; r < b; r++) {
    for (let k = 0; k < d; k++) {
      const inRow = r < a
      const inCol = k < c
      const fill = inRow && inCol ? '#ff8a3d' : inCol ? '#ffe3a3' : inRow ? '#dfe3ff' : '#fff'
      cells.push(<rect key={`${r}-${k}`} x={4 + k * cw} y={4 + r * ch} width={cw} height={ch} fill={fill} stroke={INK} strokeWidth="1.5" />)
    }
  }
  return (
    <svg viewBox={`0 0 ${W + 8} ${H + 8}`} className="fig" style={{ maxWidth: 260 }} role="img" aria-label="Mô hình nhân phân số">
      {cells}
    </svg>
  )
}

// ---------- Số ----------
const HANG = [
  ['Trăm triệu', 'Chục triệu', 'Triệu'],
  ['Trăm nghìn', 'Chục nghìn', 'Nghìn'],
  ['Trăm', 'Chục', 'Đơn vị'],
]
const LOP = ['Lớp triệu', 'Lớp nghìn', 'Lớp đơn vị']

export function PlaceValueTable({ number, highlight }) {
  const digits = String(number).padStart(9, ' ').split('')
  return (
    <div className="pv-wrap">
      <table className="pv">
        <thead>
          <tr>
            {LOP.map((l, i) => (
              <th key={l} colSpan={3} className={`lop lop-${i}`}>{l}</th>
            ))}
          </tr>
          <tr>
            {HANG.flat().map((h, i) => (
              <th key={h} className={`hang lop-${Math.floor(i / 3)}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {digits.map((d, i) => (
              <td key={i} className={`lop-${Math.floor(i / 3)} ${highlight === i ? 'hl' : ''}`}>{d.trim()}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export function NumberLine({ start, step = 1, count = 6, marks = {}, labelEvery = 1 }) {
  const W = 520
  const gap = (W - 40) / (count - 1)
  return (
    <svg viewBox={`0 0 ${W} 86`} className="fig wide" role="img" aria-label="Tia số">
      <line x1="10" y1="40" x2={W - 6} y2="40" stroke={INK} strokeWidth="2.5" />
      <path d={`M ${W - 14} 33 L ${W - 4} 40 L ${W - 14} 47`} fill="none" stroke={INK} strokeWidth="2.5" />
      {Array.from({ length: count }, (_, i) => {
        const v = start + i * step
        const x = 20 + i * gap
        const m = marks[v]
        return (
          <g key={i}>
            <line x1={x} y1="32" x2={x} y2="48" stroke={INK} strokeWidth="2" />
            {m && <circle cx={x} cy="40" r="9" fill={m.color || FILL} stroke={INK} strokeWidth="2" />}
            {(i % labelEvery === 0 || m) && (
              <text x={x} y="70" textAnchor="middle" fontSize="14" fontWeight={m ? 800 : 600} fill={m ? (m.color || '#c48a00') : INK}>{fmt(v)}</text>
            )}
            {m?.label && <text x={x} y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill={m.color || '#c48a00'}>{m.label}</text>}
          </g>
        )
      })}
    </svg>
  )
}

// Làm tròn: đặt một số giữa hai mốc
export function RoundLine({ low, high, value }) {
  const W = 520
  const x = 30 + ((value - low) / (high - low)) * (W - 60)
  const mid = W / 2
  const nearer = value - low >= (high - low) / 2 ? high : low
  return (
    <svg viewBox={`0 0 ${W} 100`} className="fig wide" role="img" aria-label="Làm tròn trên tia số">
      <line x1="20" y1="50" x2={W - 20} y2="50" stroke={INK} strokeWidth="2.5" />
      {[[30, low], [mid, (low + high) / 2], [W - 30, high]].map(([px, v]) => (
        <g key={v}>
          <line x1={px} y1="40" x2={px} y2="60" stroke={INK} strokeWidth="2" />
          <text x={px} y="82" textAnchor="middle" fontSize="14" fontWeight={v === nearer ? 800 : 600} fill={v === nearer ? '#2fbf71' : INK}>{fmt(v)}</text>
        </g>
      ))}
      <circle cx={x} cy="50" r="8" fill="#ff5d5d" stroke={INK} strokeWidth="2" />
      <text x={x} y="26" textAnchor="middle" fontSize="14" fontWeight="800" fill="#ff5d5d">{fmt(value)}</text>
      <path d={`M ${x} 50 L ${nearer === high ? W - 36 : 36} 50`} stroke="#2fbf71" strokeWidth="4" strokeDasharray="6 5" markerEnd="" />
    </svg>
  )
}

// Chấm tròn ghép đôi: minh hoạ số chẵn, số lẻ
export function DotPairs({ n }) {
  const pairs = Math.ceil(n / 2)
  return (
    <svg viewBox={`0 0 ${pairs * 34 + 10} 74`} className="fig" style={{ maxWidth: pairs * 34 + 10 }} role="img" aria-label={`${n} chấm tròn`}>
      {Array.from({ length: n }, (_, i) => {
        const col = Math.floor(i / 2)
        const row = i % 2
        const alone = n % 2 === 1 && i === n - 1
        return <circle key={i} cx={22 + col * 34} cy={20 + row * 34} r="12" fill={alone ? '#ff5d5d' : FILL2} stroke={INK} strokeWidth="2" />
      })}
      {Array.from({ length: Math.floor(n / 2) }, (_, i) => (
        <rect key={i} x={6 + i * 34} y="4" width="32" height="66" rx="16" fill="none" stroke="#2fbf71" strokeWidth="2" strokeDasharray="4 3" />
      ))}
    </svg>
  )
}

// Lưới chấm a × b (tính chất giao hoán của phép nhân)
export function DotGrid({ rows, cols, color = FILL2 }) {
  return (
    <svg viewBox={`0 0 ${cols * 26 + 8} ${rows * 26 + 8}`} className="fig" style={{ maxWidth: cols * 26 + 8 }} role="img" aria-label={`${rows} hàng, ${cols} cột`}>
      {Array.from({ length: rows * cols }, (_, i) => (
        <circle key={i} cx={17 + (i % cols) * 26} cy={17 + Math.floor(i / cols) * 26} r="9" fill={color} />
      ))}
    </svg>
  )
}

// Chia đồ vật thành nhóm, tô một số nhóm (phân số của một số, rút về đơn vị)
export function DotGroups({ groups, per, active, emoji = '🍬' }) {
  return (
    <div className="dot-groups">
      {Array.from({ length: groups }, (_, g) => (
        <div key={g} className={`dot-group ${g < active ? 'on' : ''}`}>
          {Array.from({ length: per }, (_, i) => (
            <span key={i}>{emoji}</span>
          ))}
        </div>
      ))}
    </div>
  )
}

// ---------- Phép tính ----------
// Đặt tính cộng / trừ / nhân theo cột
export function Column({ a, b, op, result, partials }) {
  const rows = [String(a), op + ' ' + String(b)]
  const width = Math.max(...rows.map((r) => r.length), String(result).length, ...(partials || []).map((p, i) => String(p).length + i)) + 1
  const pad = (s, shift = 0) => (s + ' '.repeat(shift)).padStart(width, ' ')
  return (
    <div className="column-calc">
      <div>{pad(String(a))}</div>
      <div><span className="op">{op}</span>{pad(String(b)).slice(1)}</div>
      <div className="rule" />
      {partials && (
        <>
          {partials.map((p, i) => (
            <div key={i} className="partial">{pad(String(p), i)}</div>
          ))}
          <div className="rule" />
        </>
      )}
      <div className="res">{pad(String(result))}</div>
    </div>
  )
}

// Phép chia đặt tính (kiểu Việt Nam, ghi số dư từng bước)
export function LongDivision({ dividend, divisor }) {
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
    steps.push({ upto: i, cur, rem })
    cur = rem
  }
  // Mỗi dòng: số dư của bước trước, hạ chữ số tiếp theo xuống; dòng cuối là số dư cuối cùng
  const lines = steps.map((st, k) =>
    k < steps.length - 1
      ? { text: String(st.rem) + s[steps[k + 1].upto], end: steps[k + 1].upto }
      : { text: String(st.rem), end: st.upto },
  )
  const w = s.length
  return (
    <div className="long-div">
      <div className="ld-left">
        <div>{s}</div>
        {lines.map((ln, i) => (
          <div key={i}>{ln.text.padStart(ln.end + 1, ' ').padEnd(w, ' ')}</div>
        ))}
      </div>
      <div className="ld-right">
        <div className="ld-divisor">{divisor}</div>
        <div className="ld-q">{q}</div>
      </div>
    </div>
  )
}

// Sơ đồ đoạn thẳng cho bài toán tổng – hiệu
export function TapeDiagram({ big, small, sum, diff, bigLabel = 'Số lớn', smallLabel = 'Số bé' }) {
  const scale = 300 / big
  const ws = small * scale
  const wb = big * scale
  return (
    <svg viewBox="0 0 470 120" className="fig wide" role="img" aria-label="Sơ đồ đoạn thẳng">
      <text x="0" y="36" fontSize="14" fontWeight="700" fill={INK}>{bigLabel}</text>
      <text x="0" y="86" fontSize="14" fontWeight="700" fill={INK}>{smallLabel}</text>
      <rect x="80" y="20" width={ws} height="24" fill={FILL2} rx="4" />
      <rect x={80 + ws} y="20" width={wb - ws} height="24" fill="#ff8a3d" rx="4" />
      <rect x="80" y="70" width={ws} height="24" fill={FILL2} rx="4" />
      <text x={80 + ws + (wb - ws) / 2} y="14" textAnchor="middle" fontSize="13" fontWeight="800" fill="#ff8a3d">Hiệu {diff}</text>
      <path d={`M ${84 + wb} 20 Q ${104 + wb} 20 ${104 + wb} 57 Q ${104 + wb} 94 ${84 + wb} 94`} fill="none" stroke={INK} strokeWidth="2" />
      <text x={112 + wb} y="62" fontSize="14" fontWeight="800" fill={INK}>Tổng {sum}</text>
    </svg>
  )
}

// Biểu đồ cột (thống kê, trung bình cộng)
export function Bars({ data, avg, unit = '' }) {
  const max = Math.max(...data.map((d) => d[1]), avg || 0)
  const W = 60 + data.length * 70
  const H = 170
  const y = (v) => 140 - (v / max) * 115
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="fig" style={{ maxWidth: W }} role="img" aria-label="Biểu đồ cột">
      <line x1="30" y1="140" x2={W - 10} y2="140" stroke={INK} strokeWidth="2" />
      {data.map(([label, v], i) => (
        <g key={label}>
          <rect x={45 + i * 70} y={y(v)} width="44" height={140 - y(v)} rx="5" fill={['#5b6cff', '#ff8a3d', '#2fbf71', '#e84393', '#9b59b6'][i % 5]} />
          <text x={67 + i * 70} y={y(v) - 6} textAnchor="middle" fontSize="14" fontWeight="800" fill={INK}>{v}{unit}</text>
          <text x={67 + i * 70} y="160" textAnchor="middle" fontSize="13" fill={INK}>{label}</text>
        </g>
      ))}
      {avg !== undefined && (
        <g>
          <line x1="30" y1={y(avg)} x2={W - 10} y2={y(avg)} stroke="#ff5d5d" strokeWidth="2.5" strokeDasharray="7 5" />
          <text x="32" y={y(avg) - 5} fontSize="12" fontWeight="800" fill="#ff5d5d">TBC = {avg}</text>
        </g>
      )}
    </svg>
  )
}

// ---------- Đo lường ----------
export function UnitLadder({ units, factor }) {
  return (
    <div className="ladder">
      {units.map((u, i) => (
        <div key={u} className="ladder-step" style={{ marginLeft: `${i * 34}px` }}>
          <span className="ladder-unit">{u}</span>
          {i < units.length - 1 && <span className="ladder-arrow">× {factor} ↘</span>}
        </div>
      ))}
    </div>
  )
}

// Ô vuông 10 × 10 (1 dm² = 100 cm²)
export function Grid10({ label = '1 dm² = 100 cm²', small = '1 cm²' }) {
  return (
    <svg viewBox="0 0 240 230" className="fig" style={{ maxWidth: 240 }} role="img" aria-label={label}>
      {Array.from({ length: 100 }, (_, i) => (
        <rect key={i} x={10 + (i % 10) * 20} y={10 + Math.floor(i / 10) * 20} width="20" height="20" fill={i === 0 ? '#ff8a3d' : '#fff7e0'} stroke="#c9b98f" strokeWidth="1" />
      ))}
      <rect x="10" y="10" width="200" height="200" fill="none" stroke={INK} strokeWidth="2.5" />
      <text x="216" y="25" fontSize="11" fontWeight="800" fill="#ff8a3d">← {small}</text>
      <text x="110" y="226" textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>{label}</text>
    </svg>
  )
}

export function Clock({ minutes = 10, seconds = 15 }) {
  const c = 70
  const hand = (val, max, len, w, color) => {
    const a = (val / max) * 2 * Math.PI - Math.PI / 2
    return <line x1={c} y1={c} x2={c + len * Math.cos(a)} y2={c + len * Math.sin(a)} stroke={color} strokeWidth={w} strokeLinecap="round" />
  }
  return (
    <svg viewBox="0 0 140 140" className="fig" style={{ maxWidth: 150 }} role="img" aria-label="Đồng hồ có kim giây">
      <circle cx={c} cy={c} r="64" fill="#fff" stroke={INK} strokeWidth="4" />
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i / 60) * 2 * Math.PI
        const r1 = i % 5 === 0 ? 52 : 57
        return <line key={i} x1={c + r1 * Math.cos(a)} y1={c + r1 * Math.sin(a)} x2={c + 61 * Math.cos(a)} y2={c + 61 * Math.sin(a)} stroke={INK} strokeWidth={i % 5 === 0 ? 2.5 : 1} />
      })}
      {hand(10, 12, 30, 5, INK)}
      {hand(minutes, 60, 46, 3.5, INK)}
      {hand(seconds, 60, 54, 1.8, '#ff5d5d')}
      <circle cx={c} cy={c} r="4" fill="#ff5d5d" />
    </svg>
  )
}

// ---------- Hình học ----------
export function AngleFig({ deg, label, size = 200 }) {
  const cx = 100
  const cy = 110
  const r = 80
  const rad = (deg * Math.PI) / 180
  const ar = 26
  return (
    <svg viewBox="0 0 200 140" className="fig" style={{ maxWidth: size }} role="img" aria-label={`Góc ${deg} độ`}>
      <line x1={cx - (deg === 180 ? r : 0)} y1={cy} x2={cx + r} y2={cy} stroke={INK} strokeWidth="3" strokeLinecap="round" />
      {deg !== 180 && <line x1={cx} y1={cy} x2={cx + r * Math.cos(rad)} y2={cy - r * Math.sin(rad)} stroke={INK} strokeWidth="3" strokeLinecap="round" />}
      {deg === 90 ? (
        <path d={`M ${cx + 16} ${cy} L ${cx + 16} ${cy - 16} L ${cx} ${cy - 16}`} fill="none" stroke="#e5484d" strokeWidth="2" />
      ) : (
        <path d={`M ${cx + ar} ${cy} A ${ar} ${ar} 0 0 0 ${cx + ar * Math.cos(rad)} ${cy - ar * Math.sin(rad)}`} fill="none" stroke="#e5484d" strokeWidth="2" />
      )}
      <circle cx={cx} cy={cy} r="4" fill={INK} />
      <text x={cx} y={cy + 24} textAnchor="middle" fontSize="14" fontWeight="800" fill="#e5484d">{label ? `${label} (${deg}°)` : `${deg}°`}</text>
    </svg>
  )
}

export function Shape({ kind }) {
  const common = { fill: '#eef0ff', stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }
  let body = null
  let caption = ''
  if (kind === 'perp') {
    caption = 'Hai đường thẳng vuông góc'
    body = (
      <>
        <line x1="20" y1="90" x2="180" y2="90" stroke={INK} strokeWidth="3" />
        <line x1="100" y1="10" x2="100" y2="130" stroke={INK} strokeWidth="3" />
        <path d="M 100 76 L 114 76 L 114 90" fill="none" stroke="#e5484d" strokeWidth="2" />
      </>
    )
  } else if (kind === 'parallel') {
    caption = 'Hai đường thẳng song song'
    body = (
      <>
        <line x1="15" y1="45" x2="185" y2="45" stroke={INK} strokeWidth="3" />
        <line x1="15" y1="95" x2="185" y2="95" stroke={INK} strokeWidth="3" />
        <text x="100" y="76" textAnchor="middle" fontSize="12" fill="#e5484d" fontWeight="700">không cắt nhau</text>
      </>
    )
  } else if (kind === 'parallelogram') {
    caption = 'Hình bình hành ABCD'
    body = (
      <>
        <polygon points="50,30 180,30 150,110 20,110" {...common} />
        {[['A', 46, 22], ['B', 184, 22], ['C', 156, 126], ['D', 12, 126]].map(([t, x, y]) => <text key={t} x={x} y={y} fontSize="14" fontWeight="800">{t}</text>)}
      </>
    )
  } else if (kind === 'rhombus') {
    caption = 'Hình thoi MNPQ'
    body = (
      <>
        <polygon points="100,10 160,70 100,130 40,70" {...common} fill="#fff3d6" />
        {[[130, 36], [130, 108], [66, 108], [66, 36]].map(([x, y], i) => <line key={i} x1={x - 5} y1={y - 5} x2={x + 5} y2={y + 5} stroke="#e5484d" strokeWidth="2.5" />)}
      </>
    )
  }
  return (
    <figure className="shape-fig">
      <svg viewBox="0 0 200 140" className="fig" style={{ maxWidth: 200 }} role="img" aria-label={caption}>{body}</svg>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

// Hình chữ nhật có lưới ô vuông và kích thước
export function RectGrid({ w, h, square }) {
  const u = 34
  return (
    <svg viewBox={`0 0 ${w * u + 70} ${h * u + 50}`} className="fig" style={{ maxWidth: w * u + 70 }} role="img" aria-label={`Hình ${square ? 'vuông' : 'chữ nhật'} ${w} × ${h}`}>
      {Array.from({ length: w * h }, (_, i) => (
        <rect key={i} x={10 + (i % w) * u} y={10 + Math.floor(i / w) * u} width={u} height={u} fill={square ? '#e6f8ee' : '#eef0ff'} stroke="#b9bfe0" strokeWidth="1" />
      ))}
      <rect x="10" y="10" width={w * u} height={h * u} fill="none" stroke={INK} strokeWidth="3" />
      <text x={10 + (w * u) / 2} y={h * u + 34} textAnchor="middle" fontSize="15" fontWeight="800" fill={INK}>{w} cm</text>
      <text x={w * u + 18} y={10 + (h * u) / 2 + 5} fontSize="15" fontWeight="800" fill={INK}>{h} cm</text>
    </svg>
  )
}

