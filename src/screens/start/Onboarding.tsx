import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Icon, PillButton, Screen, ease } from '../../components/ui'
import { useStore, type Role } from '../../data/store'
import { getBook } from '../../data/books'
import { asset } from '../../lib/asset'
import { StepHeader, StepNav, StepTitle, Switch, interestsFrom, useOnboarding, type OnboardingAnswers } from './parts'
import './start.css'

type StepProps = {
  answers: OnboardingAnswers
  update: (patch: Partial<OnboardingAnswers>) => void
  go: (step: number) => void
  finish: (applyAlerts: boolean) => void
}

export default function Onboarding() {
  const { step } = useParams()
  const n = Number(step)
  const navigate = useNavigate()
  const store = useStore()
  const [answers, update] = useOnboarding()

  if (!Number.isInteger(n) || n < 1 || n > 5) return <Navigate to="/onboarding/1" replace />

  const go = (k: number) => navigate(`/onboarding/${k}`)
  const finish = (applyAlerts: boolean) => {
    const interests = interestsFrom(answers.picks, store.interests)
    const topics = applyAlerts
      ? [...new Set([...(answers.alerts.subject ? ['Psychology'] : []), ...(answers.alerts.course ? [answers.course] : [])])]
      : store.alerts.topics
    store.finishOnboarding({ interests, alerts: { ...store.alerts, topics } })
    navigate('/first-shelf')
  }
  const props = { answers, update, go, finish }

  switch (n) {
    case 1:
      return <StepRole {...props} />
    case 2:
      return <StepReasons {...props} />
    case 3:
      return <StepBooks {...props} />
    case 4:
      return <StepReading {...props} />
    default:
      return <StepAlerts {...props} />
  }
}

/* ---------- 1.3 Is this you? ---------- */

const roles: { id: Role; label: string }[] = [
  { id: 'student', label: 'Student' },
  { id: 'faculty', label: 'Faculty' },
  { id: 'researcher', label: 'Researcher' },
]

function EditRow({ label, value, onChange, last }: { label: string; value: string; onChange: (v: string) => void; last?: boolean }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (editing) input.current?.focus()
  }, [editing])
  const save = () => {
    onChange(draft.trim() || value)
    setEditing(false)
  }
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        height: 64,
        flexShrink: 0,
        borderBottom: last ? undefined : '1px solid var(--color-line)',
      }}
    >
      {editing ? (
        <input
          ref={input}
          className="start-edit"
          aria-label={label}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save()
            if (e.key === 'Escape') {
              setDraft(value)
              setEditing(false)
            }
          }}
          onBlur={save}
        />
      ) : (
        <span className="t-body">{value}</span>
      )}
      <button
        type="button"
        aria-label={editing ? `Save ${label.toLowerCase()}` : `Edit ${label.toLowerCase()}`}
        onMouseDown={(e) => editing && e.preventDefault()}
        onClick={() => {
          if (editing) save()
          else {
            setDraft(value)
            setEditing(true)
          }
        }}
        style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexShrink: 0 }}
      >
        <Icon name={editing ? 'nCheck' : 'nPencil'} />
      </button>
    </div>
  )
}

function StepRole({ answers, update, go }: StepProps) {
  const { user, setRole } = useStore()
  return (
    <Screen bg="navy">
      <StepHeader step={1} tone="navy" onSkip={() => go(2)} />
      <StepTitle dark>{`Is this you,\n${user.name}?`}</StepTitle>
      <div role="radiogroup" aria-label="Your role" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', padding: '40px 24px' }}>
        {roles.map((r) => {
          const on = user.role === r.id
          return (
            <motion.button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setRole(r.id)}
              layout
              transition={{ duration: 0.35, ease }}
              style={{ display: 'flex', alignItems: 'center', gap: 14, color: '#fff' }}
            >
              {on && (
                <motion.span
                  layoutId="role-dot"
                  transition={{ duration: 0.35, ease }}
                  style={{ width: 14, height: 14, borderRadius: 7, background: 'var(--color-orange)', flexShrink: 0 }}
                />
              )}
              <motion.span
                layout="position"
                animate={{ opacity: on ? 1 : 0.55 }}
                transition={{ duration: 0.35, ease }}
                style={{ fontSize: 32, lineHeight: '56px', letterSpacing: '-0.01em' }}
              >
                {r.label}
              </motion.span>
            </motion.button>
          )
        })}
      </div>
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease, delay: 0.1 }}
        style={{
          background: '#fff',
          color: 'var(--color-navy)',
          borderTopLeftRadius: 36,
          borderTopRightRadius: 36,
          padding: '28px 24px 48px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <EditRow label="Course" value={answers.course} onChange={(course) => update({ course })} />
        <EditRow label="Year or semester" value={answers.semester} onChange={(semester) => update({ semester })} last />
        <PillButton tone="orange" onClick={() => go(2)} style={{ marginTop: 20 }}>
          Yes, that's me
        </PillButton>
      </motion.div>
    </Screen>
  )
}

