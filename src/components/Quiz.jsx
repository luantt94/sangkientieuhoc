import { useEffect, useRef, useState } from 'react'
import MathText from './MathText.jsx'
import Visual from './Visual.jsx'
import { checkAnswer } from '../lib/utils.js'

export default function Quiz({ title, questions, onFinish, onExit }) {
  const [idx, setIdx] = useState(0)
  const [value, setValue] = useState('')
  const [result, setResult] = useState(null) // null | {ok, given}
  const [log, setLog] = useState([])
  const inputRef = useRef(null)
  const q = questions[idx]

  useEffect(() => {
    if (q?.type === 'input' && !result) inputRef.current?.focus()
  }, [idx, q, result])

  const submit = (given) => {
    if (result || String(given).trim() === '') return
    const ok = checkAnswer(q, given)
    setResult({ ok, given })
    setLog((l) => [...l, { q, given, ok }])
  }

  const next = () => {
    if (idx + 1 >= questions.length) {
      onFinish(log)
      return
    }
    setIdx(idx + 1)
    setValue('')
    setResult(null)
  }

  const onKey = (e) => {
    if (e.key !== 'Enter') return
    if (result) next()
    else submit(value)
  }

  const correctCount = log.filter((x) => x.ok).length

  return (
    <div className="quiz">
      <div className="quiz-top">
        <button className="btn ghost" onClick={onExit}>← Thoát</button>
        <div className="quiz-title">{title}</div>
        <div className="score">⭐ {correctCount}</div>
      </div>
      <div className="progress">
        <div className="progress-bar" style={{ width: `${(idx / questions.length) * 100}%` }} />
      </div>

      <div className="card question-card">
        <div className="q-meta">
          Câu {idx + 1}/{questions.length} · {q.topicTitle}
        </div>
        <div className="q-text">
          <MathText text={q.text} />
        </div>
        <Visual visual={q.visual} />

        {q.type === 'choice' ? (
          <div className="choices">
            {q.choices.map((c) => {
              let cls = 'choice'
              if (result) {
                if (c === q.answer) cls += ' correct'
                else if (c === result.given) cls += ' wrong'
              }
              return (
                <button key={c} className={cls} disabled={!!result} onClick={() => submit(c)}>
                  <MathText text={c} />
                </button>
              )
            })}
          </div>
        ) : (
          <div className="answer-row">
            <input
              ref={inputRef}
              className={`answer ${result ? (result.ok ? 'correct' : 'wrong') : ''}`}
              value={value}
              placeholder={q.placeholder || 'Nhập đáp án'}
              inputMode={q.answerType === 'fraction' ? 'text' : 'numeric'}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKey}
              disabled={!!result}
            />
            {!result && (
              <button className="btn primary" onClick={() => submit(value)}>
                Kiểm tra
              </button>
            )}
          </div>
        )}

        {result && (
          <div className={`feedback ${result.ok ? 'ok' : 'no'}`}>
            <div className="fb-title">{result.ok ? '🎉 Chính xác! Giỏi lắm!' : '😅 Chưa đúng rồi!'}</div>
            {!result.ok && (
              <div>
                Đáp án đúng: <b><MathText text={q.answerType === 'fraction' && q.answer.includes('/') ? `[[${q.answer}]]` : q.answer} /></b>
              </div>
            )}
            {!result.ok && q.explain && (
              <div className="explain">
                💡 <MathText text={q.explain} />
              </div>
            )}
            <button className="btn primary next" onClick={next} autoFocus>
              {idx + 1 >= questions.length ? 'Xem kết quả' : 'Câu tiếp theo →'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
