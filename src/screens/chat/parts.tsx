import { motion } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Chip, Cover, ease, Icon } from '../../components/ui'
import { getBook } from '../../data/books'
import { daysUntil, fineRules, friendlyDay, useStore } from '../../data/store'
import { asset } from '../../lib/asset'
import { locationLine, type Act } from './assistant'

/** Outline colour of pills on navy, from the design. */
export const PILL_LINE = 'inset 0 0 0 1px #A9B8C6'

/* ---------- Pills ---------- */

const pillBase: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: 48,
  borderRadius: 24,
  fontSize: 16,
  lineHeight: '20px',
  whiteSpace: 'nowrap',
}
const pillTone = (primary?: boolean): CSSProperties =>
  primary
    ? { background: 'var(--color-orange)', color: '#000', fontWeight: 500, padding: '0 20px' }
    : { background: 'transparent', color: '#fff', boxShadow: PILL_LINE, padding: '0 18px' }

/** One action in an answer: orange when it's the main one, outlined otherwise. */
export function ActionPill({ act, onAct }: { act: Act; onAct: (a: Act) => void }) {
  const style = { ...pillBase, ...pillTone(act.primary) }
  const tap = { whileTap: { scale: 0.97 }, transition: { duration: 0.15 } }
  if (act.kind === 'link')
    return (
      <motion.div {...tap} style={{ display: 'inline-flex' }}>
        <Link to={act.to} style={style}>
          {act.label}
        </Link>
      </motion.div>
    )
  if (act.kind === 'href')
    return (
      <motion.a {...tap} href={act.href} style={style}>
        {act.label}
      </motion.a>
    )
  return (
    <motion.button type="button" {...tap} onClick={() => onAct(act)} style={style}>
      {act.label}
    </motion.button>
  )
}

export function Actions({ actions, onAct }: { actions: Act[]; onAct: (a: Act) => void }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 8px' }}>
      {actions.map((a) => (
        <ActionPill key={a.label} act={a} onAct={onAct} />
      ))}
    </div>
  )
}

export function Chips({ items, onPick, disabled }: { items: string[]; onPick: (s: string) => void; disabled?: boolean }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 8px' }}>
      {items.map((s) => (
        <Chip key={s} dark onClick={() => !disabled && onPick(s)} style={{ boxShadow: PILL_LINE }}>
          {s}
        </Chip>
      ))}
    </div>
  )
}

/** "Not now" and the orange confirm button from 2.7. */
export function ConfirmButtons({ yes, onYes, onNo }: { yes: string; onYes: () => void; onNo: () => void }) {
  return (
    <div style={{ display: 'flex', gap: 10, width: '100%' }}>
      <motion.button
        type="button"
        onClick={onNo}
        whileTap={{ scale: 0.97 }}
        style={{ width: 120, flexShrink: 0, height: 60, borderRadius: 30, boxShadow: PILL_LINE, color: '#fff', fontSize: 16, fontWeight: 500, textAlign: 'center' }}
      >
        Not now
      </motion.button>
      <motion.button
        type="button"
        onClick={onYes}
        whileTap={{ scale: 0.98 }}
        style={{
          flex: 1,
          height: 60,
          borderRadius: 30,
          background: 'var(--color-orange)',
          color: '#000',
          fontSize: 16,
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 18px 0 22px',
        }}
      >
        {yes}
        <Icon name="nArrowRight" />
      </motion.button>
    </div>
  )
}

/* ---------- Books ---------- */

/** The book answer card from 2.6: cover, title, author and where it is. */
export function BookCard({ bookId }: { bookId: string }) {
  const b = getBook(bookId)
  if (!b) return null
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, width: '100%' }}>
      <Cover bookId={b.id} width={124} height={164} radius={16} link />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
        <Link to={`/book/${b.id}`} style={{ fontSize: 22, lineHeight: '28px', fontWeight: 500 }}>
          {b.title}
        </Link>
        <div className="t-small">{b.author}</div>
        <div className="t-small">{locationLine(b)}</div>
      </div>
    </div>
  )
}

/** A short row of covers with titles. */
export function BookRow({ bookIds }: { bookIds: string[] }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, width: '100%' }}>
      {bookIds.map((id) => {
        const b = getBook(id)
        if (!b) return null
        return (
          <Link key={id} to={`/book/${id}`} style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
            <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} transition={{ duration: 0.25, ease }}>
              <Cover bookId={id} width={98} height={142} radius={14} style={{ width: '100%', height: 'auto', aspectRatio: '98 / 142' }} />
            </motion.div>
            <span
              style={{ fontSize: 16, lineHeight: '20px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
            >
              {b.title}
            </span>
          </Link>
        )
      })}
    </div>
  )
}

