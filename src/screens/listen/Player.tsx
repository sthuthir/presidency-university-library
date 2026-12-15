import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../components/Toast'
import { ease, Icon, Screen } from '../../components/ui'
import { useStore } from '../../data/store'
import { asset } from '../../lib/asset'
import { activeLine, clock, getAudio, lineStarts, type Audio } from './data'
import { Waveform } from './parts'

const speeds = [1, 1.25, 1.5, 2]
const sleepSteps = [null, 5, 15, 30] as const // minutes
const arrowDown = '44957APG2NSABQR0A60DC6V0PF.svg'

export default function Player() {
  const { id } = useParams()
  const audio = getAudio(id)
  if (!audio) return <Navigate to="/listen" replace />
  return <PlayerScreen key={audio.id} audio={audio} />
}

function PlayerScreen({ audio }: { audio: Audio }) {
  const { extra, setExtra, saved, toggleSave } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const posKey = `listen:${audio.id}`

  const [t, setT] = useState(() => {
    const v = Number(extra[posKey])
    if (!Number.isFinite(v)) return audio.start
    return v >= audio.duration - 0.5 ? 0 : v
  })
  const [playing, setPlaying] = useState(true)
  const [speedIdx, setSpeedIdx] = useState(0)
  const [sleepIdx, setSleepIdx] = useState(0)
  const [sleepLeft, setSleepLeft] = useState<number | null>(null) // seconds of listening before it pauses

  // Keep the latest store setter without re-running effects on every store change.
  const save = useRef(setExtra)
  save.current = setExtra

  useEffect(() => {
    save.current('listen:last', audio.id)
  }, [audio.id])

  // Simulated playback: a timer moves the position along.
  useEffect(() => {
    if (!playing) return
    const step = 0.25
    const iv = window.setInterval(() => {
      setT((v) => Math.min(audio.duration, v + step * speeds[speedIdx]))
      setSleepLeft((s) => (s === null ? null : s - step))
    }, step * 1000)
    return () => window.clearInterval(iv)
  }, [playing, speedIdx, audio.duration])

  useEffect(() => {
    if (playing && t >= audio.duration) setPlaying(false)
  }, [t, playing, audio.duration])

  useEffect(() => {
    if (sleepLeft !== null && sleepLeft <= 0) {
      setPlaying(false)
      setSleepLeft(null)
      setSleepIdx(0)
      toast('Sleep timer ended. Paused.')
    }
  }, [sleepLeft, toast])

  // Save the position every whole second, and when leaving.
  const whole = Math.floor(t)
  useEffect(() => {
    save.current(posKey, whole)
  }, [whole, posKey])
  const latest = useRef(t)
  latest.current = t
  useEffect(() => () => save.current(posKey, Math.floor(latest.current)), [posKey])

  const seekTo = (s: number) => setT(Math.max(0, Math.min(audio.duration, s)))
  const toggle = () => {
    if (!playing && t >= audio.duration) setT(0)
    setPlaying((p) => !p)
  }
  const cycleSpeed = () => setSpeedIdx((i) => (i + 1) % speeds.length)
  const cycleSleep = () => {
    const next = (sleepIdx + 1) % sleepSteps.length
    setSleepIdx(next)
    const m = sleepSteps[next]
    setSleepLeft(m === null ? null : m * 60)
    toast(m === null ? 'Sleep timer off' : `Pausing in ${m} minutes`)
  }

  const current = activeLine(audio, t)
  const starts = lineStarts(audio)
  const speed = speeds[speedIdx]
  const isSaved = audio.bookId ? saved.includes(audio.bookId) : false
  const sleepLabel = sleepLeft === null ? 'Sleep timer' : `Sleep in ${Math.max(1, Math.ceil(sleepLeft / 60))} min`
  const allLabel = audio.unit === 'poem' ? 'All poems' : audio.unit === 'chapter' ? 'All chapters' : 'More to hear'

  // Keep the spoken line in view.
  const listRef = useRef<HTMLDivElement>(null)
  const lineRefs = useRef<(HTMLButtonElement | null)[]>([])
  useEffect(() => {
    const box = listRef.current
    const el = lineRefs.current[current]
    if (!box || !el) return
    const top = Math.max(0, el.offsetTop - box.offsetTop - box.clientHeight * 0.3)
    box.scrollTo({ top, behavior: 'smooth' })
  }, [current])

  return (
    <Screen bg="orange" style={{ height: '100dvh', minHeight: 640, color: '#000' }}>
      {/* Close, title, save */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 48, padding: '0 12px', marginTop: 20 }}>
        <button
          type="button"
          aria-label="Close player"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/listen'))}
          style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <img src={asset(arrowDown)} alt="" width={24} height={24} />
        </button>
        <h1 style={{ fontSize: 18, lineHeight: '24px', fontWeight: 500, textAlign: 'center', flex: 1 }}>{audio.title}</h1>
        {audio.bookId ? (
          <button
            type="button"
            aria-label={isSaved ? 'Remove from saved' : 'Save this book'}
            aria-pressed={isSaved}
            onClick={() => {
              toggleSave(audio.bookId!)
              toast(isSaved ? 'Removed from saved books' : 'Saved to your books')
            }}
            style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <motion.svg key={String(isSaved)} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ duration: 0.3, ease }} width="24" height="24" viewBox="0 0 256 256" aria-hidden>
              <path
                d={
                  isSaved
                    ? 'M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Z'
                    : 'M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,177.57-51.77-32.35a8,8,0,0,0-8.48,0L72,209.57V48H184Z'
                }
                fill="#0D3050"
              />
            </motion.svg>
          </button>
        ) : (
          <span style={{ width: 48 }} />
        )}
      </div>

      {/* Poem number and time left */}
      <div style={{ padding: '8px 24px 0' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: 92, paddingBottom: 14, borderBottom: '1px solid #000' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
            <span style={{ fontSize: 72, lineHeight: '68px', letterSpacing: '-0.05em' }}>{audio.number}</span>
            <span style={{ fontSize: 18, lineHeight: '30px' }}>{audio.unit}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }} aria-live="off">
            <span style={{ fontSize: 72, lineHeight: '68px', letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums' }}>{clock(audio.duration - t)}</span>
            <span style={{ fontSize: 18, lineHeight: '30px' }}>left</span>
          </div>
        </div>
      </div>

      {/* Read along */}
      <div
        ref={listRef}
        aria-label="Read along"
        style={{
          flex: 1,
          minHeight: 160,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          padding: '24px 24px 24px',
          maskImage: 'linear-gradient(to bottom, #000 80%, transparent)',
          WebkitMaskImage: 'linear-gradient(to bottom, #000 80%, transparent)',
        }}
      >
        {audio.lines.map((line, k) => {
          const on = k === current
          return (
            <button
              key={k}
              ref={(el) => {
                lineRefs.current[k] = el
              }}
              type="button"
              onClick={() => seekTo(starts[k] + 0.01)}
              aria-current={on ? 'true' : undefined}
              style={{
                textAlign: 'left',
                fontSize: 24,
                lineHeight: '31px',
                letterSpacing: '-0.005em',
                fontWeight: on ? 500 : 400,
                color: on ? '#000' : 'rgba(0,0,0,0.62)',
                transition: 'color .4s ease',
                flexShrink: 0,
              }}
            >
              {line}
            </button>
          )
        })}
      </div>

      {/* Player */}
      <section aria-label="Player controls" style={{ background: '#fff', borderRadius: '36px 36px 0 0', padding: '24px 0 28px', flexShrink: 0, color: 'var(--color-navy)' }}>
        <Waveform
          progress={t / audio.duration}
          played="#EE7D23"
          rest="rgba(13,48,80,.45)"
          head="#0D3050"
          duration={audio.duration}
          onSeek={(f) => seekTo(f * audio.duration)}
          label={`${audio.title} position`}
        />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 124, padding: '0 48px' }}>
          <SkipButton label="-15" aria="Back 15 seconds" onClick={() => seekTo(t - 15)} />
          <motion.button
            type="button"
            onClick={toggle}
            aria-label={playing ? 'Pause' : 'Play'}
            whileTap={{ scale: 0.94 }}
            whileHover={{ scale: 1.04 }}
            transition={{ duration: 0.2, ease }}
            style={{ width: 84, height: 84, borderRadius: 42, background: 'var(--color-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={playing ? 'pause' : 'play'} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.18 }}>
                <Icon name={playing ? 'nPause' : 'nPlay'} size={32} />
              </motion.span>
            </AnimatePresence>
          </motion.button>
          <SkipButton label="+15" aria="Forward 15 seconds" onClick={() => seekTo(t + 15)} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 48, padding: '0 24px', fontSize: 16, lineHeight: '20px' }}>
          <Link to={audio.bookId ? `/book/${audio.bookId}` : '/listen'} style={{ height: 48, display: 'flex', alignItems: 'center' }}>
            {allLabel}
          </Link>
          <button type="button" onClick={cycleSpeed} aria-label={`Playback speed ${speed}×. Change speed`} style={{ height: 48, minWidth: 110, textAlign: 'center' }}>
            {speed === 1 ? 'Normal speed' : `${speed}× speed`}
          </button>
          <button type="button" onClick={cycleSleep} style={{ height: 48, textAlign: 'right', fontWeight: sleepLeft === null ? 400 : 500 }}>
            {sleepLabel}
          </button>
        </div>
      </section>
    </Screen>
  )
}

function SkipButton({ label, aria, onClick }: { label: string; aria: string; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={aria}
      whileTap={{ scale: 0.92 }}
      transition={{ duration: 0.15 }}
      style={{
        width: 64,
        height: 64,
        borderRadius: 32,
        border: '1px solid var(--color-navy)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 20,
        lineHeight: '24px',
        fontWeight: 500,
        color: 'var(--color-navy)',
      }}
    >
      {label}
    </motion.button>
  )
}
