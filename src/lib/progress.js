// Lưu dữ liệu vào trình duyệt (localStorage): điểm, hồ sơ, cài đặt
const KEY = 'luyen-toan-4:progress'
const PROFILE_KEY = 'luyen-toan-4:profile'
const SETTINGS_KEY = 'luyen-toan-4:settings'
const STATS_KEY = 'luyen-toan-4:stats'

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value))

export const loadProgress = () => read(KEY, {})

export function saveResult(topicId, correct, total) {
  const all = loadProgress()
  const prev = all[topicId] || { best: 0, attempts: 0 }
  const pct = Math.round((correct / total) * 100)
  all[topicId] = { best: Math.max(prev.best, pct), attempts: prev.attempts + 1, last: pct }
  write(KEY, all)

  const stats = loadStats()
  write(STATS_KEY, { ...stats, correct: stats.correct + correct, answered: stats.answered + total })
  return all
}

// Số sao theo phần trăm đúng
export const starsFor = (pct) => (pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0)

export const loadStats = () => ({ correct: 0, answered: 0, ...read(STATS_KEY, {}) })

export const loadProfile = () => read(PROFILE_KEY, null)
export const saveProfile = (p) => write(PROFILE_KEY, p)

export const loadSettings = () => ({ count: 10, sound: true, ...read(SETTINGS_KEY, {}) })
export const saveSettings = (s) => write(SETTINGS_KEY, s)
