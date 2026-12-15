import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { asset, brand, icons, type IconName } from '../lib/asset'
import { getBook } from '../data/books'

export const ease = [0.22, 1, 0.36, 1] as const

/* ---------- Icon ---------- */
export function Icon({ name, size = 24, style, alt = '' }: { name: IconName; size?: number; style?: CSSProperties; alt?: string }) {
  return <img src={asset(icons[name])} width={size} height={size} alt={alt} style={{ display: 'block', flexShrink: 0, ...style }} />
}

/* ---------- Book cover ---------- */
export function Cover({
  bookId,
  width = 80,
  height,
  radius = 12,
  style,
  link = false,
}: {
  bookId: string
  width?: number
  height?: number
  radius?: number
  style?: CSSProperties
  link?: boolean
}) {
  const book = getBook(bookId)
  const h = height ?? Math.round(width * 1.5)
  const img = (
    <img
      src={book ? asset(book.cover) : ''}
      alt={book ? `${book.title} by ${book.author}` : ''}
      width={width}
      height={h}
      loading="lazy"
      style={{ display: 'block', width, height: h, objectFit: 'cover', borderRadius: radius, flexShrink: 0, background: 'var(--color-sky-pale)', ...style }}
    />
  )
  if (!link || !book) return img
  return (
    <Link to={`/book/${book.id}`} style={{ display: 'block', flexShrink: 0 }}>
      <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} transition={{ duration: 0.25, ease }}>
        {img}
      </motion.div>
    </Link>
  )
}

/* ---------- Buttons ---------- */
type Tone = 'orange' | 'navy' | 'white' | 'sky' | 'outline-white' | 'outline-navy'
const toneStyle: Record<Tone, CSSProperties> = {
  orange: { background: 'var(--color-orange)', color: '#000' },
  navy: { background: 'var(--color-navy)', color: '#fff' },
  white: { background: '#fff', color: 'var(--color-navy)' },
  sky: { background: 'var(--color-sky)', color: 'var(--color-navy)' },
  'outline-white': { background: 'transparent', color: '#fff', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.85)' },
  'outline-navy': { background: 'transparent', color: 'var(--color-navy)', boxShadow: 'inset 0 0 0 1.5px var(--color-navy)' },
}
const arrowFor: Record<Tone, IconName> = {
  orange: 'nArrowRight',
  navy: 'wArrowRight',
  white: 'nArrowRight',
  sky: 'nArrowRight',
  'outline-white': 'wArrowRight',
  'outline-navy': 'nArrowRight',
}

/** The pill button from the design: label on the left, arrow on the right. */
export function PillButton({
  children,
  tone = 'orange',
  to,
  onClick,
  arrow = true,
  icon,
  disabled,
  style,
  type = 'button',
}: {
  children: ReactNode
  tone?: Tone
  to?: string
  onClick?: () => void
  arrow?: boolean
  icon?: IconName
  disabled?: boolean
  style?: CSSProperties
  type?: 'button' | 'submit'
}) {
  const inner = (
    <>
      <span style={{ fontSize: 18, lineHeight: '24px', fontWeight: 500 }}>{children}</span>
      {icon ? <Icon name={icon} /> : arrow ? <Icon name={arrowFor[tone]} /> : null}
    </>
  )
  const base: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    height: 60,
    borderRadius: 30,
    paddingLeft: 24,
    paddingRight: 20,
    opacity: disabled ? 0.5 : 1,
    pointerEvents: disabled ? 'none' : undefined,
    ...toneStyle[tone],
    ...style,
  }
  const motionProps = { whileTap: { scale: 0.98 }, whileHover: { scale: 1.01 }, transition: { duration: 0.2, ease } }
  if (to) {
    return (
      <motion.div {...motionProps} style={{ width: '100%' }}>
        <Link to={to} style={base}>
          {inner}
        </Link>
      </motion.div>
    )
  }
  return (
    <motion.button type={type} onClick={onClick} disabled={disabled} style={base} {...motionProps}>
      {inner}
    </motion.button>
  )
}

/** Simple outlined pill, as used for chat suggestions and filters. */
export function Chip({
  children,
  onClick,
  active,
  dark,
  style,
}: {
  children: ReactNode
  onClick?: () => void
  active?: boolean
  dark?: boolean
  style?: CSSProperties
}) {
  const fg = dark ? '#fff' : 'var(--color-navy)'
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.15 }}
      style={{
        height: 44,
        padding: '0 16px',
        borderRadius: 22,
        fontSize: 16,
        lineHeight: '20px',
        whiteSpace: 'nowrap',
        color: active ? (dark ? 'var(--color-navy)' : '#fff') : fg,
        background: active ? fg : 'transparent',
        boxShadow: `inset 0 0 0 1px ${dark ? 'rgba(255,255,255,0.7)' : 'var(--color-navy)'}`,
        transition: 'background 0.2s, color 0.2s',
        ...style,
      }}
    >
      {children}
    </motion.button>
  )
}

/* ---------- Layout ---------- */

