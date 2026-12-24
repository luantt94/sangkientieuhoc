import { useEffect, useMemo, useRef, useState } from 'react'
import FractionInput from './FractionInput.jsx'
import { SCRIPTS, defaultParams, parseParams } from '../video/scripts.js'
import { buildTimeline, sceneAt, narrationTexts, setStage3D } from '../video/timeline.js'
import { VOICES, synthesize, isVoiceStored } from '../video/tts.js'
import { VideoPlayer, pickMime } from '../video/player.js'
import { W, H, FONT } from '../video/canvasKit.js'
import { makeQuiz } from '../lib/topics.js'

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const VOICE_OPTS = [...VOICES.map((v) => v.label), 'Tắt']
const VOICE_RATE = { 'Chậm': 0.85, 'Vừa': 0.95, 'Nhanh': 1.08 }
const SCENE_LABEL = { model3d: 'Mô hình 3D', intro: 'Mở đầu', bullets: 'Ghi nhớ', figure: 'Hình minh hoạ', steps: 'Ví dụ', question: 'Câu hỏi', outro: 'Kết thúc' }

function makeTimeline(topic, profile, info, raw, questions, clips = null) {
  const parsed = parseParams(topic.id, raw)
  if (parsed.error) return { error: parsed.error }
  return {
    tl: buildTimeline({
      topic,
      chapter: topic.chapter,
      name: info.name.trim() || 'em',
      avatar: profile?.avatar || '🐱',
      style: info.style,
      speed: info.speed,
      thinkSec: info.thinkSec,
      music: info.music,
      values: parsed.values,
      questions: questions.slice(0, info.count),
      clips,
    }),
  }
}

function Segmented({ value, options, onChange, disabled }) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={o} type="button" disabled={disabled} className={value === o ? 'on' : ''} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  )
}

