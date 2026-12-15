import { AnimatePresence, motion } from 'motion/react'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CountUp, Icon, PillButton, Screen, Section, TopBar, ease } from '../../components/ui'
import { TabBar } from '../../components/TabBar'
import { useToast } from '../../components/Toast'
import { getBook } from '../../data/books'
import { addDays, daysUntil, shortDate, today, useStore } from '../../data/store'
import { asset } from '../../lib/asset'
import { courseCountWord, getCourse, getLocalBook, sampleKit, useKits, type Kit, type Paper } from './data'
import { AnyCover } from './parts'

const digitalArt = '1FH9TJH6RP46TEERNDG09GWEAC.svg'

/** Today, the days in between and the exam day as shapes: filled, outlined, and a white arch for the exam. */
function DayShapes({ examDate }: { examDate: string }) {
  const n = Math.max(0, daysUntil(examDate))
  // Up to a week shows every day; further off, the last shape jumps to the exam date.
  const offsets = n <= 6 ? Array.from({ length: n + 1 }, (_, i) => i) : [0, 1, 2, 3, 4, n]
  const t = today()
  return (
    <div
      role="img"
      aria-label={n === 0 ? 'Your exam is today' : `Today, then ${n} ${n === 1 ? 'day' : 'days'} to your exam on ${shortDate(examDate)}`}
      style={{ display: 'flex', justifyContent: offsets.length > 1 ? 'space-between' : 'flex-start', alignItems: 'flex-start', padding: '32px 24px 0' }}
    >
      {offsets.map((d, i) => {
        const date = addDays(t, d)
        const isExam = d === n
        const isToday = d === 0
        const label = n > 6 && isExam ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : date.toLocaleDateString('en-IN', { weekday: 'short' })
        const shape: CSSProperties = isExam
          ? { background: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24 }
          : isToday
            ? { background: 'var(--color-navy)', borderRadius: 24 }
            : { boxShadow: 'inset 0 0 0 1.5px #000', borderRadius: 24 }
        return (
          <div key={d} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, width: 48, flexShrink: 0 }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.3, y: isExam ? 16 : 0 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.45, ease, delay: 0.35 + i * 0.09 }}
              style={{ width: 48, height: 48, ...shape }}
            />
            <span style={{ fontSize: 16, lineHeight: '20px', fontWeight: 500, whiteSpace: 'nowrap' }}>{label}</span>
          </div>
        )
      })}
    </div>
  )
}

