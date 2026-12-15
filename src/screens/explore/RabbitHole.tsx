import { AnimatePresence, motion } from 'motion/react'
import { Fragment, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useToast } from '../../components/Toast'
import { ease, Icon, Reveal, Screen, TopBar } from '../../components/ui'
import { friendlyDay, useStore } from '../../data/store'
import { getTrail, trails, type Stop } from './data'
import { Keyframes, linkStyle, Sheet } from './parts'

// Each stop sits on the one above it, getting darker as you fall further in.
const palette = [
  { bg: '#FFFFFF', fg: 'var(--color-navy)' },
  { bg: 'var(--color-sky-pale)', fg: 'var(--color-navy)' },
  { bg: 'var(--color-sky)', fg: 'var(--color-navy)' },
  { bg: 'var(--color-blue)', fg: '#FFFFFF' },
  { bg: 'var(--color-navy)', fg: '#FFFFFF' },
]

export default function RabbitHole() {
  const { id } = useParams()
  const trail = getTrail(id)
  const { extra, setExtra } = useStore()
  const toast = useToast()
  const saveKey = `trail:${trail.id}`
  const saved = extra[saveKey] === true
  // The rabbit only turns up sometimes (always with ?rabbit in the URL).
  const [rabbit] = useState(() => new URLSearchParams(location.search).has('rabbit') || Math.random() < 0.6)
  const nextTrail = trails[(trails.findIndex((t) => t.id === trail.id) + 1) % trails.length]

  const toggleSave = () => {
    setExtra(saveKey, !saved)
    toast(saved ? 'Trail removed from your profile' : 'Trail saved to your profile')
  }

  const [l1, l2] = trail.question.split('\n')

  return (
    <Screen bg="orange">
      <Keyframes />
      <TopBar
        dark={false}
        right={
          <button type="button" onClick={toggleSave} aria-pressed={saved} style={{ height: 48, padding: '0 12px', fontSize: 16, lineHeight: '24px', color: '#000' }}>
            {saved ? 'Saved' : 'Save trail'}
          </button>
        }
      />
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease, delay: 0.05 }}
        style={{ padding: '28px 24px 56px', fontSize: 52, lineHeight: '54px', fontWeight: 500, letterSpacing: '-0.025em', color: '#000' }}
      >
        {l1}
        {l2 && (
          <>
            <br />
            {l2}
          </>
        )}
      </motion.h1>

      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        {trail.stops.map((stop, k) => {
          const c = palette[k % palette.length]
          const under = k === 0 ? 'var(--color-orange)' : palette[(k - 1) % palette.length].bg
          const last = k === trail.stops.length - 1
          return (
            <Sheet
              key={k}
              bg={c.bg}
              under={under}
              grow={last}
              style={{ position: 'relative', color: c.fg, padding: last ? '40px 24px 56px' : '40px 24px 48px' }}
            >
              <Reveal y={14}>
                <StopRow n={k + 1} stop={stop} />
              </Reveal>
              {k === 2 && rabbit && <Rabbit />}
              {last && (
                <Reveal delay={0.1} style={{ marginTop: 40 }}>
                  <motion.div whileTap={{ scale: 0.98 }} whileHover={{ scale: 1.01 }} transition={{ duration: 0.2, ease }}>
                    <Link
                      to={`/rabbit-hole/${nextTrail.id}`}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60, padding: '0 24px', borderRadius: 30, background: 'var(--color-orange)', color: '#000' }}
                    >
                      <span style={{ fontSize: 18, lineHeight: '24px', fontWeight: 500 }}>Keep falling</span>
                      <Icon name="nArrowUp" style={{ rotate: '180deg' }} />
                    </Link>
                  </motion.div>
                </Reveal>
              )}
            </Sheet>
          )
        })}
      </div>
    </Screen>
  )
}

function StopRow({ n, stop }: { n: number; stop: Stop }) {
  const [open, setOpen] = useState(false)
  const { reserve, reservations } = useStore()
  const toast = useToast()
  const a = stop.action
  const lines = stop.title.split('\n')

  let action
  if (a.kind === 'read') {
    action = (
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} style={linkStyle}>
        {open ? 'Close it' : a.label}
      </button>
    )
  } else if (a.kind === 'reserve') {
    const held = reservations.find((r) => r.bookId === a.bookId)
    action = held ? (
      <Link to={`/book/${a.bookId}`} style={linkStyle}>
        {held.status === 'ready' ? 'Reserved. See the book' : 'In the queue. See the book'}
      </Link>
    ) : (
      <button
        type="button"
        style={linkStyle}
        onClick={() => {
          const r = reserve(a.bookId)
          toast(r.status === 'ready' && r.readyUntil ? `Reserved. Pick it up by ${friendlyDay(r.readyUntil)}` : `You’re number ${r.queue ?? 1} in the queue`)
        }}
      >
        {a.label}
      </button>
    )
  } else {
    action = (
      <Link to={a.to} style={linkStyle}>
        {a.label}
      </Link>
    )
  }

  return (
    <div style={{ display: 'flex', gap: 24 }}>
      <span aria-hidden style={{ width: 60, flexShrink: 0, fontSize: 88, lineHeight: '72px' }}>
        {n}
      </span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0, flex: 1 }}>
        <h2 style={{ fontSize: 24, lineHeight: '30px', fontWeight: 500 }}>
          {lines.map((l, i) => (
            <Fragment key={i}>
              {i > 0 && <br />}
              {l}
            </Fragment>
          ))}
        </h2>
        <p style={{ fontSize: 16, lineHeight: '24px' }}>{stop.detail}</p>
        {action}
        {a.kind === 'read' && (
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.45, ease }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 4 }}>
                  {a.body.map((p, i) => (
                    <p key={i} style={{ fontSize: 18, lineHeight: '26px' }}>
                      {p}
                    </p>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

/** The small rabbit peeking out at the bottom of stop 3. Tapping it opens Follow the Rabbit. */
function Rabbit() {
  return (
    <div style={{ position: 'absolute', right: 24, bottom: 0, width: 64, height: 68, overflow: 'hidden' }}>
      <motion.div
        initial={{ y: 68 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease, delay: 0.6 }}
        style={{ width: 64, height: 68 }}
      >
        <Link to="/egg/rabbit" aria-label="A rabbit. Follow it" style={{ display: 'block', width: 64, height: 68, animation: 'ex-peek 2.6s ease-in-out 1.4s infinite' }}>
          <svg width="64" height="68" viewBox="0 0 64 68" aria-hidden style={{ display: 'block' }}>
            <g transform="scale(.164)">
              <g fill="#0D3050">
                <g style={{ transformBox: 'fill-box', transformOrigin: '50% 100%', animation: 'ex-ears 3.4s ease-in-out infinite' }}>
                  <rect x="92" y="70" width="38" height="170" rx="19" transform="rotate(-8 111 155)" />
                  <rect x="142" y="60" width="38" height="180" rx="19" transform="rotate(10 161 150)" />
                </g>
                <circle cx="130" cy="278" r="76" />
                <path d="M78 420A136 136 0 0 1 350 420Z" />
              </g>
              <circle cx="348" cy="372" r="30" fill="#EE7D23" />
              <circle cx="104" cy="266" r="10" fill="#FFFFFF" />
            </g>
          </svg>
        </Link>
      </motion.div>
    </div>
  )
}
