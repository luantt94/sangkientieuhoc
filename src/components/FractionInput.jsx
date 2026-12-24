// Ô nhập phân số: tử số ở trên, mẫu số ở dưới. Giá trị dạng "tử/mẫu".
export default function FractionInput({ value, onChange, disabled, status, label }) {
  const [n = '', d = ''] = String(value || '').split('/')
  const clean = (s) => s.replace(/[^0-9]/g, '').slice(0, 5)
  const set = (nn, dd) => onChange(nn === '' && dd === '' ? '' : `${nn}/${dd}`)
  return (
    <div className={`frac-input ${status || ''}`} role="group" aria-label={label || 'Nhập phân số'}>
      <input
        inputMode="numeric"
        value={n}
        placeholder="tử"
        aria-label="Tử số"
        disabled={disabled}
        onChange={(e) => set(clean(e.target.value), d)}
      />
      <span className="frac-input-line" />
      <input
        inputMode="numeric"
        value={d}
        placeholder="mẫu"
        aria-label="Mẫu số"
        disabled={disabled}
        onChange={(e) => set(n, clean(e.target.value))}
      />
    </div>
  )
}