/** One coloured section. `under` is the colour of the section above, which shows behind the rounded corners. */
export function Section({
  bg,
  under,
  children,
  style,
  sheetStyle,
  name,
}: {
  bg: 'navy' | 'orange' | 'white' | 'sky'
  under?: 'navy' | 'orange' | 'white' | 'sky'
  children: ReactNode
  style?: CSSProperties
  sheetStyle?: CSSProperties
  name?: string
}) {
  const underColor = under ? `var(--color-${under === 'white' ? 'white' : under})` : 'transparent'
  return (
    <section className="section" aria-label={name} style={{ background: underColor, ...style }}>
      <Reveal className={`sheet bg-${bg}`} style={{ ...(under ? {} : { borderRadius: 0 }), ...sheetStyle }}>
        {children}
      </Reveal>
    </section>
  )
}

/** Fades content up the first time it scrolls into view. */
export function Reveal({
  children,
  className,
  style,
  delay = 0,
  y = 18,
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
  delay?: number
  y?: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.6, ease, delay }}
    >
      {children}
    </motion.div>
  )
}

/** Page wrapper with a soft fade between routes. */
export function Screen({ children, bg = 'white', style }: { children: ReactNode; bg?: 'navy' | 'orange' | 'white' | 'sky'; style?: CSSProperties }) {
  const reduce = useReducedMotion()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  return (
    <motion.main
      className={`bg-${bg}`}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease }}
      style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', ...style }}
    >
      {children}
    </motion.main>
  )
}

/** Top row: back arrow (or the given left element) and an optional right element. */
export function TopBar({
  dark = true,
  back = true,
  left,
  right,
  title,
  onBack,
}: {
  dark?: boolean
  back?: boolean
  left?: ReactNode
  right?: ReactNode
  title?: ReactNode
  onBack?: () => void
}) {
  const navigate = useNavigate()
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 48, padding: '0 12px 0 24px', marginTop: 20, gap: 12 }}>
      {left ??
        (back ? (
          <button
            type="button"
            aria-label="Back"
            onClick={() => (onBack ? onBack() : window.history.length > 1 ? navigate(-1) : navigate('/'))}
            style={{ width: 48, height: 48, display: 'flex', alignItems: 'center' }}
          >
            <Icon name={dark ? 'wArrowLeft' : 'nArrowLeft'} />
          </button>
        ) : (
          <span />
        ))}
      {title ? <div style={{ flex: 1, fontSize: 18, fontWeight: 500 }}>{title}</div> : null}
      {right ?? <span />}
    </div>
  )
}

/** The navy circle with the university symbol. Spins its sun while `thinking`. */
export function AssistantSymbol({ size = 48, thinking = false, light = false }: { size?: number; thinking?: boolean; light?: boolean }) {
  const s = size / 48
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }} aria-hidden>
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: light ? 'var(--color-navy)' : '#2B4D6C' }} />
      <img src={asset(brand.symbol)} alt="" style={{ position: 'absolute', left: 8 * s, top: 12 * s, width: 32 * s, height: 23 * s }} />
      <motion.div
        style={{ position: 'absolute', inset: 0 }}
        animate={thinking ? { rotate: 360 } : { rotate: 0 }}
        transition={thinking ? { repeat: Infinity, duration: 1.4, ease: 'linear' } : { duration: 0.3 }}
      >
        <div
          style={{
            position: 'absolute',
            left: 37 * s,
            top: -1 * s,
            width: 12 * s,
            height: 12 * s,
            borderRadius: '50%',
            background: light ? 'var(--color-orange)' : '#fff',
          }}
        />
      </motion.div>
    </div>
  )
}

/** All services grid icon (white or navy). */
export function ServicesButton({ dark = true }: { dark?: boolean }) {
  return (
    <Link to="/services" aria-label="All services" style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="26" height="26" viewBox="0 0 256 256" aria-hidden>
        <path
          d="M120,56v48a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40h48A16,16,0,0,1,120,56Zm80-16H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm-96,96H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm96,0H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Z"
          fill={dark ? '#fff' : 'var(--color-navy)'}
        />
      </svg>
    </Link>
  )
}

/* ---------- Numbers and bars ---------- */

/** Counts up to `value` when it comes into view. */
export function CountUp({ value, duration = 1.1, style }: { value: number; duration?: number; style?: CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(value)
  const started = useRef(false)
  useEffect(() => {
    if (!inView || reduce || started.current || value === 0) {
      setShown(value)
      return
    }
    started.current = true
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000))
      const eased = 1 - Math.pow(1 - t, 3)
      setShown(Math.round(value * eased))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    setShown(0)
    frame = requestAnimationFrame(tick)
    // Make sure the final value always lands, even if frames are throttled.
    const done = window.setTimeout(() => setShown(value), duration * 1000 + 50)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(done)
      setShown(value)
    }
  }, [inView, value, duration, reduce])
  return (
    <span ref={ref} style={style}>
      {shown.toLocaleString('en-IN')}
    </span>
  )
}

/** Thick rounded progress bar that fills when it comes into view. */
export function Bar({
  value,
  track = 'var(--color-sky-pale)',
  fill = 'var(--color-navy)',
  height = 10,
  delay = 0.1,
}: {
  value: number // 0..1
  track?: string
  fill?: string
  height?: number
  delay?: number
}) {
  return (
    <div style={{ width: '100%', height, borderRadius: height / 2, background: track, overflow: 'hidden' }}>
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease, delay }}
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: '100%', borderRadius: height / 2, background: fill, originX: 0 }}
      />
    </div>
  )
}
