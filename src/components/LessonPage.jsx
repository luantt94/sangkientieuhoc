import { useState } from 'react'
import Worksheet from './Worksheet.jsx'
import VideoStudio from './VideoStudio.jsx'
import { THEORY } from '../lessons/theory.jsx'
import { ALL_TOPICS } from '../lib/topics.js'
import { starsFor } from '../lib/progress.js'
import { TOPIC_ICONS } from '../lib/ui.js'

export default function LessonPage({ topic, progress, settings, playerName, profile, onResult, onBack, onOpenTopic }) {
  const [tab, setTab] = useState('theory')
  const [videoOpened, setVideoOpened] = useState(false)
  const ch = topic.chapter
  const best = progress[topic.id]?.best
  const Theory = THEORY[topic.id]
  const idx = ALL_TOPICS.findIndex((t) => t.id === topic.id)
  const prev = ALL_TOPICS[idx - 1]
  const next = ALL_TOPICS[idx + 1]

  const goTab = (t) => {
    setTab(t)
    if (t === 'video') setVideoOpened(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="lesson" style={{ '--c': ch.color }}>
      <button className="back-link" onClick={onBack}>← Trang chủ</button>

      <header className="lesson-head">
        <div className="lesson-icon">{TOPIC_ICONS[topic.id] || ch.icon}</div>
        <div className="lesson-head-text">
          <div className="lesson-chapter">{ch.icon} {ch.title} · {topic.weeks}</div>
          <h1>{topic.title}</h1>
        </div>
        <div className="lesson-best">
          <div className="stars">
            {[0, 1, 2].map((i) => <span key={i} className={i < starsFor(best ?? 0) ? 'on' : ''}>★</span>)}
          </div>
          <div className="lesson-best-text">{best !== undefined ? `Cao nhất ${best}%` : 'Chưa luyện'}</div>
        </div>
      </header>

      <div className={`tabs ${tab === 'video' ? 'static' : ''}`} role="tablist">
        <button role="tab" aria-selected={tab === 'theory'} className={`tab ${tab === 'theory' ? 'on' : ''}`} onClick={() => goTab('theory')}>
          📖 Lý thuyết
        </button>
        <button role="tab" aria-selected={tab === 'practice'} className={`tab ${tab === 'practice' ? 'on' : ''}`} onClick={() => goTab('practice')}>
          ✏️ Luyện tập
        </button>
        <button role="tab" aria-selected={tab === 'video'} className={`tab ${tab === 'video' ? 'on' : ''}`} onClick={() => goTab('video')}>
          🎬 Video
        </button>
      </div>

      {/* Giữ cả hai tab trong trang để không mất bài đang làm khi xem lại lý thuyết */}
      <section hidden={tab !== 'theory'} className="theory card">
        {Theory ? <Theory /> : <p>Phần lý thuyết đang được soạn.</p>}
        <button className="btn primary big full cta" onClick={() => goTab('practice')}>
          Đã hiểu bài! Làm bài luyện tập ✏️
        </button>
        <div className="lesson-nav">
          {prev ? <button className="btn" onClick={() => onOpenTopic(prev)}>← {prev.title}</button> : <span />}
          {next ? <button className="btn" onClick={() => onOpenTopic(next)}>{next.title} →</button> : <span />}
        </div>
      </section>

      <section hidden={tab !== 'practice'}>
        <Worksheet
          topics={[topic]}
          count={settings.count}
          color={ch.color}
          playerName={playerName}
          onResult={(c, total, retry) => onResult(topic.id, c, total, retry)}
        />
        <button className="btn full theory-link" onClick={() => goTab('theory')}>📖 Xem lại lý thuyết</button>
      </section>

      {/* Xưởng video chỉ khởi tạo khi mở tab lần đầu */}
      {videoOpened && (
        <section hidden={tab !== 'video'}>
          <VideoStudio topic={topic} profile={profile} active={tab === 'video'} />
        </section>
      )}
    </div>
  )
}