function PaperCard({ paper, index, done, onToggle }: { paper: Paper; index: number; done: boolean; onToggle: () => void }) {
  return (
    <motion.button
      type="button"
      layout
      onClick={onToggle}
      aria-pressed={done}
      aria-label={`${paper.month} ${paper.year} paper${done ? ', done' : ''}. Tap to mark it ${done ? 'not done' : 'done'}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 14 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.4, ease }}
      style={{
        flex: '1 1 0',
        minWidth: 0,
        height: 212,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '24px 20px',
        borderRadius: '20px 56px 20px 20px',
        background: index % 2 === 0 ? '#fff' : 'var(--color-sky)',
        color: 'var(--color-navy)',
      }}
    >
      <span style={{ fontSize: 48, lineHeight: '48px', letterSpacing: '-0.03em' }}>{paper.month}</span>
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <span style={{ fontSize: 20, lineHeight: '26px', fontWeight: 500 }}>{paper.year}</span>
        <AnimatePresence>
          {done && (
            <motion.span
              key="done"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ duration: 0.3, ease }}
              style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 16, lineHeight: '20px', fontWeight: 500 }}
            >
              <Icon name="nCheck" size={24} />
              Done
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  )
}

function FurtherRow({ art, title, subtitle, to, onClick, open, last }: { art: ReactNode; title: string; subtitle: string; to?: string; onClick?: () => void; open?: boolean; last?: boolean }) {
  const inner = (
    <>
      {art}
      <span style={{ display: 'flex', flexDirection: 'column', gap: 6, flexGrow: 1 }}>
        <span style={{ fontSize: 20, lineHeight: '26px', fontWeight: 500 }}>{title}</span>
        <span style={{ fontSize: 16, lineHeight: '24px' }}>{subtitle}</span>
      </span>
      <motion.span animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.3, ease }}>
        <Icon name="nArrowRight" />
      </motion.span>
    </>
  )
  const style: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 20,
    minHeight: 152,
    width: '100%',
    textAlign: 'left',
    borderTop: '1px solid var(--color-line)',
    borderBottom: last ? '1px solid var(--color-line)' : undefined,
  }
  return to ? (
    <Link to={to} style={style}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} aria-expanded={open} style={style}>
      {inner}
    </button>
  )
}

export default function YourKit() {
  const { id = 'sample' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { reservations, reserve } = useStore()
  const { kits, saveKit } = useKits()
  const saved = kits.find((k) => k.id === id)
  const kit: Kit = saved ?? sampleKit(id)
  const course = getCourse(kit.courseId)
  const has = (item: string) => kit.items.includes(item)
  const update = (patch: Partial<Kit>) => saveKit({ ...kit, ...patch })

  const [allPapers, setAllPapers] = useState(false)
  const [reservesOpen, setReservesOpen] = useState(false)

  const n = Math.max(0, daysUntil(kit.examDate))
  const book = getBook(course.readFirst)
  const local = getLocalBook(course.readFirst)
  const title = book?.title ?? local?.title ?? course.name
  const copiesIn = book?.copiesIn ?? local?.copiesIn ?? 0
  const reservation = book ? reservations.find((r) => r.bookId === book.id) : undefined
  const [localReserved, setLocalReserved] = useState(false)

  function onReserve() {
    if (book) {
      if (reservation) return navigate('/')
      const r = reserve(book.id)
      toast(r.status === 'ready' ? `Reserved. Pick it up by ${shortDate(r.readyUntil!)}` : 'Reserved. We’ll tell you when it’s ready')
    } else {
      setLocalReserved(true)
      toast('Reserved. We’ll tell you when it’s ready')
    }
  }

  const papers = allPapers ? course.papers : course.papers.slice(0, 2)
  const showFurther = has('reserves') || has('digital') || has('extra')
  const papersWord = courseCountWord(course.papers.length)

  // Section order and colours follow the design; sections the student left out are skipped.
  const sections: ('book' | 'papers' | 'further')[] = []
  if (has('book')) sections.push('book')
  if (has('papers')) sections.push('papers')
  sections.push('further')
  const bgOf = (s: (typeof sections)[number]) => (s === 'papers' ? 'navy' : 'white')
  const underOf = (i: number) => (i === 0 ? 'orange' : bgOf(sections[i - 1]))

  return (
    <Screen bg="white">
      <div className="bg-orange" style={{ paddingBottom: 56 }}>
        <TopBar
          dark={false}
          right={
            <Link to={`/kit/check?course=${course.id}&kit=${kit.id}`} style={{ height: 48, display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 16, lineHeight: '20px', color: '#000' }}>
              Edit kit
            </Link>
          }
        />
        <h1 className="t-title" style={{ padding: '28px 24px 0', maxWidth: 344 }}>
          Your {course.name} kit
        </h1>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20, padding: '36px 24px 0' }}>
          <CountUp value={n} duration={0.8} style={{ fontSize: 160, lineHeight: '140px', letterSpacing: '-0.05em', flexShrink: 0 }} />
          <span style={{ fontSize: 24, lineHeight: '30px', fontWeight: 500, width: 140, paddingBottom: 16 }}>
            {n === 0 ? 'Your exam is today' : `${n === 1 ? 'day' : 'days'} until your exam`}
          </span>
        </div>
        <DayShapes examDate={kit.examDate} />
      </div>

      {sections.map((s, i) => {
        const under = underOf(i)
        if (s === 'book')
          return (
            <Section key={s} bg="white" under={under} name="Read this first">
              <h2 className="t-heading">Read this first</h2>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20 }}>
                <AnyCover id={course.readFirst} width={150} height={218} radius={16} link />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {book ? (
                    <Link to={`/book/${book.id}`} style={{ fontSize: 24, lineHeight: '30px', fontWeight: 500 }}>
                      {title}
                    </Link>
                  ) : (
                    <span style={{ fontSize: 24, lineHeight: '30px', fontWeight: 500 }}>{title}</span>
                  )}
                  <span style={{ fontSize: 16, lineHeight: '24px' }}>
                    {copiesIn} {copiesIn === 1 ? 'copy' : 'copies'} in
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <PillButton tone="navy" onClick={onReserve} icon={reservation || localReserved ? 'wCheck' : undefined}>
                  {reservation ? (reservation.status === 'ready' ? 'Reserved, ready to collect' : 'Reserved, you’re in the queue') : localReserved ? 'Reserved' : 'Reserve it'}
                </PillButton>
                {book ? (
                  <PillButton tone="outline-navy" arrow={false} to={`/book/${book.id}/shelf`} style={{ boxShadow: 'inset 0 0 0 1px var(--color-navy)' }}>
                    Take me to the shelf
                  </PillButton>
                ) : (
                  <PillButton tone="outline-navy" arrow={false} onClick={() => toast(local?.where ?? 'Ask at the front desk')} style={{ boxShadow: 'inset 0 0 0 1px var(--color-navy)' }}>
                    Take me to the shelf
                  </PillButton>
                )}
              </div>
            </Section>
          )
        if (s === 'papers')
          return (
            <Section key={s} bg="navy" under={under} name="Past papers">
              <h2 className="t-heading" style={{ maxWidth: 200 }}>
                Then try the past papers
              </h2>
              <motion.div layout style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <AnimatePresence initial={false}>
                  {papers.map((p, j) => (
                    <PaperCard
                      key={p.id}
                      paper={p}
                      index={j}
                      done={kit.done.includes(p.id)}
                      onToggle={() => update({ done: kit.done.includes(p.id) ? kit.done.filter((x) => x !== p.id) : [...kit.done, p.id] })}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
              {course.papers.length > 2 && (
                <PillButton tone="outline-white" onClick={() => setAllPapers((v) => !v)} style={{ boxShadow: 'inset 0 0 0 1px #A9B8C6' }} icon={allPapers ? 'wArrowUp' : undefined}>
                  {allPapers ? 'Show fewer papers' : `See all ${papersWord} papers`}
                </PillButton>
              )}
            </Section>
          )
        return (
          <Section key={s} bg="white" under={under} name="Go a little further" sheetStyle={{ paddingBottom: 32 }}>
            <h2 className="t-heading">{showFurther ? 'Go a little further' : 'Your kit'}</h2>
            {showFurther && (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {has('reserves') && (
                  <>
                    <FurtherRow
                      art={<AnyCover id={course.reserves[0]} width={80} height={120} />}
                      title="Course reserves"
                      subtitle={`${course.reserves.length} ${course.reserves.length === 1 ? 'book' : 'books'} kept for class`}
                      onClick={() => setReservesOpen((v) => !v)}
                      open={reservesOpen}
                      last={!has('digital') && !has('extra') && !reservesOpen}
                    />
                    <AnimatePresence initial={false}>
                      {reservesOpen && (
                        <motion.div
                          key="reserves"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease }}
                          style={{ overflow: 'hidden' }}
                        >
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '4px 0 24px' }}>
                            {course.reserves.map((rid) => {
                              const b = getBook(rid)
                              if (!b) return null
                              return (
                                <Link key={rid} to={`/book/${rid}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, minHeight: 48 }}>
                                  <span style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span style={{ fontSize: 18, lineHeight: '24px', fontWeight: 500 }}>{b.title}</span>
                                    <span style={{ fontSize: 16, lineHeight: '22px', color: 'var(--color-muted)' }}>Read in the library, {b.floor.toLowerCase()}</span>
                                  </span>
                                  <Icon name="nArrowRight" />
                                </Link>
                              )
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                )}
                {has('digital') && (
                  <FurtherRow
                    art={<img src={asset(digitalArt)} width={80} height={120} alt="" style={{ display: 'block', borderRadius: 12, flexShrink: 0 }} />}
                    title={course.digital.title}
                    subtitle={course.digital.subtitle}
                    to={`/chat?q=${encodeURIComponent(course.digital.question)}`}
                    last={!has('extra')}
                  />
                )}
                {has('extra') && (
                  <FurtherRow
                    art={<AnyCover id="" label={course.extra.title} width={80} height={120} />}
                    title={course.extra.title}
                    subtitle={course.extra.subtitle}
                    to={`/search?q=${encodeURIComponent(course.extra.title)}`}
                    last
                  />
                )}
              </div>
            )}
            <PillButton tone="orange" icon={kit.reminder ? 'nCheck' : 'nClock'} onClick={() => {
              update({ reminder: !kit.reminder })
              toast(kit.reminder ? 'Study reminders are off' : `We’ll remind you each evening until ${shortDate(kit.examDate)}`)
            }}>
              {kit.reminder ? 'Study reminders on' : 'Remind me to study'}
            </PillButton>
          </Section>
        )
      })}
      <TabBar />
    </Screen>
  )
}
