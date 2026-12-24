import { useState } from 'react'
import { CHAPTERS, ALL_TOPICS } from '../lib/topics.js'
import { starsFor } from '../lib/progress.js'
import { TOPIC_ICONS } from '../lib/ui.js'

function Stars({ n, size = '' }) {
  return (
    <span className={`stars ${size}`} aria-label={`${n} sao`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < n ? 'on' : ''}>★</span>
      ))}
    </span>
  )
}

const COUNTS = [5, 10, 15, 20]

export default function Home({ profile, progress, stats, settings, onSettings, onOpenTopic, onPractice, onEditProfile }) {
  const [filter, setFilter] = useState('all')

  const totalStars = ALL_TOPICS.reduce((s, t) => s + starsFor(progress[t.id]?.best ?? 0), 0)
  const practiced = ALL_TOPICS.filter((t) => progress[t.id]).length

  // Gợi ý: chủ đề chưa luyện (theo thứ tự chương trình), nếu hết thì chủ đề điểm thấp nhất
  const suggestion =
    ALL_TOPICS.find((t) => !progress[t.id]) ||
    [...ALL_TOPICS].sort((a, b) => progress[a.id].best - progress[b.id].best)[0]
  const suggestionDone = !!progress[suggestion.id]

  const chapters = filter === 'all' ? CHAPTERS : CHAPTERS.filter((c) => c.id === filter)

  return (
    <div className="home">
      <header className="hero">
        <div className="hero-text">
          <div className="hello">
            Chào <button className="name-btn" onClick={onEditProfile}>{profile?.name || 'em'} ✏️</button> 👋
          </div>
          <h1>Hôm nay mình luyện Toán gì nào?</h1>
          <div className="stat-row">
            <div className="stat"><b>⭐ {totalStars}</b><span>sao</span></div>
            <div className="stat"><b>✅ {stats.correct}</b><span>câu đúng</span></div>
            <div className="stat"><b>📚 {practiced}/{ALL_TOPICS.length}</b><span>chủ đề đã luyện</span></div>
          </div>
        </div>
        <div className="hero-avatar" onClick={onEditProfile} title="Đổi bạn đồng hành">
          {profile?.avatar || '🐱'}
        </div>
      </header>

      <div className="quick-row">
        <button
          className="quick-card suggest"
          style={{ '--c': suggestion.chapter.color }}
          onClick={() => onOpenTopic(suggestion)}
        >
          <div className="quick-icon">{TOPIC_ICONS[suggestion.id]}</div>
          <div>
            <div className="quick-label">{suggestionDone ? 'Luyện thêm cho giỏi' : 'Gợi ý cho em'}</div>
            <div className="quick-title">{suggestion.title}</div>
          </div>
          <span className="quick-go">▶</span>
        </button>
        <button
          className="quick-card mix"
          onClick={() => onPractice({ id: 'tong-hop', title: 'Ôn tập tổng hợp', icon: '🎯', color: '#ff8a3d', topics: ALL_TOPICS })}
        >
          <div className="quick-icon">🎯</div>
          <div>
            <div className="quick-label">Thử thách</div>
            <div className="quick-title">Ôn tập tổng hợp</div>
          </div>
          <span className="quick-go">▶</span>
        </button>
      </div>

      <div className="toolbar">
        <div className="pills" role="tablist">
          <button className={`pill ${filter === 'all' ? 'on' : ''}`} onClick={() => setFilter('all')}>Tất cả</button>
          {CHAPTERS.map((c) => (
            <button
              key={c.id}
              className={`pill ${filter === c.id ? 'on' : ''}`}
              style={{ '--c': c.color }}
              onClick={() => setFilter(c.id)}
            >
              {c.icon} {c.title}
            </button>
          ))}
        </div>
        <div className="count-pick">
          <span>Số câu:</span>
          {COUNTS.map((n) => (
            <button key={n} className={settings.count === n ? 'on' : ''} onClick={() => onSettings({ ...settings, count: n })}>
              {n}
            </button>
          ))}
        </div>
      </div>

      {chapters.map((ch) => {
        const chStars = ch.topics.reduce((s, t) => s + starsFor(progress[t.id]?.best ?? 0), 0)
        return (
          <section key={ch.id} className="chapter" style={{ '--c': ch.color }}>
            <div className="chapter-head">
              <span className="chapter-icon">{ch.icon}</span>
              <div>
                <h2>{ch.title}</h2>
                <div className="chapter-sub">⭐ {chStars}/{ch.topics.length * 3} sao</div>
              </div>
              <button className="btn chapter-btn" onClick={() => onPractice({ id: ch.id, title: `Ôn chương: ${ch.title}`, icon: ch.icon, color: ch.color, topics: ch.topics })}>
                Ôn cả chương ▶
              </button>
            </div>
            <div className="topic-grid">
              {ch.topics.map((t) => {
                const p = progress[t.id]
                return (
                  <button key={t.id} className="topic" onClick={() => onOpenTopic({ ...t, chapter: ch })}>
                    <div className="topic-icon">{TOPIC_ICONS[t.id] || ch.icon}</div>
                    <div className="topic-body">
                      <div className="topic-title">{t.title}</div>
                      <div className="topic-weeks">{t.weeks}</div>
                      <div className="topic-foot">
                        <Stars n={starsFor(p?.best ?? 0)} />
                        {p ? <span className="topic-best">{p.best}%</span> : <span className="topic-new">Mới</span>}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}
      <footer className="footer">Nội dung bám theo giáo án Toán 4 · 35 tuần · Điểm được lưu trên máy này</footer>
    </div>
  )
}