/* ---------- Rows ---------- */

export function KeyRows({ rows }: { rows: [string, string][] }) {
  return (
    <div className="row-list">
      {rows.map(([k, v]) => (
        <div key={k} className="row" style={{ minHeight: 56 }}>
          <span className="t-body">{k}</span>
          <span className="t-body t-medium" style={{ textAlign: 'right' }}>
            {v}
          </span>
        </div>
      ))}
    </div>
  )
}

export function LinkRows({ links, onAct }: { links: Act[]; onAct: (a: Act) => void }) {
  const inner = (label: string) => (
    <>
      <span className="t-body">{label}</span>
      <Icon name="wArrowRight" />
    </>
  )
  return (
    <div className="row-list">
      {links.map((a) =>
        a.kind === 'link' ? (
          <Link key={a.label} to={a.to} className="row">
            {inner(a.label)}
          </Link>
        ) : a.kind === 'href' ? (
          <a key={a.label} href={a.href} className="row">
            {inner(a.label)}
          </a>
        ) : (
          <button key={a.label} type="button" className="row" onClick={() => onAct(a)}>
            {inner(a.label)}
          </button>
        ),
      )}
    </div>
  )
}

/** Live list of the person's loans, with Renew where it's allowed. */
export function LoanRows({ onRenew }: { onRenew: (loanId: string) => void }) {
  const { loans, rules } = useStore()
  const sorted = [...loans].sort((a, b) => daysUntil(a.dueOn) - daysUntil(b.dueOn))
  return (
    <div className="row-list">
      {sorted.map((l) => {
        const b = getBook(l.bookId)
        if (!b) return null
        const d = daysUntil(l.dueOn)
        const late = d < 0
        const canRenew = !late && l.renewals < fineRules.maxRenewals
        return (
          <div key={l.id} className="row" style={{ padding: '16px 0', alignItems: 'center' }}>
            <Cover bookId={b.id} width={56} height={84} radius={8} link />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 0 }}>
              <Link to={`/book/${b.id}`} className="t-body t-medium">
                {b.title}
              </Link>
              <span className="t-small" style={{ color: late ? 'var(--color-orange)' : 'var(--color-sky)' }}>
                {late ? `${-d} ${-d === 1 ? 'day' : 'days'} late, ₹${-d * fineRules.perDay} so far` : `Due ${friendlyDay(l.dueOn)}`}
              </span>
            </div>
            {canRenew && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => onRenew(l.id)}
                aria-label={`Renew ${b.title} for ${rules.days} more days`}
                style={{ ...pillBase, height: 44, borderRadius: 22, padding: '0 16px', boxShadow: PILL_LINE, color: '#fff' }}
              >
                Renew
              </motion.button>
            )}
          </div>
        )
      })}
    </div>
  )
}

/** Live fines: ones still growing, then charges on returned books. */
export function FineRows() {
  const { liveFines, charges } = useStore()
  const row = (key: string, title: string, detail: string, amount: number, growing: boolean) => (
    <div key={key} className="row" style={{ padding: '16px 0' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 0 }}>
        <span className="t-body">{title}</span>
        <span className="t-small" style={{ color: 'var(--color-sky)' }}>
          {detail}
        </span>
      </div>
      <span style={{ fontSize: 20, lineHeight: '26px', fontWeight: 500, color: growing ? 'var(--color-orange)' : undefined }}>₹{amount}</span>
    </div>
  )
  return (
    <div className="row-list">
      {liveFines.map((f) => row(f.loan.id, getBook(f.loan.bookId)?.title ?? 'A book', `${f.daysLate} ${f.daysLate === 1 ? 'day' : 'days'} late, still growing`, f.amount, true))}
      {charges.map((c) => row(c.id, getBook(c.bookId)?.title ?? 'A book', `Returned ${c.daysLate} days late`, c.amount, false))}
    </div>
  )
}

/* ---------- The library ticket (2.7) ---------- */

