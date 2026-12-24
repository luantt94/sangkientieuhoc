import { useRef, useState } from 'react'
import MathText from './MathText.jsx'
import Visual from './Visual.jsx'
import Confetti from './Confetti.jsx'
import FractionInput from './FractionInput.jsx'
import { makeQuiz } from '../lib/topics.js'
import { checkAnswer, answerText, fractionValue } from '../lib/utils.js'
import { starsFor } from '../lib/progress.js'
import { sounds } from '../lib/sound.js'
import { MASCOT } from '../lib/ui.js'

const LETTERS = ['A', 'B', 'C', 'D']

const givenOf = (q, raw) => (q.answerType === 'fraction' ? fractionValue(raw) : String(raw ?? '').trim())

function QuestionItem({ q, i, value, onChange, graded }) {
  const given = givenOf(q, value)
  const ok = graded ? graded.ok : null
  const status = graded ? (ok ? 'correct' : 'wrong') : ''
  return (
    <div className={`ws-item ${status} ${given !== '' ? 'answered' : ''}`} id={`cau-${i + 1}`}>
      <div className="ws-num">{graded ? (ok ? '✓' : '✗') : i + 1}</div>
      <div className="ws-body">
        <div className="ws-q">
          {graded && <span className="ws-qnum">Câu {i + 1}. </span>}
          <MathText text={q.text} />
        </div>
        <Visual visual={q.visual} />

        {q.type === 'choice' ? (
          <div className="ws-choices">
            {q.choices.map((c, k) => {
              let cls = 'ws-choice'
              if (value === c) cls += ' picked'
              if (graded && c === q.answer) cls += ' right'
              if (graded && value === c && !ok) cls += ' bad'
              return (
                <button key={c} type="button" className={cls} disabled={!!graded} onClick={() => onChange(value === c ? '' : c)}>
                  <span className="letter">{LETTERS[k]}</span>
                  <span><MathText text={c} /></span>
                </button>
              )
            })}
          </div>
        ) : q.answerType === 'fraction' ? (
          <div className="ws-answer-line">
            <span className="ws-answer-label">Trả lời:</span>
            <FractionInput value={value} onChange={onChange} disabled={!!graded} status={status} label={`Đáp án câu ${i + 1}`} />
          </div>
        ) : (
          <div className="ws-answer-line">
            <span className="ws-answer-label">Trả lời:</span>
            <input
              className={`ws-input ${status}`}
              inputMode="numeric"
              value={value || ''}
              placeholder="..."
              aria-label={`Đáp án câu ${i + 1}`}
              disabled={!!graded}
              onChange={(e) => onChange(e.target.value)}
            />
          </div>
        )}

        {graded && !ok && (
          <div className="ws-feedback">
            <div>
              {given === '' ? 'Em chưa trả lời. ' : ''}Đáp án đúng: <b><MathText text={answerText(q)} /></b>
            </div>
            {q.explain && <div className="ws-explain">💡 <MathText text={q.explain} /></div>}
          </div>
        )}
      </div>
    </div>
  )
}

