// Các khối trình bày dùng trong phần lý thuyết
export const Fr = ({ n, d }) => (
  <span className="frac">
    <span className="frac-n">{n}</span>
    <span className="frac-d">{d}</span>
  </span>
)

export const Remember = ({ children }) => (
  <div className="remember">
    <div className="remember-title">📌 Ghi nhớ</div>
    {children}
  </div>
)

export const Example = ({ title = 'Ví dụ', children }) => (
  <div className="example">
    <div className="example-title">✏️ {title}</div>
    {children}
  </div>
)

export const Fig = ({ caption, children }) => (
  <figure className="lesson-fig">
    <div className="lesson-fig-body">{children}</div>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
)

export const Row = ({ children }) => <div className="fig-row">{children}</div>

export const Note = ({ children }) => <div className="note">💡 {children}</div>