/* ---------- 1.4 What brings you here? ---------- */

const reasons = ['Pass my exams', 'Research something', 'Teach a class', 'Read for fun', 'Just look around']

function StepReasons({ answers, update, go }: StepProps) {
  const toggle = (r: string) =>
    update({ reasons: answers.reasons.includes(r) ? answers.reasons.filter((x) => x !== r) : [...answers.reasons, r] })
  return (
    <Screen bg="orange">
      <StepHeader step={2} tone="orange" onSkip={() => go(3)} />
      <StepTitle dark={false}>{'What brings\nyou here?'}</StepTitle>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12, padding: '64px 24px 40px' }}>
        {reasons.map((r, i) => {
          const on = answers.reasons.includes(r)
          const right = i % 2 === 1
          return (
            <motion.button
              key={r}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(r)}
              initial={{ opacity: 0, x: right ? 24 : -24 }}
              animate={{ opacity: 1, x: 0 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.5, ease, delay: 0.1 + i * 0.06 }}
              style={{
                alignSelf: right ? 'flex-end' : 'flex-start',
                height: 60,
                padding: '0 26px',
                borderRadius: 30,
                fontSize: 22,
                lineHeight: '28px',
                whiteSpace: 'nowrap',
                color: on ? '#fff' : '#000',
                background: on ? 'var(--color-navy)' : 'transparent',
                boxShadow: on ? 'none' : 'inset 0 0 0 1px #000',
                transition: 'background 0.25s, color 0.25s, box-shadow 0.25s',
              }}
            >
              {r}
            </motion.button>
          )
        })}
      </div>
      <StepNav onBack={() => go(1)} onNext={() => go(3)} />
    </Screen>
  )
}

/* ---------- 1.5 Pull out three books ---------- */

const DECK = [
  'monk-ferrari',
  'klara',
  'sapiens',
  'why-we-sleep',
  'dune',
  'tell-tale-brain',
  'cosmos',
  'gitanjali',
  'entangled-life',
  'design-everyday-things',
  'wings-of-fire',
  'selfish-gene',
  'discovery-of-india',
  'pragmatic-programmer',
]
const at = (i: number) => DECK[((i % DECK.length) + DECK.length) % DECK.length]

// Card positions from the design: the centre book is 228 × 342, the side books 200 × 300 and lower.
const slot = (o: number) => ({
  x: o * 245,
  y: o === 0 ? 0 : 47,
  scale: o === 0 ? 1 : 200 / 228,
  opacity: Math.abs(o) >= 2 ? 0 : 1,
})

// The ring from the design: orange, then white, then sky for the third pick.
const SEGMENTS = [
  { d: 'M66 14A52 52 0 0 1 111.03 92', color: '#EE7D23' },
  { d: 'M111.03 92A52 52 0 0 1 20.97 92', color: '#FFFFFF' },
  { d: 'M20.97 92A52 52 0 0 1 66 14', color: '#A8D4F5' },
]

function PickRing({ count }: { count: number }) {
  return (
    <div role="img" aria-label={`${count} of 3 books pulled out`} style={{ position: 'relative', width: 84, height: 84, flexShrink: 0 }}>
      <svg width="84" height="84" viewBox="0 0 132 132" fill="none" aria-hidden>
        <circle cx="66" cy="66" r="52" stroke="#2B4D6C" strokeWidth="26" />
        {[2, 1, 0].map((k) => (
          <motion.path
            key={k}
            d={SEGMENTS[k].d}
            stroke={SEGMENTS[k].color}
            strokeWidth="26"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: count > k ? 1 : 0, opacity: count > k ? 1 : 0 }}
            transition={{ duration: 0.6, ease }}
          />
        ))}
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.span
          key={count}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease }}
          style={{ fontSize: 24, lineHeight: '28px', fontWeight: 500, letterSpacing: '-0.02em', color: '#fff' }}
        >
          {count}
        </motion.span>
      </div>
    </div>
  )
}

