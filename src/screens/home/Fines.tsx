import { motion } from 'motion/react'
import { Cover, CountUp, ease, PillButton, Reveal, Screen, Section, TopBar } from '../../components/ui'
import { getBook } from '../../data/books'
import { fineRules, shortDate, useStore } from '../../data/store'
import { libraryStatus } from '../../lib/hours'
import { FineMeter } from './parts'

export default function Fines() {
  const { liveFines, charges, payments, finesTotal, borrowingBlocked } = useStore()
  const status = libraryStatus()

  const rules = [
    { value: `₹${fineRules.perDay}`, text: 'For each day a book is late' },
    { value: `₹${fineRules.blockAt}`, text: 'Owing this much stops new loans and reservations until you pay' },
    { value: 'Lost', text: `Pay the book's price plus ₹${fineRules.lostProcessingFee} for a new copy` },
    { value: '₹0', text: `For a reserved book you don't collect. It goes to the next person after ${fineRules.holdDays} days` },
  ]

  return (
    <Screen bg="white">
      {/* ---------- Total ---------- */}
      <div className="bg-navy" style={{ paddingBottom: 56 }}>
        <TopBar />
        <motion.h1
          className="t-title"
          style={{ padding: '28px 24px 0' }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          {finesTotal > 0 ? (
            <>
              You owe ₹<CountUp value={finesTotal} />
            </>
          ) : (
            'You don’t owe anything'
          )}
        </motion.h1>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, padding: '20px 24px 0' }}>
          <p className="t-lead t-sky" style={{ maxWidth: 330 }}>
            {finesTotal > 0 ? 'Pay in cash or UPI at the front desk. Fines can’t be paid in the app.' : 'Return books on time and it stays that way.'}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <FineMeter total={finesTotal} limit={fineRules.blockAt} />
            <div className="t-small" style={{ display: 'flex', justifyContent: 'space-between', lineHeight: '20px' }}>
              <span>₹{finesTotal} now</span>
              <span>{borrowingBlocked ? 'Borrowing is paused' : `Borrowing stops at ₹${fineRules.blockAt}`}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- What you owe ---------- */}
      <Section bg="white" under="navy" name="What you owe">
        <h2 className="t-heading">What you owe</h2>
        {liveFines.length === 0 && charges.length === 0 && <p className="t-body t-muted">Nothing right now.</p>}
        {liveFines.map((f, i) => {
          const book = getBook(f.loan.bookId)
          return (
            <Reveal key={f.loan.id} delay={i * 0.06} style={{ display: 'flex', gap: 20, paddingTop: 24, borderTop: '1px solid var(--color-line)' }}>
              <Cover bookId={f.loan.bookId} width={64} radius={10} link />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 20, lineHeight: '26px', fontWeight: 500 }}>
                  <span style={{ flex: 1 }}>{book?.title}</span>
                  <span style={{ whiteSpace: 'nowrap' }}>₹{f.amount}</span>
                </div>
                <div className="t-small" style={{ color: '#000' }}>
                  {f.daysLate} {f.daysLate === 1 ? 'day' : 'days'} late. Goes up ₹{fineRules.perDay} a day until you return it
                </div>
              </div>
            </Reveal>
          )
        })}
        {charges.map((c, i) => {
          const book = getBook(c.bookId)
          return (
            <Reveal key={c.id} delay={(liveFines.length + i) * 0.06} style={{ display: 'flex', gap: 20, paddingTop: 24, borderTop: '1px solid var(--color-line)' }}>
              <Cover bookId={c.bookId} width={64} radius={10} link />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 20, lineHeight: '26px', fontWeight: 500 }}>
                  <span style={{ flex: 1 }}>{book?.title}</span>
                  <span style={{ whiteSpace: 'nowrap' }}>₹{c.amount}</span>
                </div>
                <div className="t-small t-muted">Returned {c.daysLate} days late</div>
              </div>
            </Reveal>
          )
        })}
        {finesTotal > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 20, borderTop: '2px solid var(--color-navy)' }}>
            <span style={{ fontSize: 20, lineHeight: '26px', fontWeight: 500 }}>Total today</span>
            <span className="t-heading">₹{finesTotal}</span>
          </div>
        )}
      </Section>

      {/* ---------- Rules ---------- */}
      <Section bg="orange" under="white" name="How fines work">
        <h2 className="t-heading">How fines work</h2>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {rules.map((r, i) => (
            <motion.div
              key={r.value}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease, delay: i * 0.08 }}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 16,
                padding: '20px 0',
                borderTop: '1px solid #000',
                borderBottom: i === rules.length - 1 ? '1px solid #000' : undefined,
              }}
            >
              <div style={{ width: 104, flexShrink: 0, fontSize: 32, lineHeight: '36px', fontWeight: 500, letterSpacing: '-0.02em' }}>{r.value}</div>
              <div className="t-body" style={{ flex: 1 }}>
                {r.text}
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ---------- Where to pay ---------- */}
      <Section bg="navy" under="orange" name="Where to pay">
        <h2 className="t-heading">Where to pay</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="t-lead">Front desk, ground floor</div>
          <div className="t-body t-sky" style={{ lineHeight: '26px' }}>
            {status.text}. Monday to Saturday, 8 am to 8 pm. Bring your college ID card.
          </div>
        </div>
        <PillButton tone="orange" to="/chat?q=How%20do%20I%20get%20to%20the%20front%20desk%3F">
          Take me to the desk
        </PillButton>
      </Section>

      {/* ---------- Paid before ---------- */}
      <Section bg="white" under="navy" name="Paid before" sheetStyle={{ paddingBottom: 64 }}>
        <h2 className="t-heading">Paid before</h2>
        <div className="row-list">
          {payments.map((p) => (
            <div key={p.id} className="row" style={{ minHeight: 72 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div className="t-body">{getBook(p.bookId)?.title}</div>
                <div className="t-small t-muted">Paid at the desk, {shortDate(p.paidOn)}</div>
              </div>
              <div className="t-body t-medium">₹{p.amount}</div>
            </div>
          ))}
        </div>
      </Section>
    </Screen>
  )
}
