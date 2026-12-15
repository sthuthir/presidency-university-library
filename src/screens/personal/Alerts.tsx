import { AnimatePresence, motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { useToast } from '../../components/Toast'
import { Chip, Cover, ease, Icon, PillButton, Screen, Section, TopBar } from '../../components/ui'
import { books, getBook } from '../../data/books'
import { daysUntil, friendlyDay, iso, today, useStore, type State } from '../../data/store'
import { numberWord } from '../../lib/hours'
import { Sun, Switch } from './parts'

const topicOptions = [
  'Psychology',
  'Neuroscience',
  'Fiction',
  'Science',
  'Computer science',
  'Engineering',
  'History',
  'India',
  'Poetry',
  'Design',
  'Biography',
  'New arrivals',
]
const frequencies: State['alerts']['frequency'][] = ['daily', 'weekly', 'monthly']
const quietOptions = ['10 pm to 7 am', '11 pm to 8 am', 'Off']
const reminderOptions = ['Off', 'Every evening', 'Weekends only']
const proper = new Set(['India'])

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export default function Alerts() {
  const store = useStore()
  const { loans, readyReservations, alerts, setAlerts, renew, extra, setExtra } = store
  const toast = useToast()
  const [open, setOpen] = useState<string | null>(null)
  const [pickup, setPickup] = useState(false)

  const readAt = extra.alertsReadAt as string | undefined

  /* ---------- The three things ---------- */
  const dueLoan = [...loans].filter((l) => daysUntil(l.dueOn) >= 0).sort((a, b) => daysUntil(a.dueOn) - daysUntil(b.dueOn))[0]
  const dueBook = dueLoan && getBook(dueLoan.bookId)
  const ready = readyReservations[0]
  const readyBook = ready && getBook(ready.bookId)

  const topic = alerts.topics.find((t) => t !== 'New arrivals') ?? 'New arrivals'
  const topicBooks = (() => {
    if (topic === 'New arrivals') return books.filter((b) => b.isNew)
    const inTopic = books.filter((b) => b.subjects.includes(topic))
    return [...inTopic.filter((b) => b.isNew), ...inTopic.filter((b) => !b.isNew)]
  })().slice(0, 3)
  const topicWord = topic === 'New arrivals' ? '' : `${proper.has(topic) ? topic : topic.toLowerCase()} `

  const count = [dueBook, readyBook, topicBooks.length > 0].filter(Boolean).length
  const title = count === 0 ? 'Nothing new right now' : `${cap(numberWord(count))} ${count === 1 ? 'thing' : 'things'} to know`

  const dueDay = dueLoan ? friendlyDay(dueLoan.dueOn) : ''
  const dueText = dueLoan ? (daysUntil(dueLoan.dueOn) === 0 ? 'due today' : daysUntil(dueLoan.dueOn) === 1 ? 'due tomorrow' : `due on ${dueDay}`) : ''

  /* ---------- Settings ---------- */
  const has = (c: string) => alerts.channels.includes(c)
  const setChannel = (c: string, on: boolean) => {
    setAlerts({ ...alerts, channels: on ? [...alerts.channels.filter((x) => x !== c), c] : alerts.channels.filter((x) => x !== c) })
    toast(`${c} ${on ? 'on' : 'off'}`)
  }
  const toggleTopic = (t: string) =>
    setAlerts({ ...alerts, topics: alerts.topics.includes(t) ? alerts.topics.filter((x) => x !== t) : [...alerts.topics, t] })
  const quiet = (extra.quietHours as string | undefined) ?? quietOptions[0]
  const reminders = (extra.readingReminders as string | undefined) ?? 'Off'
  const toggleOpen = (k: string) => setOpen((o) => (o === k ? null : k))

  return (
    <Screen bg="white">
      {/* ---------- Title ---------- */}
      <div className="bg-navy" style={{ paddingBottom: 44 }}>
        <TopBar
          right={
            <button
              type="button"
              disabled={Boolean(readAt)}
              onClick={() => {
                setExtra('alertsReadAt', iso(today()))
                toast('All caught up')
              }}
              style={{ height: 48, padding: '0 12px', fontSize: 16, lineHeight: '20px', color: '#fff', opacity: readAt ? 0.6 : 1 }}
            >
              {readAt ? 'All read' : 'Mark all as read'}
            </button>
          }
        />
        <motion.h1
          className="t-title"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          style={{ padding: '28px 24px 0', maxWidth: 280 }}
        >
          {title}
        </motion.h1>
      </div>

      {/* ---------- Due soon ---------- */}
      {dueLoan && dueBook && (
        <Section bg="orange" under="navy" sheetStyle={{ padding: '48px 24px', gap: 32 }}>
          <Sun />
          <h2 className="t-heading" style={{ maxWidth: 230 }}>
            {dueBook.title} is {dueText}
          </h2>
          <PillButton
            tone="navy"
            onClick={() => {
              const r = renew(dueLoan.id)
              toast(r.ok ? `Renewed. ${dueBook.title} is now yours for longer.` : r.reason ?? 'That didn’t work. Please ask at the front desk.')
            }}
          >
            Renew it
          </PillButton>
        </Section>
      )}

      {/* ---------- Ready to collect ---------- */}
      {ready && readyBook && (
        <Section bg="white" under={dueLoan ? 'orange' : 'navy'} sheetStyle={{ padding: '48px 24px', gap: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <Cover bookId={readyBook.id} width={104} height={152} radius={14} link />
            <h2 className="t-heading" style={{ maxWidth: 200 }}>
              {readyBook.title} is ready for you
            </h2>
          </div>
          <PillButton tone="outline-navy" onClick={() => setPickup((p) => !p)} style={{ boxShadow: 'inset 0 0 0 1px var(--color-navy)' }}>
            {pickup ? 'Hide pickup details' : 'See pickup details'}
          </PillButton>
          <AnimatePresence initial={false}>
            {pickup && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease }}
                style={{ overflow: 'hidden' }}
              >
                <div className="row-list" style={{ fontSize: 18, lineHeight: '24px' }}>
                  <div className="row">
                    <span>Where</span>
                    <span style={{ fontWeight: 500 }}>Front desk, ground floor</span>
                  </div>
                  <div className="row">
                    <span>Collect by</span>
                    <span style={{ fontWeight: 500 }}>{cap(friendlyDay(ready.readyUntil ?? iso(today())))}</span>
                  </div>
                  <div className="row">
                    <span>Bring</span>
                    <span style={{ fontWeight: 500 }}>Your ID card</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Section>
      )}

      {/* ---------- New books ---------- */}
      {topicBooks.length > 0 && (
        <Section bg="navy" under={ready ? 'white' : dueLoan ? 'orange' : 'navy'} sheetStyle={{ padding: '48px 24px', gap: 28 }}>
          <h2 className="t-heading" style={{ maxWidth: 300 }}>
            {cap(numberWord(topicBooks.length))} new {topicWord}
            {topicBooks.length === 1 ? 'book just arrived' : 'books just arrived'}
          </h2>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: topicBooks.length > 1 ? 'space-between' : 'flex-start', height: 176, gap: 8 }}>
            {topicBooks.map((b, i) => {
              const [w, h] = [
                [90, 136],
                [104, 156],
                [116, 176],
              ][i]
              return (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, ease, delay: 0.1 + i * 0.1 }}
                >
                  <Cover bookId={b.id} width={w} height={h} radius={14} link />
                </motion.div>
              )
            })}
          </div>
          <PillButton tone="white" to={topic === 'New arrivals' ? '/explore' : `/search?q=${encodeURIComponent(topic)}&new=1`}>
            See them
          </PillButton>
        </Section>
      )}

      {/* ---------- Settings ---------- */}
      <Section bg="white" under={topicBooks.length ? 'navy' : ready ? 'white' : dueLoan ? 'orange' : 'navy'}>
        <h2 className="t-heading" style={{ maxWidth: 230 }}>
          You decide what we send
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
          <SettingRow label="Subjects, authors, courses" open={open === 'topics'} onClick={() => toggleOpen('topics')} />
          <Expand open={open === 'topics'}>
            {topicOptions.map((t) => (
              <Chip key={t} active={alerts.topics.includes(t)} onClick={() => toggleTopic(t)}>
                {t}
              </Chip>
            ))}
          </Expand>

          <SettingRow label="Reading reminders" open={open === 'reminders'} onClick={() => toggleOpen('reminders')} />
          <Expand open={open === 'reminders'}>
            {reminderOptions.map((r) => (
              <Chip key={r} active={reminders === r} onClick={() => setExtra('readingReminders', r)}>
                {r}
              </Chip>
            ))}
          </Expand>

          <SettingRow label="New books" value={cap(alerts.frequency)} open={open === 'frequency'} onClick={() => toggleOpen('frequency')} />
          <Expand open={open === 'frequency'}>
            {frequencies.map((f) => (
              <Chip
                key={f}
                active={alerts.frequency === f}
                onClick={() => {
                  setAlerts({ ...alerts, frequency: f })
                  setOpen(null)
                }}
              >
                {cap(f)}
              </Chip>
            ))}
          </Expand>

          <SwitchRow label="Email" on={has('Email')} onChange={(v) => setChannel('Email', v)} />
          <SwitchRow label="Push notifications" on={has('Push')} onChange={(v) => setChannel('Push', v)} />

          <SettingRow label="Quiet hours" value={quiet} open={open === 'quiet'} onClick={() => toggleOpen('quiet')} last={open !== 'quiet'} />
          <Expand open={open === 'quiet'} last>
            {quietOptions.map((q) => (
              <Chip
                key={q}
                active={quiet === q}
                onClick={() => {
                  setExtra('quietHours', q)
                  setOpen(null)
                }}
              >
                {q}
              </Chip>
            ))}
          </Expand>
        </div>
      </Section>
    </Screen>
  )
}

