import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Icon, ease } from '../../components/ui'
import { useStore } from '../../data/store'
import { books, getBook } from '../../data/books'
import './start.css'

/* ---------- Onboarding answers ---------- */

export type OnboardingAnswers = {
  course: string
  semester: string
  reasons: string[]
  picks: string[]
  reading: string[]
  /** 0..4 on the moon scale, from "A few pages" to "All night". */
  amount: number
  alerts: { dueSoon: boolean; reserved: boolean; subject: boolean; course: boolean }
}

function defaults(courseLine: string): OnboardingAnswers {
  // The sample user's course is "Psychology, second year".
  const [course, year] = courseLine.split(',').map((s) => s.trim())
  return {
    course: course || courseLine,
    semester: year ? year.charAt(0).toUpperCase() + year.slice(1) : '',
    reasons: [],
    picks: [],
    reading: [],
    amount: 2,
    alerts: { dueSoon: true, reserved: true, subject: true, course: false },
  }
}

/** Answers kept in local state and mirrored to the store, so they survive moving between steps. */
export function useOnboarding() {
  const { extra, setExtra, user } = useStore()
  const [answers, setAnswers] = useState<OnboardingAnswers>(() => ({
    ...defaults(user.course),
    ...((extra.onboarding as Partial<OnboardingAnswers> | undefined) ?? {}),
  }))
  useEffect(() => {
    setExtra('onboarding', answers)
    // setExtra is recreated with the store; only answers matter here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers])
  const update = (patch: Partial<OnboardingAnswers>) => setAnswers((a) => ({ ...a, ...patch }))
  return [answers, update] as const
}

/** Subjects from the picked books, most common first. */
export function interestsFrom(picks: string[], fallback: string[]): string[] {
  const count = new Map<string, number>()
  for (const id of picks) {
    for (const s of getBook(id)?.subjects ?? []) count.set(s, (count.get(s) ?? 0) + 1)
  }
  const list = [...count.entries()].sort((a, b) => b[1] - a[1]).map(([s]) => s)
  return list.length ? list.slice(0, 6) : fallback
}

/** Two books for the first shelf, each matched to one of the picks. */
export function firstShelf(picks: string[], interests: string[]): { recs: string[]; because: string[] } {
  if (!picks.length) return { recs: ['tell-tale-brain', 'selfish-gene'], because: ['why-we-sleep'] }
  const taken = new Set(picks)
  const recs: string[] = []
  const because: string[] = []
  const bestFor = (subjects: string[]) =>
    books
      .filter((b) => !taken.has(b.id))
      .map((b) => ({ id: b.id, score: b.subjects.filter((s) => subjects.includes(s)).length }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)[0]?.id
  for (const anchor of [picks[0], picks[1] ?? picks[0]]) {
    const id = bestFor(getBook(anchor)?.subjects ?? [])
    if (id) {
      recs.push(id)
      taken.add(id)
      if (!because.includes(anchor)) because.push(anchor)
    }
  }
  while (recs.length < 2) {
    const id = bestFor(interests) ?? books.find((b) => !taken.has(b.id))!.id
    recs.push(id)
    taken.add(id)
  }
  if (!because.length) because.push(picks[0])
  return { recs, because }
}

/* ---------- Progress shapes ---------- */

const shapes = [
  'M1 8a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z',
  'M31 1H45V15H31Z',
  'M68 1L76 15H60Z',
  'M90 12A8 8 0 0 1 106 12Z',
  'M121 15V1A14 14 0 0 1 135 15Z',
]

/** Five shapes: done ones are solid, the current one fills in, the rest are outlines. */
export function ProgressShapes({ step, tone }: { step: number; tone: 'navy' | 'orange' }) {
  const done = tone === 'navy' ? '#FFFFFF' : '#000000'
  const current = tone === 'navy' ? 'var(--color-orange)' : 'var(--color-navy)'
  const outline = tone === 'navy' ? '#8EA2B4' : '#000000'
  return (
    <svg width="136" height="16" viewBox="0 0 136 16" fill="none" role="img" aria-label={`Step ${step} of 5`} style={{ display: 'block', overflow: 'visible' }}>
      {shapes.map((d, i) => {
        const n = i + 1
        if (n < step) return <path key={i} d={d} fill={done} />
        if (n > step) return <path key={i} d={d} stroke={outline} strokeWidth={1.5} />
        return (
          <g key={i}>
            <path d={d} stroke={outline} strokeWidth={1.5} />
            <motion.path
              d={d}
              fill={current}
              initial={{ scale: 0.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease, delay: 0.15 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            />
          </g>
        )
      })}
    </svg>
  )
}

/** Shapes on the left, Skip on the right. Replaces the status bar row from the design. */
export function StepHeader({ step, tone, onSkip }: { step: number; tone: 'navy' | 'orange'; onSkip: () => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 48, marginTop: 20, padding: '0 24px', flexShrink: 0 }}>
      <ProgressShapes step={step} tone={tone} />
      <button
        type="button"
        onClick={onSkip}
        style={{ fontSize: 16, lineHeight: '20px', color: tone === 'navy' ? '#fff' : '#000', height: 48, padding: '0 0 0 16px' }}
      >
        Skip
      </button>
    </div>
  )
}

export function StepTitle({ children, dark }: { children: React.ReactNode; dark: boolean }) {
  return (
    <h1 className="t-title" style={{ padding: '28px 24px 0', color: dark ? '#fff' : '#000', whiteSpace: 'pre-line' }}>
      {children}
    </h1>
  )
}

/** Back arrow on the left, round navy Next on the right (orange steps). */
export function StepNav({ onBack, onNext, nextLabel = 'Next' }: { onBack: () => void; onNext: () => void; nextLabel?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px 56px', flexShrink: 0 }}>
      <button type="button" aria-label="Back" onClick={onBack} style={{ width: 48, height: 48, display: 'flex', alignItems: 'center' }}>
        <Icon name="nArrowLeft" />
      </button>
      <RoundButton tone="navy" label={nextLabel} onClick={onNext} />
    </div>
  )
}

export function RoundButton({
  tone,
  label,
  onClick,
  type = 'button',
}: {
  tone: 'navy' | 'white'
  label: string
  onClick?: () => void
  type?: 'button' | 'submit'
}) {
  return (
    <motion.button
      type={type}
      aria-label={label}
      onClick={onClick}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.94 }}
      transition={{ duration: 0.2, ease }}
      style={{
        width: 64,
        height: 64,
        borderRadius: 32,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        background: tone === 'navy' ? 'var(--color-navy)' : '#fff',
      }}
    >
      <Icon name={tone === 'navy' ? 'wArrowRight' : 'nArrowRight'} />
    </motion.button>
  )
}

/** The switch from "What should we tell you?". Visual only: the whole row is the button. */
export function Switch({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      style={{
        width: 56,
        height: 32,
        borderRadius: 16,
        padding: 4,
        display: 'flex',
        justifyContent: on ? 'flex-end' : 'flex-start',
        alignItems: 'center',
        flexShrink: 0,
        background: on ? 'var(--color-orange)' : 'transparent',
        boxShadow: on ? 'none' : 'inset 0 0 0 1px #A9B8C6',
        transition: 'background 0.25s, box-shadow 0.25s',
      }}
    >
      <motion.span
        layout
        transition={{ duration: 0.3, ease }}
        style={{ display: 'block', width: 24, height: 24, borderRadius: 12, background: on ? '#fff' : '#A9B8C6', transition: 'background 0.25s' }}
      />
    </span>
  )
}
