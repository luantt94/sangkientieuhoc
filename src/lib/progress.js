// Lưu kết quả luyện tập vào trình duyệt (localStorage)
const KEY = 'luyen-toan-4:progress'

export function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}

export function saveResult(topicId, correct, total) {
  const all = loadProgress()
  const prev = all[topicId] || { best: 0, attempts: 0 }
  const pct = Math.round((correct / total) * 100)
  all[topicId] = { best: Math.max(prev.best, pct), attempts: prev.attempts + 1, last: pct }
  localStorage.setItem(KEY, JSON.stringify(all))
  return all
}