export default function VideoStudio({ topic, profile, active }) {
  const script = SCRIPTS[topic.id]
  const canvasRef = useRef(null)
  const playerRef = useRef(null)
  const abortRef = useRef(null)

  const [info, setInfo] = useState({
    name: profile?.name || 'em',
    style: '3D',
    speed: 'Vừa',
    count: 2,
    thinkSec: 8,
    music: true,
    voice: VOICE_OPTS[0],
  })
  const [raw, setRaw] = useState(() => defaultParams(topic.id))
  const [questions, setQuestions] = useState(() => makeQuiz([topic], 3))
  const [tl, setTl] = useState(() => makeTimeline(topic, profile, info, raw, questions).tl ?? null)
  const initialTl = useRef(tl)
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState('')
  const [time, setTime] = useState({ t: 0, d: 0 })
  const [playing, setPlaying] = useState(false)
  const [rec, setRec] = useState(null) // { progress } khi đang ghi
  const [file, setFile] = useState(null) // { url, ext, size }
  const [prep, setPrep] = useState(null) // { stage, done, total } khi đang tạo giọng đọc
  const [voiceReady, setVoiceReady] = useState(null) // mô hình giọng đã có sẵn trong máy chưa
  const support = useMemo(() => pickMime(), [])

  const setI = (k, v) => {
    setInfo((x) => ({ ...x, [k]: v }))
    setDirty(true)
  }
  const setP = (k, v) => {
    setRaw((x) => ({ ...x, [k]: v }))
    setDirty(true)
  }

  const voiceId = VOICES.find((v) => v.label === info.voice)?.id || null

  useEffect(() => {
    let live = true
    if (voiceId) isVoiceStored(voiceId).then((ok) => live && setVoiceReady(ok))
    return () => { live = false }
  }, [voiceId, prep])

  const build = async (overrideQs) => {
    const qs = overrideQs || questions
    const res = makeTimeline(topic, profile, info, raw, qs)
    if (res.error) {
      setError(res.error)
      return false
    }
    setError('')
    let tlNew = res.tl
    if (voiceId) {
      abortRef.current = new AbortController()
      setPrep({ stage: 'start', done: 0, total: 0 })
      try {
        const signal = abortRef.current.signal
        const aborted = new Promise((_, reject) =>
          signal.addEventListener('abort', () => reject(new DOMException('Đã huỷ', 'AbortError'))),
        )
        const clips = await Promise.race([
          synthesize(narrationTexts(res.tl), {
            voiceId,
            rate: VOICE_RATE[info.speed] ?? 1,
            audioCtx: playerRef.current.ensureAudio().ctx,
            onProgress: (p) => !signal.aborted && setPrep(p),
            signal,
          }),
          aborted,
        ])
        tlNew = makeTimeline(topic, profile, info, raw, qs, clips).tl
      } catch (e) {
        if (e.name === 'AbortError') {
          setPrep(null)
          return false
        }
        setError(`Chưa tạo được giọng đọc (${e.message}). Video tạm thời chưa có giọng – hãy kiểm tra mạng rồi bấm tạo lại.`)
      } finally {
        setPrep(null)
      }
    }
    setTl(tlNew)
    setDirty(false)
    if (file) {
      URL.revokeObjectURL(file.url)
      setFile(null)
    }
    playerRef.current?.load(tlNew)
    return true
  }

  // Khởi tạo trình phát và tạo video mặc định
  useEffect(() => {
    const player = new VideoPlayer(canvasRef.current, {
      onTime: (t, d) => setTime({ t, d }),
      onState: (s) => setPlaying(s === 'playing'),
    })
    playerRef.current = player
    if (initialTl.current) player.load(initialTl.current)
    document.fonts?.load(`800 40px ${FONT}`).finally(() => player.draw())
    // nạp three.js để vẽ mô hình 3D thật (không có WebGL thì vẫn dùng hình 2D)
    import('../video/three3d.js')
      .then((m) => {
        setStage3D(m.getStage())
        player.draw()
      })
      .catch((e) => console.warn('Không bật được 3D:', e))
    return () => player.destroy()
  }, [])

  useEffect(() => {
    if (!active) playerRef.current?.pause()
  }, [active])

  useEffect(() => () => file && URL.revokeObjectURL(file.url), [file])

  const togglePlay = () => (playing ? playerRef.current.pause() : playerRef.current.play())

  const download = async () => {
    if (!tl) return
    // nếu thông tin đã đổi thì tạo lại video trước; thông tin sai thì dừng
    if (needsBuild && !(await build())) return
    setFile(null)
    abortRef.current = new AbortController()
    setRec({ progress: 0 })
    try {
      const res = await playerRef.current.record({
        onProgress: (p) => setRec({ progress: p }),
        signal: abortRef.current.signal,
      })
      if (res) {
        const url = URL.createObjectURL(res.blob)
        setFile({ url, ext: res.ext, size: res.blob.size })
        const a = document.createElement('a')
        a.href = url
        a.download = `bai-giang-${topic.id}.${res.ext}`
        a.click()
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setRec(null)
    }
  }

  const scene = tl ? sceneAt(tl, time.t) : null
  const busy = !!rec || !!prep
  const needsBuild = dirty || (!!voiceId && !!tl && !tl.voiced)

  return (
    <div className="studio">
      <div className="studio-form card">
        <h3>🎬 Thông tin cho video</h3>
        <p className="studio-hint">Nhập thông tin rồi bấm <b>Tạo video</b>. Đổi thông tin bất kỳ lúc nào rồi tạo lại.</p>

        <label className="field">
          <span>Tên học sinh</span>
          <input value={info.name} maxLength={20} disabled={busy} onChange={(e) => setI('name', e.target.value)} />
        </label>

        <div className="field">
          <span>Kiểu hình</span>
          <Segmented value={info.style} options={['2D', '3D']} disabled={busy} onChange={(v) => setI('style', v)} />
          <small>{info.style === '3D' ? 'Mô hình 3D thật (Three.js): khối xoay, ánh sáng, bóng đổ – có thêm cảnh Mô hình 3D' : 'Hình phẳng, nét vẽ đơn giản'}</small>
        </div>

        <div className="field-group">
          <div className="field-group-title">✏️ Số liệu cho ví dụ</div>
          {script.params.map((pd) => (
            <div className="field" key={pd.key}>
              <span>{pd.label}</span>
              {pd.type === 'fraction' ? (
                <FractionInput value={raw[pd.key]} disabled={busy} onChange={(v) => setP(pd.key, v)} label={pd.label} />
              ) : pd.type === 'select' ? (
                <select value={raw[pd.key]} disabled={busy} onChange={(e) => setP(pd.key, e.target.value)}>
                  {pd.options.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : (
                <input
                  value={raw[pd.key]}
                  disabled={busy}
                  inputMode={pd.type === 'number' ? 'numeric' : 'text'}
                  onChange={(e) => setP(pd.key, e.target.value)}
                />
              )}
            </div>
          ))}
        </div>

        <div className="field">
          <span>Số câu thực hành</span>
          <Segmented value={String(info.count)} options={['0', '1', '2', '3']} disabled={busy} onChange={(v) => setI('count', Number(v))} />
        </div>
        {info.count > 0 && (
          <div className="field">
            <span>Thời gian suy nghĩ mỗi câu</span>
            <Segmented value={`${info.thinkSec} giây`} options={['5 giây', '8 giây', '15 giây']} disabled={busy} onChange={(v) => setI('thinkSec', parseInt(v))} />
          </div>
        )}
        <div className="field">
          <span>Tốc độ</span>
          <Segmented value={info.speed} options={['Chậm', 'Vừa', 'Nhanh']} disabled={busy} onChange={(v) => setI('speed', v)} />
        </div>
        <div className="field">
          <span>Giọng đọc</span>
          <Segmented value={info.voice} options={VOICE_OPTS} disabled={busy} onChange={(v) => setI('voice', v)} />
          {voiceId && voiceReady === false && <small>Lần đầu cần tải giọng đọc (~60 MB, cần mạng). Các lần sau dùng ngay.</small>}
          {voiceId && voiceReady && <small>Giọng đọc đã có sẵn trong máy.</small>}
        </div>
        <label className="check-field">
          <input type="checkbox" checked={info.music} disabled={busy} onChange={(e) => setI('music', e.target.checked)} />
          Nhạc nền vui nhộn
        </label>

        {error && <div className="studio-error">⚠️ {error}</div>}

        <div className="studio-actions">
          <button className="btn primary big full" disabled={busy} onClick={() => build()}>
            {!needsBuild ? '🔄 Tạo lại video' : dirty ? '✨ Cập nhật video' : '🎬 Tạo video có giọng đọc'}
          </button>
          {info.count > 0 && (
            <button
              className="btn full"
              disabled={busy}
              onClick={() => {
                const qs = makeQuiz([topic], 3)
                setQuestions(qs)
                build(qs)
              }}
            >
              🎲 Đổi câu hỏi thực hành
            </button>
          )}
        </div>
      </div>

      <div className="studio-preview">
        <div className={`screen ${needsBuild && !busy ? 'stale' : ''}`}>
          <canvas ref={canvasRef} width={W} height={H} onClick={() => !busy && togglePlay()} />
          {!playing && !busy && tl && (
            <button className="big-play" onClick={togglePlay} aria-label="Phát">▶</button>
          )}
          {needsBuild && !busy && (
            <div className="stale-note">
              {dirty ? <>Thông tin đã thay đổi – bấm <b>Cập nhật video</b></> : <>Bản xem trước chưa có giọng – bấm <b>Tạo video có giọng đọc</b></>}
            </div>
          )}
          {prep && (
            <div className="prep-overlay">
              <div className="prep-box">
                <div className="dl-title">
                  {prep.stage === 'download'
                    ? `⬇️ Đang tải giọng đọc… ${prep.total ? Math.round((prep.done / prep.total) * 100) : 0}%`
                    : prep.stage === 'speak'
                      ? `🗣️ Đang tạo giọng đọc… ${prep.done}/${prep.total} câu`
                      : '⏳ Đang chuẩn bị giọng đọc…'}
                </div>
                <div className="progress">
                  <div className="progress-bar" style={{ width: `${prep.total ? (prep.done / prep.total) * 100 : 5}%` }} />
                </div>
                <button className="btn" onClick={() => abortRef.current?.abort()}>✕ Huỷ</button>
              </div>
            </div>
          )}
        </div>

        <div className="player-bar">
          <button className="icon-btn" disabled={busy || !tl} onClick={togglePlay}>{playing ? '⏸' : '▶'}</button>
          <input
            type="range"
            min={0}
            max={time.d || 1}
            step={0.1}
            value={time.t}
            disabled={busy || !tl}
            onChange={(e) => playerRef.current.seek(Number(e.target.value))}
            aria-label="Tua video"
          />
          <span className="time">{fmtTime(time.t)} / {fmtTime(time.d)}</span>
        </div>

        {tl && (
          <div className="scene-chips">
            {tl.scenes.filter((s) => s.type !== 'section').map((s, i) => (
              <button
                key={i}
                disabled={busy}
                className={scene === s ? 'on' : ''}
                onClick={() => playerRef.current.seek(s.start + 0.01)}
              >
                {s.type === 'question' ? `Câu ${s.idx + 1}` : SCENE_LABEL[s.type]}
              </button>
            ))}
          </div>
        )}

        <div className="download-box card">
          {rec ? (
            <>
              <div className="dl-title">⏺ Đang ghi video… {Math.round(rec.progress * 100)}%</div>
              <div className="progress"><div className="progress-bar" style={{ width: `${rec.progress * 100}%` }} /></div>
              <p className="studio-hint">Video được ghi theo thời gian thực ({fmtTime(time.d)}). Vui lòng <b>giữ nguyên tab này</b> cho đến khi xong.</p>
              <button className="btn" onClick={() => abortRef.current?.abort()}>✕ Huỷ</button>
            </>
          ) : (
            <>
              <button className="btn primary big full" disabled={!tl || !support} onClick={download}>
                ⬇️ Tải video về máy {support ? `(.${support.ext})` : ''}
              </button>
              {!support && <p className="studio-error">Trình duyệt này không hỗ trợ ghi video. Hãy dùng Chrome hoặc Edge bản mới.</p>}
              {file && (
                <p className="studio-hint">
                  ✅ Đã tạo xong ({(file.size / 1024 / 1024).toFixed(1)} MB).{' '}
                  <a href={file.url} download={`bai-giang-${topic.id}.${file.ext}`}>Bấm vào đây nếu máy chưa tự tải về</a>.
                </p>
              )}
              <p className="studio-note">
                {tl?.voiced ? 'Video có giọng đọc, phụ đề, nhạc nền và hiệu ứng âm thanh.' : 'Video có phụ đề, nhạc nền và hiệu ứng âm thanh.'}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
