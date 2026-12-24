import { useState } from 'react'
import {
  loadProgress, saveResult, loadStats, loadProfile, saveProfile, loadSettings, saveSettings,
} from './lib/progress.js'
import { setSoundEnabled } from './lib/sound.js'
import Home from './components/Home.jsx'
import LessonPage from './components/LessonPage.jsx'
import Worksheet from './components/Worksheet.jsx'
import ProfileModal from './components/ProfileModal.jsx'

const initialSettings = loadSettings()
setSoundEnabled(initialSettings.sound)

export default function App() {
  const [progress, setProgress] = useState(loadProgress)
  const [stats, setStats] = useState(loadStats)
  const [profile, setProfile] = useState(loadProfile)
  const [settings, setSettings] = useState(initialSettings)
  const [editingProfile, setEditingProfile] = useState(false)
  // view: { name: 'home' } | { name: 'lesson', topic } | { name: 'practice', session }
  const [view, setView] = useState({ name: 'home' })
  const [viewKey, setViewKey] = useState(0)

  const playerName = profile?.name || 'em'

  const go = (v) => {
    setView(v)
    setViewKey((k) => k + 1)
    window.scrollTo(0, 0)
  }

  const updateSettings = (s) => {
    setSettings(s)
    saveSettings(s)
    setSoundEnabled(s.sound)
  }

  // Lượt "làm lại câu sai" không tính vào điểm cao nhất
  const recordResult = (id, correct, total, retry) => {
    if (!retry) setProgress(saveResult(id, correct, total))
    setStats(loadStats())
  }

  return (
    <div className="app">
      <nav className="topbar">
        <button className="logo" onClick={() => go({ name: 'home' })}>
          <span className="logo-mark">🧮</span> Toán Vui <b>Lớp 4</b>
        </button>
        <div className="topbar-right">
          <button
            className="icon-btn"
            onClick={() => updateSettings({ ...settings, sound: !settings.sound })}
            title={settings.sound ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {settings.sound ? '🔊' : '🔇'}
          </button>
          <button className="icon-btn avatar-btn" onClick={() => setEditingProfile(true)} title="Hồ sơ">
            {profile?.avatar || '🙂'}
          </button>
        </div>
      </nav>

      <main key={viewKey}>
        {view.name === 'home' && (
          <Home
            profile={profile}
            progress={progress}
            stats={stats}
            settings={settings}
            onSettings={updateSettings}
            onOpenTopic={(topic) => go({ name: 'lesson', topic })}
            onPractice={(session) => go({ name: 'practice', session })}
            onEditProfile={() => setEditingProfile(true)}
          />
        )}
        {view.name === 'lesson' && (
          <LessonPage
            topic={view.topic}
            progress={progress}
            settings={settings}
            playerName={playerName}
            profile={profile}
            onResult={recordResult}
            onBack={() => go({ name: 'home' })}
            onOpenTopic={(topic) => go({ name: 'lesson', topic })}
          />
        )}
        {view.name === 'practice' && (
          <div className="lesson" style={{ '--c': view.session.color }}>
            <button className="back-link" onClick={() => go({ name: 'home' })}>← Trang chủ</button>
            <header className="lesson-head">
              <div className="lesson-icon">{view.session.icon}</div>
              <div className="lesson-head-text">
                <div className="lesson-chapter">Luyện tập tổng hợp</div>
                <h1>{view.session.title}</h1>
              </div>
            </header>
            <Worksheet
              topics={view.session.topics}
              count={settings.count}
              color={view.session.color}
              playerName={playerName}
              onResult={(c, total, retry) => recordResult(view.session.id, c, total, retry)}
            />
          </div>
        )}
      </main>

      {(!profile || editingProfile) && (
        <ProfileModal
          profile={profile}
          onSave={(p) => {
            setProfile(p)
            saveProfile(p)
            setEditingProfile(false)
          }}
          onClose={() => profile && setEditingProfile(false)}
        />
      )}
    </div>
  )
}
