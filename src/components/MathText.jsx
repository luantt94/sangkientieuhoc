// Hiển thị văn bản có phân số dạng [[a/b]] thành phân số đứng
export default function MathText({ text }) {
  const parts = String(text).split(/(\[\[\d+\/\d+\]\])/g)
  return (
    <>
      {parts.map((p, i) => {
        const m = p.match(/^\[\[(\d+)\/(\d+)\]\]$/)
        if (!m) return <span key={i}>{p}</span>
        return (
          <span key={i} className="frac">
            <span className="frac-n">{m[1]}</span>
            <span className="frac-d">{m[2]}</span>
          </span>
        )
      })}
    </>
  )
}
