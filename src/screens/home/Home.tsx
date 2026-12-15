import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TabBar } from '../../components/TabBar'
import { useToast } from '../../components/Toast'
import { Bar, Cover, CountUp, ease, Icon, PillButton, Reveal, Screen, Section, ServicesButton } from '../../components/ui'
import { books, getBook } from '../../data/books'
import { daysUntil, fineRules, friendlyDay, shortDate, useStore, type Loan } from '../../data/store'
import { asset, brand } from '../../lib/asset'
import { libraryStatus, numberWord } from '../../lib/hours'
import { ArrowLink, Avatar, ChargeRow, FineMeter, Rupees } from './parts'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export default function Home() {
  const store = useStore()
  const { user, loans, overdue, liveFines, charges, finesTotal, readyReservations, reservations, freeSlots, rules } = store

  const sortedLoans = [...loans].sort((a, b) => daysUntil(a.dueOn) - daysUntil(b.dueOn))
  const dueSoon = sortedLoans.find((l) => daysUntil(l.dueOn) >= 0 && daysUntil(l.dueOn) <= 3)

  let headline: string
  if (overdue.length === 1) {
    const late = -daysUntil(overdue[0].dueOn)
    headline = `${user.name}, one book is ${late === 1 ? 'a day' : `${numberWord(late)} days`} late`
  } else if (overdue.length > 1) {
    headline = `${user.name}, ${numberWord(overdue.length)} books are late`
  } else if (readyReservations.length) {
    headline = `${user.name}, your reserved book is ready`
  } else if (dueSoon) {
    headline = `${getBook(dueSoon.bookId)?.title} is due ${friendlyDay(dueSoon.dueOn)}`
  } else {
    headline = `${greeting()}, ${user.name}`
  }

  const status = libraryStatus()
  const newBooks = books.filter((b) => b.isNew).slice(0, 4)
  const waiting = reservations.filter((r) => r.status === 'waiting')

  return (
    <Screen bg="white">
      {/* ---------- Greeting and numbers ---------- */}
      <div className="bg-navy" style={{ paddingBottom: 48 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 48, padding: '0 12px 0 24px', marginTop: 20 }}>
          <Link to="/profile" aria-label="Your profile">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Avatar name={user.name} />
            </motion.div>
          </Link>
          <ServicesButton />
        </div>

        <motion.h1
          className="t-title"
          style={{ padding: '28px 24px 0', maxWidth: 380 }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          {headline}
        </motion.h1>

        <div style={{ display: 'flex', padding: '40px 24px 44px' }}>
          <Stat value={loans.length} label={loans.length === 1 ? 'book out' : 'books out'} />
          <Stat value={overdue.length} label="to return" accent={overdue.length > 0} divider />
          <Stat value={finesTotal} label="in fines" rupee divider />
        </div>

        {/* Ask bar → opens the chat */}
        <div style={{ padding: '0 24px' }}>
          <Link
            to="/chat"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              height: 64,
              borderTop: '1px solid var(--color-navy-line)',
              borderBottom: '1px solid var(--color-navy-line)',
            }}
          >
            <img src={asset(brand.symbol)} alt="" width={32} height={23} />
            <span style={{ flex: 1, fontSize: 20, lineHeight: '26px', color: 'rgba(255,255,255,0.6)' }}>Ask the library</span>
            <Icon name="wMicrophone" />
          </Link>
        </div>

        <div className="t-small" style={{ padding: '16px 24px 0', color: 'var(--color-sky)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: 4, background: status.open ? '#7FD69B' : 'var(--color-orange)' }} />
          {status.text}
        </div>
      </div>

      {/* ---------- Your books ---------- */}
      <Section bg="white" under="navy" name="Your books" sheetStyle={{ gap: 32 }}>
        <h2 className="t-heading">Your books</h2>
        {sortedLoans.map((loan, i) => (
          <LoanRow key={loan.id} loan={loan} delay={i * 0.08} />
        ))}
        {freeSlots > 0 ? (
          <Reveal delay={0.1} style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <Link
              to="/explore"
              aria-label="Find a book to borrow"
              style={{ width: 80, height: 120, flexShrink: 0, borderRadius: 12, border: '1.5px dashed var(--color-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <span style={{ fontSize: 28, color: 'var(--color-muted)', fontWeight: 300 }}>+</span>
            </Link>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ fontSize: 20, lineHeight: '26px', fontWeight: 500 }}>
                Room for {numberWord(freeSlots)} more
              </div>
              <div className="t-small t-muted">
                {{ student: 'Students', faculty: 'Faculty members', researcher: 'Research scholars' }[user.role]} can borrow {numberWord(rules.books)} books for {rules.days} days
              </div>
            </div>
          </Reveal>
        ) : (
          <div className="t-small t-muted">
            All {numberWord(rules.books)} borrowing slots are in use. Return a book to borrow another.
          </div>
        )}
      </Section>

      {/* ---------- Ready to pick up ---------- */}
      {readyReservations.length > 0 && (
        <Section bg="orange" under="white" name="Ready to pick up">
          {readyReservations.map((r) => {
            const book = getBook(r.bookId)
            if (!book) return null
            return (
              <div key={r.id} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                <div style={{ display: 'flex', gap: 20, alignItems: 'flex-end' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
                    <h2 className="t-heading">Your reserved book is ready</h2>
                    <p className="t-body">
                      {book.title} is at the front desk until {friendlyDay(r.readyUntil!)}
                    </p>
                  </div>
                  <motion.div
                    initial={{ rotate: 0, y: 10, opacity: 0 }}
                    whileInView={{ rotate: 4, y: 0, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease, delay: 0.15 }}
                  >
                    <Cover bookId={book.id} width={104} radius={14} link />
                  </motion.div>
                </div>
                <DeskButton tone="navy" label="Take me to the desk" />
              </div>
            )
          })}
        </Section>
      )}

      {/* ---------- Fines and penalties ---------- */}
      {finesTotal > 0 && (
        <Section bg="navy" under={readyReservations.length ? 'orange' : 'white'} name="Fines and penalties">
          <h2 className="t-heading">Fines and penalties</h2>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16 }}>
            <div style={{ fontSize: 104, lineHeight: '96px', fontWeight: 300, letterSpacing: '-0.04em' }}>
              <Rupees size={104}>
                <CountUp value={finesTotal} />
              </Rupees>
            </div>
            <div className="t-body t-sky" style={{ paddingBottom: 8, width: 130 }}>
              to pay at the front desk
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <FineMeter total={finesTotal} limit={fineRules.blockAt} />
            <p className="t-body" style={{ lineHeight: '26px' }}>
              {store.borrowingBlocked
                ? `Borrowing is paused until you pay. It stops at ₹${fineRules.blockAt}.`
                : `Borrowing stops at ₹${fineRules.blockAt}. You can still borrow and reserve.`}
            </p>
          </div>
          <div className="row-list">
            {liveFines.map((f) => (
              <ChargeRow
                key={f.loan.id}
                title={getBook(f.loan.bookId)?.title}
                detail={`${f.daysLate} ${f.daysLate === 1 ? 'day' : 'days'} late, still going up`}
                amount={`₹${f.amount}`}
                accent
              />
            ))}
            {charges.map((c) => (
              <ChargeRow key={c.id} title={getBook(c.bookId)?.title} detail={`Returned ${c.daysLate} days late`} amount={`₹${c.amount}`} />
            ))}
          </div>
          <PillButton tone="white" to="/fines">
            All fines and rules
          </PillButton>
        </Section>
      )}

      {/* ---------- Waiting reservations ---------- */}
      {waiting.length > 0 && (
        <Section bg="sky" under={finesTotal > 0 ? 'navy' : readyReservations.length ? 'orange' : 'white'} name="Reserved">
          <h2 className="t-heading">Waiting for you</h2>
          <div className="row-list">
            {waiting.map((r) => (
              <div key={r.id} className="row" style={{ borderColor: 'rgba(13,48,80,0.25)', padding: '12px 0' }}>
                <Cover bookId={r.bookId} width={48} radius={8} link />
                <div style={{ flex: 1 }}>
                  <div className="t-body t-medium">{getBook(r.bookId)?.title}</div>
                  <div className="t-small">Reserved {shortDate(r.placedOn)}. You’re number {r.queue} in the queue</div>
                </div>
                <button type="button" className="t-small link" onClick={() => store.cancelReservation(r.id)}>
                  Cancel
                </button>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* ---------- New on the shelf ---------- */}
      <Section
        bg="white"
        under={waiting.length ? 'sky' : finesTotal > 0 ? 'navy' : readyReservations.length ? 'orange' : 'white'}
        name="New on the shelf"
        sheetStyle={{ paddingBottom: 36 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 className="t-heading">New on the shelf</h2>
          <ArrowLink to="/explore" label="See all new books in Explore" />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          {newBooks.map((b, i) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, ease, delay: i * 0.07 }}
              style={{ flex: 1, maxWidth: 86 }}
            >
              <Cover bookId={b.id} width={78} height={118} link style={{ width: '100%', height: 'auto', aspectRatio: '78 / 118' }} />
            </motion.div>
          ))}
        </div>
      </Section>

      <TabBar />
    </Screen>
  )
}

function Stat({ value, label, accent, rupee, divider }: { value: number; label: string; accent?: boolean; rupee?: boolean; divider?: boolean }) {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        paddingLeft: divider ? 16 : 0,
        borderLeft: divider ? '1px solid var(--color-navy-line)' : undefined,
      }}
    >
      <div style={{ fontSize: 64, lineHeight: '64px', height: 64, letterSpacing: '-0.04em', color: accent ? 'var(--color-orange)' : '#fff' }}>
        {rupee ? (
          <Rupees size={64}>
            <CountUp value={value} />
          </Rupees>
        ) : (
          <CountUp value={value} duration={0.6} />
        )}
      </div>
      <div className="t-small t-sky" style={{ lineHeight: '20px' }}>
        {label}
      </div>
    </div>
  )
}

function LoanRow({ loan, delay }: { loan: Loan; delay: number }) {
  const { renew, rules } = useStore()
  const toast = useToast()
  const [showDesk, setShowDesk] = useState(false)
  const book = getBook(loan.bookId)
  if (!book) return null
  const left = daysUntil(loan.dueOn)
  const late = left < 0
  const total = Math.max(1, -daysUntil(loan.borrowedOn) + left)
  const used = late ? 1 : (total - left) / total
  const canRenew = !late && loan.renewals < fineRules.maxRenewals

  let statusText: string
  if (late) statusText = `Late. ₹${fineRules.perDay} more every day`
  else if (left === 0) statusText = 'Due today'
  else statusText = `Due ${left < 7 ? `this ${friendlyDay(loan.dueOn)}` : shortDate(loan.dueOn)}, ${left} ${left === 1 ? 'day' : 'days'} left`

  return (
    <Reveal delay={delay} style={{ display: 'flex', gap: 20 }}>
      <Cover bookId={book.id} width={80} link />
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, gap: 10, paddingBlock: 2 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Link to={`/book/${book.id}`} style={{ fontSize: 20, lineHeight: '26px', fontWeight: 500 }}>
            {book.title}
          </Link>
          <div className="t-small" style={{ color: late ? '#000' : 'var(--color-muted)' }}>
            {statusText}
          </div>
        </div>
        <Bar value={used} fill={late ? 'var(--color-orange)' : 'var(--color-navy)'} track={late ? 'var(--color-orange)' : 'var(--color-sky-pale)'} delay={delay + 0.2} />
        {late ? (
          <div>
            <button type="button" className="t-small link" onClick={() => setShowDesk((v) => !v)} aria-expanded={showDesk}>
              Where to return it
            </button>
            <AnimatePresence initial={false}>
              {showDesk && (
                <motion.p
                  className="t-small t-muted"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease }}
                  style={{ overflow: 'hidden', paddingTop: 6 }}
                >
                  Front desk, ground floor. {libraryStatus().text}.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        ) : canRenew ? (
          <button
            type="button"
            className="t-small link"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => {
              const r = renew(loan.id)
              toast(r.ok ? `Renewed. ${book.title} is now due ${shortDate(new Date(new Date(loan.dueOn).getTime() + rules.days * 86400000))}` : r.reason!)
            }}
          >
            Renew for {rules.days} more days
          </button>
        ) : (
          <span className="t-small t-muted">Renewed twice. Please return it by the due date</span>
        )}
      </div>
    </Reveal>
  )
}

function DeskButton({ tone, label }: { tone: 'navy' | 'orange'; label: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PillButton tone={tone} onClick={() => setOpen((v) => !v)}>
        {label}
      </PillButton>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease }}
            style={{ overflow: 'hidden' }}
          >
            <ol className="t-body" style={{ margin: 0, paddingLeft: 22, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li>Go in through the main entrance on the ground floor.</li>
              <li>The front desk is straight ahead, under the clock.</li>
              <li>Show your college ID. {libraryStatus().text}.</li>
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
