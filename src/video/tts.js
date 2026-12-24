// Giọng đọc tiếng Việt chạy ngay trong trình duyệt (Piper TTS + onnxruntime-web).
// Mô hình giọng (~60 MB) tải về lần đầu rồi lưu trong bộ nhớ trình duyệt (OPFS) để lần sau dùng ngay.
import { docSo } from '../lib/docSo.js'

const HF = 'https://huggingface.co/diffusionstudio/piper-voices/resolve/main'
const PHONEMIZE = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize'
const ORT_WASM = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/'

export const VOICES = [
  { id: 'vi_VN-vais1000-medium', label: 'Giọng 1', path: 'vi/vi_VN/vais1000/medium/vi_VN-vais1000-medium.onnx' },
  { id: 'vi_VN-25hours_single-low', label: 'Giọng 2', path: 'vi/vi_VN/25hours_single/low/vi_VN-25hours_single-low.onnx' },
]

// ---------- Chuyển chữ viết toán học thành câu đọc được ----------
const UNITS = [
  ['km²', 'ki lô mét vuông'], ['m²', 'mét vuông'], ['dm²', 'đề xi mét vuông'], ['cm²', 'xăng ti mét vuông'], ['mm²', 'mi li mét vuông'],
  ['km', 'ki lô mét'], ['dm', 'đề xi mét'], ['cm', 'xăng ti mét'], ['mm', 'mi li mét'], ['kg', 'ki lô gam'], ['m', 'mét'], ['g', 'gam'],
]
const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100 }
const roman = (s) => [...s].reduce((acc, ch, i, a) => acc + (ROMAN[ch] < (ROMAN[a[i + 1]] || 0) ? -ROMAN[ch] : ROMAN[ch]), 0)
const LETTER = { A: 'a', B: 'bê', C: 'xê', D: 'đê', E: 'e', G: 'giê', H: 'hát', I: 'i', K: 'ca', M: 'em mờ', N: 'en nờ', O: 'o', P: 'pê', Q: 'qui', S: 'ét xì', T: 'tê', X: 'ích xì', Y: 'i dài' }

