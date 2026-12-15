import { motion } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Bar, ease, Icon } from '../../components/ui'
import type { EggId } from '../../data/store'

/** Avatar circle with the first letter of the name. */
export function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'var(--color-sky)',
        color: 'var(--color-navy)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.42,
        fontWeight: 500,
        flexShrink: 0,
      }}
      aria-hidden
    >
      {name.charAt(0)}
    </div>
  )
}

/** Navy line divided like the design's charge rows. */
export function ChargeRow({ title, detail, amount, accent, dark = true }: { title: ReactNode; detail: ReactNode; amount: ReactNode; accent?: boolean; dark?: boolean }) {
  return (
    <div className="row" style={{ padding: '18px 0', alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
        <div className="t-body">{title}</div>
        <div className="t-small" style={{ color: dark ? 'var(--color-sky)' : 'var(--color-muted)' }}>
          {detail}
        </div>
      </div>
      <div style={{ fontSize: 20, lineHeight: '26px', fontWeight: 500, whiteSpace: 'nowrap', color: accent ? 'var(--color-orange)' : undefined }}>{amount}</div>
    </div>
  )
}

/** Meter from ₹0 to the amount that stops borrowing. */
export function FineMeter({ total, limit }: { total: number; limit: number }) {
  return (
    <div style={{ position: 'relative', height: 28, width: '100%', display: 'flex', alignItems: 'center' }} role="meter" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={total} aria-label="Fines owed">
      <Bar value={total / limit} track="var(--color-navy-line)" fill="var(--color-orange)" delay={0.15} />
      <div style={{ position: 'absolute', right: 0, top: 0, width: 3, height: 28, borderRadius: 2, background: '#fff' }} />
    </div>
  )
}

/** "₹26" with a smaller rupee sign, as in the design. */
export function Rupees({ value, size, children }: { value?: number; size: number; children?: ReactNode }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline' }}>
      <span style={{ fontSize: size * 0.5, letterSpacing: 0 }}>₹</span>
      {children ?? value}
    </span>
  )
}

/** Small round link with an arrow, used at the end of section headings. */
export function ArrowLink({ to, label, dark }: { to: string; label: string; dark?: boolean }) {
  return (
    <Link to={to} aria-label={label} style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
      <motion.span whileHover={{ x: 3 }} transition={{ duration: 0.2 }}>
        <Icon name={dark ? 'wArrowRight' : 'nArrowRight'} />
      </motion.span>
    </Link>
  )
}

const eggOrder: EggId[] = ['rabbit', '42', 'spine', 'night', 'shelf-zero']
export const eggNames: Record<EggId, string> = {
  rabbit: 'Follow the Rabbit',
  '42': 'Ask for 42',
  spine: 'Loose Spine',
  night: 'Night Shelf',
  'shelf-zero': 'Shelf Zero',
}

/** The five secret shapes. Found ones are filled; hidden ones are outlines. */
export function Secrets({ found }: { found: EggId[] }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
      {eggOrder.map((id, i) => {
        const isFound = found.includes(id)
        const shape = <SecretShape id={id} found={isFound} />
        const style: CSSProperties = { width: 60, height: 60, display: 'block' }
        return (
          <motion.div
            key={id}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease, delay: 0.08 * i }}
            whileHover={isFound ? { rotate: -6 } : undefined}
          >
            {isFound ? (
              <Link to={id === '42' ? '/chat?q=What%20is%20the%20meaning%20of%20life%3F' : `/egg/${id}`} aria-label={`${eggNames[id]}, found`} style={style}>
                {shape}
              </Link>
            ) : (
              <span role="img" aria-label="A secret still hiding" style={style}>
                {shape}
              </span>
            )}
          </motion.div>
        )
      })}
    </div>
  )
}

function SecretShape({ id, found }: { id: EggId; found: boolean }) {
  const stroke = found ? 'none' : '#000'
  const fill = found ? 'var(--color-navy)' : 'none'
  switch (id) {
    case 'rabbit':
      return found ? (
        <svg viewBox="0 0 96 96" width="60" height="60">
          <circle cx="48" cy="48" r="48" fill="#0D3050" />
          <ellipse cx="39" cy="32" rx="6" ry="17" fill="#fff" />
          <ellipse cx="57" cy="32" rx="6" ry="17" fill="#fff" />
          <circle cx="48" cy="60" r="20" fill="#fff" />
          <circle cx="41" cy="57" r="3" fill="#0D3050" />
          <circle cx="55" cy="57" r="3" fill="#0D3050" />
        </svg>
      ) : (
        <svg viewBox="0 0 96 96" width="60" height="60">
          <circle cx="48" cy="48" r="46" fill="none" stroke="#000" strokeWidth="2" />
        </svg>
      )
    case '42':
      return found ? (
        <svg viewBox="0 0 96 96" width="60" height="60">
          <rect width="96" height="96" rx="14" fill="#fff" />
          <text x="48" y="64" textAnchor="middle" fontSize="48" fontWeight="700" fill="#0D3050" fontFamily="Creato Display, system-ui">
            42
          </text>
        </svg>
      ) : (
        <svg viewBox="0 0 96 96" width="60" height="60">
          <rect x="1" y="1" width="94" height="94" rx="14" fill="none" stroke="#000" strokeWidth="2" />
        </svg>
      )
    case 'spine':
      return (
        <svg viewBox="0 0 96 96" width="60" height="60">
          <rect x="18" y="6" width="60" height="84" rx="10" fill={fill} stroke={stroke} strokeWidth="2" />
          <path d="M34 6V90" stroke={found ? '#fff' : '#000'} strokeWidth="2" />
        </svg>
      )
    case 'night':
      return (
        <svg viewBox="0 0 96 96" width="60" height="60">
          <path d="M58 8A41 41 0 1 0 88 62A36 36 0 0 1 58 8Z" fill={fill} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      )
    case 'shelf-zero':
      return (
        <svg viewBox="0 0 96 96" width="60" height="60">
          <rect x="22" y="7" width="52" height="82" rx="26" fill={fill} stroke={stroke} strokeWidth="2" />
        </svg>
      )
  }
}
