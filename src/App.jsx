import { useState } from 'react'
import { CHAPTERS, ALL_TOPICS, makeQuiz } from './lib/topics.js'
import { loadProgress, saveResult } from './lib/progress.js'
import Quiz from './components/Quiz.jsx'
import MathText from './components/MathText.jsx'

const QUESTIONS_PER_QUIZ = 10

function Home({ progress, onStart }) {
  return (
    <div className="home">
      <header className="hero">
        <h1>🧮 Luyện Toán lớp 4</h1>
        <p>Chọn một chủ đề để luyện tập. Mỗi lượt có {QUESTIONS_PER_QUIZ} câu hỏi, đề thay đổi mỗi lần làm.</p>
        <div className="hero-actions">
          <button className="btn primary big" onClick={() => onStart({ id: 'tong-hop', title: 'Ôn tập tổng hợp', topics: ALL_TOPICS })}>
            🎯 Ôn tập tổng hợp
          </button>
        </div>
      </header>

      {CHAPTERS.map((ch) => (
        <section key={ch.id} className="chapter">
          <div className="chapter-head" style={{ '--c': ch.color }}>
            <span className="chapter-icon">{ch.icon}</span>
            <h2>{ch.title}</h2>
            <button className="btn small" style={{ background: ch.color }} onClick={() => onStart({ id: ch.id, title: ch.title, topics: ch.topics })}>
              Ôn cả chương
            </button>
          </div>
          <div className="topic-grid">
            {ch.topics.map((t) => {
              const p = progress[t.id]
              return (
                <button key={t.id} className="topic" style={{ '--c': ch.color }} onClick={() => onStart({ id: t.id, title: t.title, topics: [t] })}>
                  <div className="topic-title">{t.title}</div>
                  <div className="topic-weeks">{t.weeks}</div>
                  {p && (
                    <div className="topic-best">
                      <div className="mini-bar">
                        <div style={{ width: `${p.best}%` }} />
                      </div>
                      <span>Cao nhất {p.best}%</span>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </section>
      ))}
      <footer className="footer">Nội dung bám theo giáo án Toán 4 · 35 tuần</footer>
    </div>
  )
}

function Result({ session, log, onRetry, onHome }) {
  const correct = log.filter((x) => x.ok).length
  const pct = Math.round((correct / log.length) * 100)
  const msg = pct === 100 ? 'Xuất sắc! 🏆' : pct >= 80 ? 'Rất tốt! 🌟' : pct >= 50 ? 'Khá lắm, cố gắng thêm nhé! 💪' : 'Luyện tập thêm nhé! 📚'
  return (
    <div className="result">
      <div className="card result-card">
        <h2>{session.title}</h2>
        <div className="big-score">
          {correct}/{log.length}
        </div>
        <div className="result-msg">{msg}</div>
        <div className="result-actions">
          <button className="btn primary" onClick={onRetry}>🔁 Làm lại</button>
          <button className="btn" onClick={onHome}>🏠 Trang chủ</button>
        </div>
      </div>
      <h3>Xem lại bài làm</h3>
      <div className="review">
        {log.map((x, i) => (
          <div key={i} className={`review-item ${x.ok ? 'ok' : 'no'}`}>
            <div className="review-q">
              {x.ok ? '✅' : '❌'} <b>Câu {i + 1}.</b> <MathText text={x.q.text} />
            </div>
            <div className="review-a">
              Em trả lời: <MathText text={x.given} />
              {!x.ok && (
                <>
                  {' '}· Đáp án: <b><MathText text={x.q.answerType === 'fraction' && x.q.answer.includes('/') ? `[[${x.q.answer}]]` : x.q.answer} /></b>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const [progress, setProgress] = useState(loadProgress)
  const [session, setSession] = useState(null) // {id, title, topics}
  const [questions, setQuestions] = useState([])
  const [log, setLog] = useState(null)
  const [quizId, setQuizId] = useState(0)

  const start = (s) => {
    setSession(s)
    setQuestions(makeQuiz(s.topics, QUESTIONS_PER_QUIZ))
    setLog(null)
    setQuizId((n) => n + 1)
    window.scrollTo(0, 0)
  }
  const finish = (l) => {
    setLog(l)
    setProgress(saveResult(session.id, l.filter((x) => x.ok).length, l.length))
  }
  const home = () => {
    setSession(null)
    setLog(null)
  }

  return (
    <div className="app">
      {!session && <Home progress={progress} onStart={start} />}
      {session && !log && <Quiz key={quizId} title={session.title} questions={questions} onFinish={finish} onExit={home} />}
      {session && log && <Result session={session} log={log} onRetry={() => start(session)} onHome={home} />}
    </div>
  )
}