export function speakable(input) {
  let s = String(input)
  s = s.replace(/\[\[(.+?)\/(.+?)\]\]/g, ' $1 phần $2 ')
  s = s.replace(/thế kỉ (thứ )?([IVXLC]+)\b/g, (_, t, r) => `thế kỉ ${t || ''}${roman(r)}`)
  s = s.replace(/\b[A-Z]{2,4}\b/g, (w) => [...w].map((c) => LETTER[c] || c).join(' '))
  for (const [u, w] of UNITS) {
    s = s.replace(new RegExp(`(?<=[\\d?\\s(])${u}(?![\\p{L}\\d²])`, 'gu'), ` ${w}`)
  }
  s = s.replace(/(\p{L})-(?=\p{L})/gu, '$1 ')
  s = s.replace(/(\d)\s*°/g, '$1 độ').replace(/°/g, ' độ')
  s = s.replace(/\d{1,3}(?:[ \u00a0]\d{3})+(?!\d)|\d+/g, (n) => ` ${docSo(Number(n.replace(/\D/g, '')))} `)
  s = s
    .replace(/=\s*\?/g, ' bằng bao nhiêu')
    .replace(/×/g, ' nhân ')
    .replace(/\s:\s/g, ' chia ')
    .replace(/\+/g, ' cộng ')
    .replace(/\s[−-]\s/g, ' trừ ')
    .replace(/−/g, ' trừ ')
    .replace(/≥/g, ' lớn hơn hoặc bằng ')
    .replace(/≤/g, ' bé hơn hoặc bằng ')
    .replace(/>/g, ' lớn hơn ')
    .replace(/</g, ' bé hơn ')
    .replace(/=/g, ' bằng ')
    .replace(/☐/g, ' ô trống ')
    .replace(/✓/g, ', đúng ')
    .replace(/→/g, ', ')
    .replace(/[–|;]/g, ', ')
    .replace(/\s*[()]\s*/g, ', ')
    .replace(/["“”[\]]/g, ' ')
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, ' ')
  return s.replace(/\s+([,.:!?])/g, '$1').replace(/([,.:])(?=[,.:])/g, '').replace(/\s+/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '')
}

// ---------- Tải và lưu mô hình ----------
async function opfsDir() {
  try {
    return await (await navigator.storage.getDirectory()).getDirectoryHandle('piper', { create: true })
  } catch {
    return null
  }
}

async function cachedFetch(url, onProgress) {
  const name = url.split('/').at(-1)
  const dir = await opfsDir()
  if (dir) {
    try {
      const f = await (await dir.getFileHandle(name)).getFile()
      if (f.size > 0) return f
    } catch { /* chưa có */ }
  }
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Không tải được ${name} (${res.status})`)
  const total = +(res.headers.get('Content-Length') || 0)
  const reader = res.body.getReader()
  const parts = []
  let loaded = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    parts.push(value)
    loaded += value.length
    onProgress?.(loaded, total)
  }
  const blob = new Blob(parts)
  if (dir) {
    try {
      const w = await (await dir.getFileHandle(name, { create: true })).createWritable()
      await w.write(blob)
      await w.close()
    } catch { /* bộ nhớ đầy: vẫn dùng được, chỉ là lần sau tải lại */ }
  }
  return blob
}

export async function isVoiceStored(voiceId) {
  const v = VOICES.find((x) => x.id === voiceId)
  const dir = await opfsDir()
  if (!v || !dir) return false
  try {
    const f = await (await dir.getFileHandle(v.path.split('/').at(-1))).getFile()
    return f.size > 0
  } catch {
    return false
  }
}

let ortP = null
function loadOrt() {
  ortP ??= import('onnxruntime-web').then((ort) => {
    ort.env.wasm.wasmPaths = ORT_WASM
    ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1
    ort.env.wasm.proxy = true // chạy trong worker để giao diện không bị đứng
    return ort
  })
  return ortP
}

let phonP = null
function loadPhonemizeScript() {
  phonP ??= new Promise((resolve, reject) => {
    if (window.createPiperPhonemize) return resolve(window.createPiperPhonemize)
    const el = document.createElement('script')
    el.src = `${PHONEMIZE}.js`
    el.onload = () => resolve(window.createPiperPhonemize)
    el.onerror = () => {
      phonP = null
      reject(new Error('Không tải được bộ phát âm (cần kết nối mạng).'))
    }
    document.head.appendChild(el)
  })
  return phonP
}

// Đổi một danh sách câu thành dãy mã âm vị theo bảng của từng mô hình (một lần chạy cho nhiều câu)
async function phonemize(texts, cfg) {
  const create = await loadPhonemizeScript()
  const out = []
  let err = ''
  const mod = await create({
    print: (line) => {
      try { out.push(toIds(JSON.parse(line).phonemes, cfg.phoneme_id_map)) } catch { /* bỏ qua */ }
    },
    printErr: (e) => { err += e },
    locateFile: (f) => (f.endsWith('.wasm') ? `${PHONEMIZE}.wasm` : f.endsWith('.data') ? `${PHONEMIZE}.data` : f),
  })
  const input = JSON.stringify(texts.map((t) => ({ text: t })))
  mod.callMain(['-l', cfg.espeak.voice, '--input', input, '--espeak_data', '/espeak-ng-data'])
  if (out.length !== texts.length) throw new Error(`Bộ phát âm lỗi${err ? ': ' + err : ''}`)
  return out
}

function toIds(phonemes, map) {
  const pad = map._ || [0]
  const ids = [...(map['^'] || [1]), ...pad]
  for (const ph of phonemes) {
    if (!map[ph]) continue
    ids.push(...map[ph], ...pad)
  }
  ids.push(...(map.$ || [2]))
  return ids
}

const sessions = new Map()
async function getVoice(voiceId, onProgress) {
  if (sessions.has(voiceId)) return sessions.get(voiceId)
  const v = VOICES.find((x) => x.id === voiceId) || VOICES[0]
  const p = (async () => {
    const ort = await loadOrt()
    const cfg = JSON.parse(await (await cachedFetch(`${HF}/${v.path}.json`)).text())
    const model = await cachedFetch(`${HF}/${v.path}`, onProgress)
    const session = await ort.InferenceSession.create(new Uint8Array(await model.arrayBuffer()))
    return { ort, cfg, session }
  })()
  sessions.set(voiceId, p)
  p.catch(() => sessions.delete(voiceId))
  return p
}

const clipCache = new Map()

// Tổng hợp giọng đọc cho nhiều câu. Trả về Map: câu gốc -> AudioBuffer
// onProgress({ stage: 'download'|'speak', done, total })
export async function synthesize(texts, { voiceId, audioCtx, onProgress, signal, rate = 1 }) {
  const uniq = [...new Set(texts.filter(Boolean))]
  const result = new Map()
  const todo = []
  for (const t of uniq) {
    const key = `${voiceId}|${rate}|${t}`
    if (clipCache.has(key)) result.set(t, clipCache.get(key))
    else todo.push(t)
  }
  if (!todo.length) return result
  const { ort, cfg, session } = await getVoice(voiceId, (l, tot) => onProgress?.({ stage: 'download', done: l, total: tot }))
  const spoken = todo.map(speakable)
  const ids = await phonemize(spoken, cfg)
  const sr = cfg.audio.sample_rate
  const { noise_scale, length_scale, noise_w } = cfg.inference
  for (let i = 0; i < todo.length; i++) {
    if (signal?.aborted) throw new DOMException('Đã huỷ', 'AbortError')
    onProgress?.({ stage: 'speak', done: i, total: todo.length })
    const ph = ids[i]
    const feeds = {
      input: new ort.Tensor('int64', BigInt64Array.from(ph.map(BigInt)), [1, ph.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ph.length)]), [1]),
      scales: new ort.Tensor('float32', Float32Array.from([noise_scale, length_scale / rate, noise_w]), [3]),
    }
    if (Object.keys(cfg.speaker_id_map || {}).length) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([0n]), [1])
    const { output } = await session.run(feeds)
    const pcm = trimSilence(output.data, sr)
    const buf = audioCtx.createBuffer(1, pcm.length, sr)
    buf.copyToChannel(pcm, 0)
    clipCache.set(`${voiceId}|${rate}|${todo[i]}`, buf)
    result.set(todo[i], buf)
  }
  onProgress?.({ stage: 'speak', done: todo.length, total: todo.length })
  return result
}

// Cắt bớt khoảng lặng ở đầu và cuối câu
function trimSilence(data, sr) {
  const th = 0.01
  let a = 0
  let b = data.length - 1
  while (a < b && Math.abs(data[a]) < th) a++
  while (b > a && Math.abs(data[b]) < th) b--
  a = Math.max(0, a - Math.round(sr * 0.03))
  b = Math.min(data.length - 1, b + Math.round(sr * 0.08))
  return Float32Array.from(data.subarray(a, b + 1))
}