function StepBooks({ answers, update, go }: StepProps) {
  const [idx, setIdx] = useState(1)
  const [dir, setDir] = useState(1)
  const [lifting, setLifting] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const current = at(idx)
  const book = getBook(current)!
  const picked = answers.picks.includes(current)
  const count = answers.picks.length

  const move = (d: number) => {
    if (lifting) return
    setDir(d)
    setIdx((i) => i + d)
  }
  const pull = () => {
    if (lifting) return
    if (picked) {
      update({ picks: answers.picks.filter((p) => p !== current) })
      return
    }
    update({ picks: [...answers.picks, current] })
    setLifting(true)
    timer.current = window.setTimeout(() => {
      setLifting(false)
      setDir(1)
      setIdx((i) => i + 1)
    }, 550)
  }

  return (
    <Screen bg="navy" style={{ overflow: 'hidden' }}>
      <StepHeader step={3} tone="navy" onSkip={() => go(4)} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '28px 24px 0' }}>
        <h1 className="t-title" style={{ color: '#fff' }}>
          Pull out
          <br />
          three books
        </h1>
        <PickRing count={count} />
      </div>

      <div style={{ position: 'relative', flex: 1, minHeight: 400, zIndex: 1 }}>
        <AnimatePresence initial={false} custom={dir}>
          {[-1, 0, 1].map((o) => {
            const i = idx + o
            const id = at(i)
            const b = getBook(id)!
            const isPicked = answers.picks.includes(id)
            const up = o === 0 && (isPicked || lifting)
            return (
              <motion.div
                key={i}
                custom={dir}
                variants={{
                  enter: (d: number) => slot(2 * d),
                  exit: (d: number) => slot(-2 * d),
                }}
                initial="enter"
                exit="exit"
                animate={{ ...slot(o), y: up ? -28 : slot(o).y }}
                transition={{ duration: 0.55, ease }}
                drag={o === 0 && !lifting ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.5}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70) move(1)
                  else if (info.offset.x > 70) move(-1)
                }}
                onClick={o === 0 ? undefined : () => move(o)}
                aria-hidden={o !== 0}
                style={{
                  position: 'absolute',
                  left: 'calc(50% - 114px)',
                  bottom: -4,
                  width: 228,
                  height: 342,
                  zIndex: o === 0 ? 2 : 1,
                  cursor: o === 0 ? 'grab' : 'pointer',
                  touchAction: 'pan-y',
                }}
              >
                <img
                  src={asset(b.cover)}
                  alt={o === 0 ? `${b.title} by ${b.author}` : ''}
                  draggable={false}
                  style={{
                    display: 'block',
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: 22,
                    background: 'var(--color-sky-pale)',
                    boxShadow: up ? '0 28px 48px rgba(0,0,0,0.35)' : '0 0 0 rgba(0,0,0,0)',
                    transition: 'box-shadow 0.4s',
                  }}
                />
                <AnimatePresence>
                  {isPicked && (
                    <motion.span
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease }}
                      style={{
                        position: 'absolute',
                        top: 14,
                        right: 14,
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        background: 'var(--color-orange)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon name="nCheck" size={22} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          background: '#fff',
          borderTopLeftRadius: 36,
          borderTopRightRadius: 36,
          padding: '28px 24px 48px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div aria-live="polite" style={{ minHeight: 54 }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={current} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2, ease }}>
              <div style={{ fontSize: 22, lineHeight: '28px', fontWeight: 500, color: 'var(--color-navy)' }}>{book.title}</div>
              <div style={{ fontSize: 16, lineHeight: '24px', paddingTop: 2, color: 'var(--color-muted)' }}>{book.author}</div>
            </motion.div>
          </AnimatePresence>
        </div>
        <div style={{ display: 'flex', gap: 10, paddingTop: 28 }}>
          <motion.button
            type="button"
            onClick={() => move(1)}
            whileTap={{ scale: 0.97 }}
            style={{ flex: 1, height: 56, borderRadius: 28, boxShadow: 'inset 0 0 0 1px var(--color-navy)', color: 'var(--color-navy)', fontSize: 16, lineHeight: '20px', fontWeight: 500, textAlign: 'center' }}
          >
            Not for me
          </motion.button>
          <motion.button
            type="button"
            onClick={pull}
            aria-pressed={picked}
            whileTap={{ scale: 0.97 }}
            style={{ flex: 1, height: 56, borderRadius: 28, background: 'var(--color-orange)', color: '#000', fontSize: 16, lineHeight: '20px', fontWeight: 500, textAlign: 'center' }}
          >
            {picked ? 'Put it back' : 'Pull it out'}
          </motion.button>
        </div>
        <AnimatePresence initial={false}>
          {count >= 3 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{ paddingTop: 12 }}>
                <PillButton tone="navy" onClick={() => go(4)}>
                  Next
                </PillButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Screen>
  )
}

/* ---------- 1.6 How do you like to read? ---------- */

function PaperIcon() {
  return (
    <svg width="88" height="56" viewBox="0 0 88 56" fill="none" aria-hidden>
      <path d="M2 4V54H43A41 50 0 0 0 2 4Z" fill="#FFFFFF" />
      <path d="M86 4V54H45A41 50 0 0 1 86 4Z" fill="#A8D4F5" />
    </svg>
  )
}
function ScreenIcon() {
  return (
    <svg width="88" height="56" viewBox="0 0 88 56" fill="none" aria-hidden>
      <rect x="24" y="1" width="40" height="54" rx="9" stroke="#000" strokeWidth="1.75" />
      <path d="M34 16H54M34 24H54M34 32H46" stroke="#000" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}
function EarsIcon() {
  return (
    <svg width="88" height="56" viewBox="0 0 88 56" fill="none" aria-hidden>
      <g stroke="#000" strokeWidth="1.75" strokeLinecap="round">
        <path d="M34 54A10 10 0 0 1 54 54" />
        <path d="M24 54A20 20 0 0 1 64 54" />
        <path d="M14 54A30 30 0 0 1 74 54" />
        <path d="M4 54A40 40 0 0 1 84 54" />
      </g>
      <circle cx="44" cy="52" r="4" fill="#000" />
    </svg>
  )
}

const modes = [
  { label: 'On paper', icon: <PaperIcon /> },
  { label: 'On a screen', icon: <ScreenIcon /> },
  { label: 'With my ears', icon: <EarsIcon /> },
]

// Moon phases, drawn around the centre of a 56 × 56 box.
const phases = [
  { label: 'A few pages', d: '' },
  { label: 'A chapter', d: 'M0 -20A20 20 0 0 1 0 20A28 28 0 0 0 0 -20Z' },
  { label: 'An hour or two', d: 'M0 -20A20 20 0 0 1 0 20Z' },
  { label: 'Most of the evening', d: 'M0 -20A20 20 0 0 1 0 20A28 28 0 0 1 0 -20Z' },
  { label: 'All night', d: 'M-20 0a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z' },
]

function StepReading({ answers, update, go }: StepProps) {
  const toggle = (m: string) =>
    update({ reading: answers.reading.includes(m) ? answers.reading.filter((x) => x !== m) : [...answers.reading, m] })
  return (
    <Screen bg="orange">
      <StepHeader step={4} tone="orange" onSkip={() => go(5)} />
      <StepTitle dark={false}>{'How do you\nlike to read?'}</StepTitle>
      <div style={{ display: 'flex', flexDirection: 'column', padding: '28px 24px 0' }}>
        {modes.map((m, i) => {
          const on = answers.reading.includes(m.label)
          return (
            <button
              key={m.label}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(m.label)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                height: 88,
                borderBottom: i < modes.length - 1 ? '1px solid #000' : undefined,
                color: '#000',
              }}
            >
              <motion.span layout style={{ display: 'flex', alignItems: 'center', gap: 12 }} transition={{ duration: 0.3, ease }}>
                {on && (
                  <motion.span
                    layout
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.3, ease }}
                    style={{ width: 12, height: 12, borderRadius: 6, background: 'var(--color-navy)', flexShrink: 0 }}
                  />
                )}
                <motion.span layout="position" style={{ fontSize: 24, lineHeight: '32px', fontWeight: on ? 500 : 400 }}>
                  {m.label}
                </motion.span>
              </motion.span>
              <motion.span animate={{ scale: on ? 1.06 : 1 }} transition={{ duration: 0.3, ease }} style={{ display: 'block' }}>
                {m.icon}
              </motion.span>
            </button>
          )
        })}
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12, padding: '40px 24px' }}>
        <div role="radiogroup" aria-label="How long do you read for?" style={{ display: 'flex', justifyContent: 'space-between', margin: '0 -7px' }}>
          {phases.map((p, i) => {
            const on = answers.amount === i
            const fill = on ? 'var(--color-navy)' : '#000'
            return (
              <motion.button
                key={p.label}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={p.label}
                onClick={() => update({ amount: i })}
                whileTap={{ scale: 0.92 }}
                style={{ width: 56, height: 56, display: 'block' }}
              >
                <svg width="56" height="56" viewBox="-28 -28 56 56" fill="none" aria-hidden style={{ display: 'block' }}>
                  <circle r="20" stroke="#000" strokeWidth="1.5" />
                  {p.d && <path d={p.d} fill={fill} style={{ transition: 'fill 0.25s' }} />}
                  <AnimatePresence>
                    {on && (
                      <motion.circle
                        r="26"
                        stroke="var(--color-navy)"
                        strokeWidth="2"
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.7, opacity: 0 }}
                        transition={{ duration: 0.3, ease }}
                      />
                    )}
                  </AnimatePresence>
                </svg>
              </motion.button>
            )
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, lineHeight: '20px', color: '#000' }}>
          <span>A few pages</span>
          <span>All night</span>
        </div>
      </div>
      <StepNav onBack={() => go(3)} onNext={() => go(5)} />
    </Screen>
  )
}