export function Ticket({ bookId, rows }: { bookId: string; rows: [string, string][] }) {
  const b = getBook(bookId)
  if (!b) return null
  // The perforation sits 157px from the top: 20 padding + 114 cover + 22 gap + half the dashed line.
  const notch: CSSProperties = { position: 'absolute', top: 143, width: 28, height: 28, borderRadius: '50%', background: 'var(--color-navy)' }
  return (
    <div
      style={{ position: 'relative', width: '100%', background: '#fff', color: 'var(--color-navy)', borderRadius: 28, padding: '20px 24px' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, height: 114 }}>
        <Cover bookId={b.id} width={86} height={114} radius={12} />
        <div style={{ fontSize: 22, lineHeight: '28px', fontWeight: 500 }}>{b.title}</div>
      </div>
      <div style={{ ...notch, left: -14 }} />
      <div style={{ ...notch, right: -14 }} />
      <div style={{ margin: '22px 4px 0', borderTop: '2px dashed #B9C6D1' }} />
      <div style={{ display: 'flex', flexDirection: 'column', marginTop: 15 }}>
        {rows.map(([k, v], i) => (
          <div
            key={k}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              minHeight: 54,
              borderBottom: i < rows.length - 1 ? '1px solid var(--color-line)' : undefined,
            }}
          >
            <span className="t-body">{k}</span>
            <span className="t-body t-medium" style={{ textAlign: 'right' }}>
              {v}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Thinking (2.5) ---------- */

/** Orange sun with two dots circling it while the answer loads. */
export function ThinkingOrbit({ size = 260 }: { size?: number }) {
  const layer: CSSProperties = { position: 'absolute', inset: 0 }
  return (
    <div style={{ position: 'relative', width: size, height: size }} role="img" aria-label="Thinking">
      <svg viewBox="0 0 260 260" width={size} height={size} style={layer} aria-hidden>
        <g stroke="#fff" strokeOpacity=".4" strokeWidth="1.25" fill="none">
          <circle cx="130" cy="130" r="100" />
          <circle cx="130" cy="130" r="128" />
        </g>
        <motion.circle
          cx="130"
          cy="130"
          r="74"
          fill="var(--color-orange)"
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '130px 130px' }}
        />
        <circle cx="104" cy="162" r="20" fill="var(--color-navy)" />
      </svg>
      <motion.div style={layer} animate={{ rotate: 360 }} transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}>
        <svg viewBox="0 0 260 260" width={size} height={size} aria-hidden>
          <circle cx="201" cy="59" r="7" fill="#fff" />
        </svg>
      </motion.div>
      <motion.div style={layer} animate={{ rotate: -360 }} transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}>
        <svg viewBox="0 0 260 260" width={size} height={size} aria-hidden>
          <circle cx="16" cy="72" r="4" fill="var(--color-sky)" />
        </svg>
      </motion.div>
    </div>
  )
}

/* ---------- 42 (2.9) ---------- */

const fortyTwoShapes: { d: string; fill: string; from: { x?: number; y?: number } }[] = [
  { d: 'M0 162L112 0V162Z', fill: 'var(--color-orange)', from: { x: -24 } },
  { d: 'M112 0H152V230H112Z', fill: '#fff', from: { y: -24 } },
  { d: 'M152 122H172V162H152Z', fill: 'var(--color-orange)', from: { x: -12 } },
  { d: 'M184 79A79 79 0 0 1 342 79Z', fill: '#fff', from: { y: -24 } },
  { d: 'M263 79H342L264 190H184Z', fill: 'var(--color-sky)', from: { x: 24 } },
  { d: 'M184 190H342V230H184Z', fill: 'var(--color-orange)', from: { y: 24 } },
]

/** The 42 built from shapes; each piece slides into place. */
export function FortyTwo() {
  return (
    <svg viewBox="0 0 342 230" width="100%" style={{ display: 'block', maxWidth: 342, height: 'auto', overflow: 'visible' }} role="img" aria-label="42">
      {fortyTwoShapes.map((s, i) => (
        <motion.path
          key={i}
          d={s.d}
          fill={s.fill}
          initial={{ opacity: 0, ...s.from }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.1 + i * 0.08 }}
        />
      ))}
    </svg>
  )
}

/* ---------- Misc ---------- */

export function Sunrise() {
  return (
    <motion.img
      src={asset('3Y77M97CHD9KKTCGBGBEX3BD7F.svg')}
      alt=""
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease, delay: 0.15 }}
      style={{ display: 'block', width: 'min(342px, calc(100% - 48px))', height: 'auto', aspectRatio: '342 / 171', alignSelf: 'center' }}
    />
  )
}

export function FadeUp({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: CSSProperties }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease, delay }} style={style}>
      {children}
    </motion.div>
  )
}
