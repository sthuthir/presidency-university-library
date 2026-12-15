import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { TabBar } from '../../components/TabBar'
import { useToast } from '../../components/Toast'
import { Chip, Cover, CountUp, ease, Icon, PillButton, Reveal, Screen, Section } from '../../components/ui'
import { books, getBook, type Book } from '../../data/books'
import { daysUntil, fineRules, friendlyDay, useStore } from '../../data/store'
import { availability, backOn, BookmarkGlyph, BookNotFound, tagline } from './parts'

export default function BookDetails() {
  const { id = '' } = useParams()
  const book = getBook(id)
  if (!book) return <BookNotFound />
  return <Details key={book.id} book={book} />
}

function relatedTo(book: Book): Book[] {
  const scored = books
    .filter((b) => b.id !== book.id)
    .map((b) => ({ b, score: b.subjects.filter((s) => book.subjects.includes(s)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.b)
  const fill = books.filter((b) => b.id !== book.id && b.isNew && !scored.includes(b))
  return [...scored, ...fill].slice(0, 6)
}

function Details({ book }: { book: Book }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { saved, toggleSave, reservations, loans, reserve, rules, extra, setExtra } = useStore()
  const [confirming, setConfirming] = useState(false)

  const isSaved = saved.includes(book.id)
  const reservation = reservations.find((r) => r.bookId === book.id)
  const loan = loans.find((l) => l.bookId === book.id)
  const selected = (extra.selectedBooks as string[] | undefined) ?? []
  const isSelected = selected.includes(book.id)
  const t = tagline(book)
  const related = relatedTo(book)
  const a = availability(book)

  const keepFor = rules.days >= 28 ? '1 month' : `${rules.days} days`

  const onReserve = () => {
    const r = reserve(book.id)
    setConfirming(false)
    if (r.status === 'ready') toast(`Reserved. Collect it from the front desk by ${friendlyDay(r.readyUntil!)}.`)
    else toast(`Reserved. You’re number ${r.queue ?? 1} in the queue. We’ll tell you when it’s back.`)
  }

  let reserveNote: string | null = null
  if (loan) {
    const d = daysUntil(loan.dueOn)
    reserveNote = d < 0 ? 'You already have this book, and it’s late. Please return it to the front desk.' : `You already have this book. It’s due back ${friendlyDay(loan.dueOn)}.`
  } else if (reservation) {
    reserveNote =
      reservation.status === 'ready'
        ? `You’ve reserved this. It’s waiting at the front desk until ${friendlyDay(reservation.readyUntil!)}.`
        : `You’ve reserved this. You’re number ${reservation.queue ?? 1} in the queue.`
  }

  return (
    <Screen bg="white">
      {/* ---------- Cover on a rising sun ---------- */}
      <div className="bg-navy" style={{ position: 'relative', height: 400, flexShrink: 0, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 20, left: 0, right: 0, display: 'flex', justifyContent: 'space-between', padding: '0 12px', zIndex: 2 }}>
          <button
            type="button"
            aria-label="Back"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/search'))}
            style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="wArrowLeft" />
          </button>
          <motion.button
            type="button"
            aria-label={isSaved ? 'Remove from saved books' : 'Save this book'}
            aria-pressed={isSaved}
            whileTap={{ scale: 0.85 }}
            onClick={() => {
              toggleSave(book.id)
              toast(isSaved ? 'Removed from your saved books' : 'Saved. Find it on your profile.')
            }}
            style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <motion.span key={String(isSaved)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}>
              <BookmarkGlyph filled={isSaved} />
            </motion.span>
          </motion.button>
        </div>
        <motion.div
          aria-hidden
          initial={{ y: 60 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.9, ease }}
          style={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            marginLeft: -150,
            width: 300,
            height: 150,
            borderTopLeftRadius: 150,
            borderTopRightRadius: 150,
            background: 'var(--color-orange)',
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease, delay: 0.1 }}
          style={{ position: 'absolute', top: 76, left: '50%', marginLeft: -113 }}
        >
          <Cover bookId={book.id} width={226} height={298} radius={20} style={{ boxShadow: '0 20px 40px rgba(0,0,0,0.25)' }} />
        </motion.div>
      </div>

      {/* ---------- Title, copies and actions ---------- */}
      <div style={{ padding: '36px 24px 56px', display: 'flex', flexDirection: 'column' }}>
        <h1 className="t-title" style={{ maxWidth: 320, textWrap: 'balance' }}>
          {book.title}
        </h1>
        <p style={{ paddingTop: 8, fontSize: 18, lineHeight: '26px', color: 'var(--color-muted)' }}>{book.author}</p>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, padding: '32px 0' }}>
          <CountUp value={book.copiesIn} duration={0.7} style={{ fontSize: 76, lineHeight: '64px' }} />
          <span style={{ fontSize: 18, lineHeight: '26px', fontWeight: 500 }}>
            {book.copiesIn === 1 ? 'copy in' : 'copies in'}
            {!a.inNow && <span style={{ fontWeight: 400, color: 'var(--color-muted)' }}>. Back on {backOn(book)}</span>}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {reserveNote ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="t-body"
              role="status"
              style={{ background: 'var(--color-sky-pale)', borderRadius: 20, padding: '16px 20px', display: 'flex', gap: 12, alignItems: 'flex-start' }}
            >
              <Icon name={loan ? 'nClock' : 'nCheck'} />
              {reserveNote}
            </motion.p>
          ) : (
            <PillButton tone="orange" onClick={() => setConfirming(true)}>
              {a.inNow ? 'Reserve it' : 'Join the queue'}
            </PillButton>
          )}
          <PillButton tone="outline-navy" to={`/book/${book.id}/shelf`} arrow={false} style={{ boxShadow: 'inset 0 0 0 1px var(--color-navy)' }}>
            Take me to the shelf
          </PillButton>
        </div>
      </div>

      {/* ---------- About the book ---------- */}
      <Section bg="navy" under="white" sheetStyle={{ gap: 20, paddingBottom: 40 }}>
        <h2 className="t-heading" style={{ maxWidth: 300 }}>
          {t.heading}
        </h2>
        {t.sub && <p style={{ fontSize: 18, lineHeight: '26px', maxWidth: 250 }}>{t.sub}</p>}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {book.subjects.map((s) => (
            <Chip key={s} dark onClick={() => navigate(`/search?q=${encodeURIComponent(s)}`)}>
              {s}
            </Chip>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', paddingTop: 20 }}>
          <InfoRow label="Keep for" value={keepFor} />
          <InfoRow label="Call number" value={book.callNumber} />
          <InfoRow label="Where" value={`${book.floor}, ${book.rack}`} />
          <button
            type="button"
            onClick={() => {
              setExtra('selectedBooks', isSelected ? selected.filter((b) => b !== book.id) : [...selected, book.id])
              toast(isSelected ? 'Removed from selected books' : 'Added to selected books. They’re on your profile.')
            }}
            aria-pressed={isSelected}
            style={rowStyle}
          >
            <span>{isSelected ? 'In selected books' : 'Add to selected books'}</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={String(isSelected)}
                initial={{ opacity: 0, rotate: -90 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 90 }}
                transition={{ duration: 0.2 }}
                style={{ width: 24, display: 'flex', justifyContent: 'center' }}
              >
                {isSelected ? <Icon name="wCheck" /> : '+'}
              </motion.span>
            </AnimatePresence>
          </button>
          <button
            type="button"
            onClick={() => toast('The full catalogue record lives in the library’s Koha catalogue, which isn’t connected in this demo.')}
            style={rowStyle}
          >
            <span>Full catalogue record</span>
            <Icon name="wArrowRight" />
          </button>
        </div>
      </Section>

      {/* ---------- Listen instead ---------- */}
      {book.hasAudio && (
        <Section bg="orange" under="navy" sheetStyle={{ padding: '48px 0 56px', gap: 28 }}>
          <Link to={`/listen/${book.id}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px' }}>
            <h2 className="t-heading">Listen instead</h2>
            <motion.span
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              aria-hidden
              style={{ width: 56, height: 56, borderRadius: 28, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="nPlay" />
            </motion.span>
          </Link>
          <Waveform />
        </Section>
      )}

      {/* ---------- Read next ---------- */}
      {related.length > 0 && (
        <Section bg="white" under={book.hasAudio ? 'orange' : 'navy'} sheetStyle={{ padding: '48px 0 40px', gap: 28 }}>
          <h2 className="t-heading" style={{ padding: '0 24px' }}>
            Read next
          </h2>
          <div style={{ display: 'flex', gap: 12, overflowX: 'auto', padding: '0 24px 8px', scrollbarWidth: 'none' }}>
            {related.map((b, i) => (
              <Reveal key={b.id} delay={i * 0.06} y={12}>
                <Cover bookId={b.id} width={150} height={222} radius={18} link />
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      <TabBar />

      {/* ---------- Confirm the reservation ---------- */}
      <AnimatePresence>
        {confirming && <ConfirmSheet book={book} onCancel={() => setConfirming(false)} onConfirm={onReserve} />}
      </AnimatePresence>
    </Screen>
  )
}

const rowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  height: 60,
  width: '100%',
  borderTop: '1px solid #3D5A75',
  fontSize: 18,
  lineHeight: '26px',
  color: '#fff',
} as const

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={rowStyle}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}

/** The sound wave from the design: navy bars to the left of the playhead, faded black after it. */
function Waveform() {
  const xs = [0, 2, 6, 13, 17, 24, 30, 37, 41, 47, 53, 61, 63, 71, 77, 85, 89, 96, 99, 103, 111, 118, 120, 125, 129, 137, 141, 147, 152, 156, 160, 164, 170, 178, 186, 192, 197, 205, 211, 217, 221, 228, 230, 232, 235, 243, 249, 254, 256, 264, 272, 279, 281, 283, 289, 296, 302, 310, 314, 316, 318, 324, 326, 329, 334, 337, 340, 342, 348, 353, 355, 357, 365, 373, 381, 388]
  const tall = new Set([0, 13, 37, 53, 77, 111, 141, 221, 228, 254, 256, 264, 310, 316, 318, 324, 326, 340, 342, 353, 365, 373, 388])
  return (
    <svg viewBox="0 0 390 56" width="100%" height="56" preserveAspectRatio="none" aria-hidden style={{ display: 'block' }}>
      {xs.map((x, i) => (
        <motion.path
          key={x}
          d={tall.has(x) ? `M${x} 6V50` : `M${x} 15V41`}
          stroke={x < 152 ? '#0D3050' : 'rgba(0,0,0,0.45)'}
          strokeWidth={1.75}
          initial={{ scaleY: 0.2, opacity: 0 }}
          whileInView={{ scaleY: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease, delay: i * 0.008 }}
        />
      ))}
      <path d="M152 0V56" stroke="#000" strokeWidth={3} strokeLinecap="round" />
    </svg>
  )
}

function ConfirmSheet({ book, onCancel, onConfirm }: { book: Book; onCancel: () => void; onConfirm: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])
  const inNow = book.copiesIn > 0
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 40, display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onCancel}
        style={{ position: 'absolute', inset: 0, background: 'rgba(13,48,80,0.5)' }}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reserve-title"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ duration: 0.4, ease }}
        className="bg-orange"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 430,
          borderTopLeftRadius: 36,
          borderTopRightRadius: 36,
          padding: '40px 24px calc(32px + env(safe-area-inset-bottom))',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          <Cover bookId={book.id} width={72} height={104} radius={12} />
          <h2 id="reserve-title" className="t-heading">
            Reserve {book.title}?
          </h2>
        </div>
        <p className="t-body">
          {inNow
            ? `We’ll keep a copy at the front desk for ${fineRules.holdDays} days. Bring your ID card to collect it.`
            : `No copies are in right now. We’ll add you to the queue and tell you when one is back, around ${backOn(book)}.`}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 8 }}>
          <PillButton tone="navy" onClick={onConfirm}>
            Yes, reserve it
          </PillButton>
          <PillButton tone="orange" onClick={onCancel} arrow={false} style={{ boxShadow: 'inset 0 0 0 1px #000' }}>
            Not now
          </PillButton>
        </div>
      </motion.div>
    </div>
  )
}