const rowBase = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 16,
  minHeight: 68,
  width: '100%',
  borderTop: '1px solid var(--color-line)',
  fontSize: 18,
  lineHeight: '24px',
  color: 'var(--color-navy)',
} as const

function SettingRow({ label, value, open, onClick, last }: { label: string; value?: string; open: boolean; onClick: () => void; last?: boolean }) {
  return (
    <button type="button" aria-expanded={open} onClick={onClick} style={{ ...rowBase, borderBottom: last ? '1px solid var(--color-line)' : undefined }}>
      <span>{label}</span>
      {value ? (
        <span style={{ fontWeight: 500 }}>{value}</span>
      ) : (
        <motion.span animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.25, ease }} style={{ display: 'flex' }}>
          <Icon name="nArrowRight" />
        </motion.span>
      )}
    </button>
  )
}

function SwitchRow({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div style={rowBase}>
      <span id={`sw-${label}`}>{label}</span>
      <Switch on={on} onChange={onChange} labelledBy={`sw-${label}`} />
    </div>
  )
}

function Expand({ open, children, last }: { open: boolean; children: ReactNode; last?: boolean }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease }}
          style={{ overflow: 'hidden', borderBottom: last ? '1px solid var(--color-line)' : undefined }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '4px 0 20px' }}>{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