export default function Worksheet({ topics, count, color, playerName, onResult }) {
  const [questions, setQuestions] = useState(() => makeQuiz(topics, count))
  const [answers, setAnswers] = useState({})
  const [graded, setGraded] = useState(null) // mảng {ok} sau khi nộp
  const [isRetry, setIsRetry] = useState(false)
  const [round, setRound] = useState(0)
  const topRef = useRef(null)

  const answeredCount = questions.filter((q, i) => givenOf(q, answers[i]) !== '').length
  const correct = graded ? graded.filter((g) => g.ok).length : 0
  const pct = graded ? Math.round((correct / questions.length) * 100) : 0
  const stars = starsFor(pct)

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const reset = (qs, retry) => {
    setQuestions(qs)
    setAnswers({})
    setGraded(null)
    setIsRetry(retry)
    setRound((r) => r + 1)
    scrollTop()
  }

  const submit = () => {
    const missing = questions.length - answeredCount
    if (missing > 0 && !window.confirm(`Em còn ${missing} câu chưa làm. Em vẫn muốn nộp bài chứ?`)) return
    const g = questions.map((q, i) => ({ ok: checkAnswer(q, givenOf(q, answers[i])) }))
    setGraded(g)
    const c = g.filter((x) => x.ok).length
    onResult?.(c, questions.length, isRetry)
    if (c / questions.length >= 0.5) sounds.finish()
    else sounds.wrong()
    scrollTop()
  }

  const wrongQs = graded ? questions.filter((_, i) => !graded[i].ok) : []

  const msg =
    pct === 100 ? `Hoàn hảo! ${playerName} thật xuất sắc! 🏆`
      : pct >= 80 ? `Rất giỏi ${playerName} ơi! 🌟`
        : pct >= 50 ? 'Khá lắm! Xem lại câu sai rồi luyện thêm nhé! 💪'
          : 'Đừng nản nhé! Đọc lại lý thuyết rồi thử lại nào! 📚'

  return (
    <div className="worksheet" style={{ '--c': color }} ref={topRef}>
      {graded && pct >= 70 && <Confetti key={`fx-${round}`} count={90} />}

      {graded ? (
        <div className="ws-summary pop-in">
          <div className="ws-sum-mascot">{MASCOT}</div>
          <div className="ws-sum-main">
            <div className="big-stars small">
              {[0, 1, 2].map((k) => (
                <span key={k} className={k < stars ? 'on' : ''} style={{ animationDelay: `${0.15 + k * 0.2}s` }}>★</span>
              ))}
            </div>
            <div className="ws-sum-score">
              Đúng <b>{correct}</b>/{questions.length} câu
            </div>
            <div className="ws-sum-msg">{msg}</div>
          </div>
          <div className="ws-sum-actions">
            {wrongQs.length > 0 && (
              <button className="btn primary" onClick={() => reset(wrongQs, true)}>🔁 Làm lại {wrongQs.length} câu sai</button>
            )}
            <button className={`btn ${wrongQs.length === 0 ? 'primary' : ''}`} onClick={() => reset(makeQuiz(topics, count), false)}>🎲 Phiếu mới</button>
          </div>
        </div>
      ) : (
        <div className="ws-head">
          <div>
            <div className="ws-title">✏️ Phiếu bài tập {isRetry ? '· Làm lại câu sai' : ''}</div>
            <div className="ws-sub">Làm tất cả các câu rồi bấm <b>Nộp bài</b> ở cuối trang để chấm điểm.</div>
          </div>
        </div>
      )}

      <div className="ws-list" key={round}>
        {questions.map((q, i) => (
          <QuestionItem
            key={i}
            q={q}
            i={i}
            value={answers[i]}
            graded={graded?.[i]}
            onChange={(v) => setAnswers((a) => ({ ...a, [i]: v }))}
          />
        ))}
      </div>

      {!graded && (
        <div className="ws-submit-bar">
          <div className="ws-progress">
            <div className="ws-progress-text">Đã làm <b>{answeredCount}</b>/{questions.length} câu</div>
            <div className="progress"><div className="progress-bar" style={{ width: `${(answeredCount / questions.length) * 100}%` }} /></div>
          </div>
          <button className="btn primary big" onClick={submit}>Nộp bài 📤</button>
        </div>
      )}

      {graded && (
        <div className="ws-bottom-actions">
          {wrongQs.length > 0 && (
            <button className="btn primary big" onClick={() => reset(wrongQs, true)}>🔁 Làm lại {wrongQs.length} câu sai</button>
          )}
          <button className="btn big" onClick={() => reset(makeQuiz(topics, count), false)}>🎲 Phiếu mới</button>
        </div>
      )}
    </div>
  )
}
