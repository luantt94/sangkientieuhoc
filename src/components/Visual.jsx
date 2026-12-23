// Hình minh hoạ cho câu hỏi: thanh phân số, góc

function FractionBar({ n, d }) {
  const w = 300
  const cell = w / d
  return (
    <svg viewBox={`0 0 ${w + 4} 54`} className="visual" role="img" aria-label={`Hình chia ${d} phần, tô ${n} phần`}>
      {Array.from({ length: d }, (_, i) => (
        <rect
          key={i}
          x={2 + i * cell}
          y={2}
          width={cell}
          height={50}
          fill={i < n ? '#ffb020' : '#fff'}
          stroke="#334"
          strokeWidth="2"
        />
      ))}
    </svg>
  )
}

function Angle({ deg }) {
  const cx = 110
  const cy = 120
  const r = 90
  const rad = (deg * Math.PI) / 180
  const x2 = cx + r * Math.cos(rad)
  const y2 = cy - r * Math.sin(rad)
  const ar = 28
  const ax = cx + ar * Math.cos(rad)
  const ay = cy - ar * Math.sin(rad)
  const large = deg > 180 ? 1 : 0
  return (
    <svg viewBox="0 0 220 140" className="visual angle" role="img" aria-label={`Góc ${deg} độ`}>
      <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#334" strokeWidth="3" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#334" strokeWidth="3" strokeLinecap="round" />
      {deg === 90 ? (
        <path d={`M ${cx + 18} ${cy} L ${cx + 18} ${cy - 18} L ${cx} ${cy - 18}`} fill="none" stroke="#e5484d" strokeWidth="2" />
      ) : (
        <path d={`M ${cx + ar} ${cy} A ${ar} ${ar} 0 ${large} 0 ${ax} ${ay}`} fill="none" stroke="#e5484d" strokeWidth="2" />
      )}
      <circle cx={cx} cy={cy} r="4" fill="#334" />
      <text x={cx + 34} y={cy - 8} fontSize="13" fill="#e5484d">
        {deg}°
      </text>
    </svg>
  )
}

export default function Visual({ visual }) {
  if (!visual) return null
  if (visual.kind === 'fraction') return <FractionBar n={visual.n} d={visual.d} />
  if (visual.kind === 'angle') return <Angle deg={visual.deg} />
  return null
}