/* ---------- 1.7 What should we tell you? ---------- */

const alertRows: { key: keyof OnboardingAnswers['alerts']; label: string }[] = [
  { key: 'dueSoon', label: 'Books due soon' },
  { key: 'reserved', label: 'Reserved books ready' },
  { key: 'subject', label: 'New psychology books' },
  { key: 'course', label: 'New books for my course' },
]

function Radar() {
  return (
    <svg width="150" height="150" viewBox="0 0 150 150" fill="none" aria-hidden>
      {[
        { r: 74, o: 0.22 },
        { r: 58, o: 0.4 },
        { r: 42, o: 0.65 },
        { r: 26, o: 0.9 },
      ].map((c, i) => (
        <motion.circle
          key={c.r}
          cx="75"
          cy="75"
          r={c.r}
          stroke="#FFFFFF"
          strokeWidth="1.5"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: c.o }}
          transition={{ duration: 0.8, ease, delay: 0.35 - i * 0.08 }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      ))}
      <motion.circle
        cx="75"
        cy="75"
        r="13"
        fill="#EE7D23"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5, ease }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      />
    </svg>
  )
}

function StepAlerts({ answers, update, finish }: StepProps) {
  const set = (key: keyof OnboardingAnswers['alerts'], v: boolean) => update({ alerts: { ...answers.alerts, [key]: v } })
  return (
    <Screen bg="navy">
      <StepHeader step={5} tone="navy" onSkip={() => finish(false)} />
      <StepTitle dark>{'What should\nwe tell you?'}</StepTitle>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '16px 8px 16px 0' }}>
        <Radar />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', padding: '0 24px 32px' }}>
        {alertRows.map((r, i) => {
          const on = answers.alerts[r.key]
          return (
            <button
              key={r.key}
              type="button"
              role="switch"
              aria-checked={on}
              onClick={() => set(r.key, !on)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                height: 68,
                color: '#fff',
                borderBottom: i < alertRows.length - 1 ? '1px solid #3D5A75' : undefined,
              }}
            >
              <span style={{ fontSize: 20, lineHeight: '26px' }}>{r.label}</span>
              <Switch on={on} />
            </button>
          )
        })}
      </div>
      <div style={{ padding: '0 24px 48px' }}>
        <PillButton tone="white" onClick={() => finish(true)}>
          Build my shelf
        </PillButton>
      </div>
    </Screen>
  )
}
