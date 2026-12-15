import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../../components/Toast'
import { CountUp, ease, Icon, Screen, Section } from '../../components/ui'
import { useStore } from '../../data/store'
import { asset, brand, icons } from '../../lib/asset'

/* ---------- Opening hours (sample: Monday to Saturday, 8 am to 8 pm; closed Sunday) ---------- */
const OPEN = 8
const CLOSE = 20

function hoursToday(now = new Date()) {
  const day = now.getDay()
  const h = now.getHours() + now.getMinutes() / 60
  const name = now.toLocaleDateString('en-IN', { weekday: 'long' })
  if (day === 0) return { open: false, heading: 'The library is closed today', today: `${name}: closed. Opens Monday at 8 am` }
  const today = `${name}: 8 am to 8 pm`
  if (h >= OPEN && h < CLOSE) return { open: true, heading: 'The library is open until 8 pm', today }
  if (h < OPEN) return { open: false, heading: 'The library opens at 8 am today', today }
  return { open: false, heading: `The library is closed. It opens ${day === 6 ? 'Monday' : 'tomorrow'} at 8 am`, today }
}

function useHours() {
  const [s, setS] = useState(() => hoursToday())
  useEffect(() => {
    const t = window.setInterval(() => setS(hoursToday()), 60_000)
    return () => window.clearInterval(t)
  }, [])
  return s
}

/* ---------- Rows ---------- */
type Tone = 'navy' | 'orange' | 'white'
type Item = { label: string; icon: string; to?: string; outside?: string; onClick?: () => void }

const ask = (q: string) => `/chat?q=${encodeURIComponent(q)}`

const lineColor: Record<Tone, string> = { navy: '#3D5A75', orange: '#000', white: 'var(--color-line)' }
const textColor: Record<Tone, string> = { navy: '#fff', orange: '#000', white: 'var(--color-navy)' }

function Rows({ items, tone }: { items: Item[]; tone: Tone }) {
  const toast = useToast()
  const reduce = useReducedMotion()
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, width: '100%' }}>
      {items.map((it, i) => {
        const inner = (
          <>
            <img src={asset(it.icon)} alt="" width={24} height={24} style={{ flexShrink: 0, display: 'block' }} />
            <span style={{ flex: 1 }}>{it.label}</span>
            {it.outside && (
              <span style={{ fontSize: 16, lineHeight: '20px', opacity: 0.7 }}>
                <span aria-hidden>↗</span>
                <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}> (outside service)</span>
              </span>
            )}
          </>
        )
        const style = {
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          height: 64,
          width: '100%',
          fontSize: 18,
          lineHeight: '24px',
          color: textColor[tone],
        } as const
        return (
          <motion.li
            key={it.label}
            initial={reduce ? false : { opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '0px 0px -20px 0px' }}
            transition={{ duration: 0.4, ease, delay: i * 0.03 }}
            whileTap={{ scale: 0.99 }}
            style={{ borderTop: `1px solid ${lineColor[tone]}`, borderBottom: i === items.length - 1 ? `1px solid ${lineColor[tone]}` : undefined }}
          >
            {it.to ? (
              it.to.startsWith('mailto:') ? (
                <a href={it.to} style={style}>
                  {inner}
                </a>
              ) : (
                <Link to={it.to} style={style}>
                  {inner}
                </Link>
              )
            ) : (
              <button type="button" style={style} onClick={it.onClick ?? (() => it.outside && toast(it.outside))}>
                {inner}
              </button>
            )}
          </motion.li>
        )
      })}
    </ul>
  )
}

const outside = (name: string) => `${name} is one of the library’s outside services. It isn’t connected in this demo.`

/* ---------- Borrowing rules as book spines ---------- */
const spines: [number, number, number, boolean][] = [
  [0, 0, 14, true],
  [21, 12, 10, false],
  [38, 4, 16, true],
  [61, 18, 12, false],
  [80, 0, 10, true],
  [97, 8, 16, false],
  [120, 14, 12, true],
  [139, 2, 14, false],
  [160, 16, 10, true],
  [177, 6, 16, false],
]

function Spines({ count }: { count: number }) {
  const reduce = useReducedMotion()
  return (
    <svg viewBox="0 0 200 64" width="200" height="64" aria-hidden style={{ flexShrink: 0, display: 'block' }}>
      {spines.slice(0, count).map(([x, y, w, orange], i) => (
        <motion.rect
          key={x}
          x={x}
          y={y}
          width={w}
          height={64 - y}
          rx={5}
          fill={orange ? '#EE7D23' : '#FFFFFF'}
          initial={reduce ? false : { y: 64, opacity: 0 }}
          whileInView={{ y, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease, delay: 0.1 + i * 0.05 }}
        />
      ))}
    </svg>
  )
}

const borrowing = [
  { who: 'UG and PG students', period: '14 days', books: 3, role: 'student' },
  { who: 'Research scholars', period: '1 month', books: 5, role: 'researcher' },
  { who: 'Faculty', period: '1 month', books: 10, role: 'faculty' },
  { who: 'Staff', period: '1 month', books: 2, role: 'staff' },
]

/* ---------- Install prompt (where the browser supports it) ---------- */
type InstallEvent = Event & { prompt: () => Promise<void> }

export default function Services() {
  const navigate = useNavigate()
  const toast = useToast()
  const hours = useHours()
  const { user } = useStore()
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null)

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setInstallEvent(e as InstallEvent)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  const find: Item[] = [
    { label: 'Search the catalogue', icon: '5ZK16TD2VMB718E01NDR9XRGBA.svg', to: '/search' },
    { label: 'Advanced search', icon: '59MG7TN7DRRD7F2B3QP82T1AVP.svg', to: '/search/advanced' },
    { label: 'Authors and subjects', icon: '0CEY5AAC6BVVCK8FVJNQC969G1.svg', to: '/search/advanced' },
    { label: 'All subjects', icon: '3HGGZV5ZA0HE75JV47KA2WGCXP.svg', to: '/explore' },
    { label: 'Topics and tags', icon: '130BRMHVSE7MT9PEQ981KTCDFC.svg', to: '/explore' },
    { label: 'Scan a shelf code', icon: '4GVMBD6K69C9FYGX8EDFJ02EKQ.svg', to: '/talking-shelf/rack-14' },
  ]
  const study: Item[] = [
    { label: 'Semester Kit', icon: icons.nCap, to: '/kit' },
    { label: 'Course reserves', icon: icons.nBookOpen, to: '/kit' },
    { label: 'Question papers', icon: icons.nArticle, outside: outside('The question paper archive') },
  ]
  const online: Item[] = [
    { label: 'E-resources', icon: icons.nGlobe, outside: outside('The e-resources portal') },
    { label: 'E-book search', icon: icons.nSearch, outside: outside('E-book search') },
    { label: 'Petroleum E-Books', icon: '0RMW5C3D7KGSEG1KZJD7E3PKP5.svg', outside: outside('The Petroleum E-Books collection') },
    { label: 'Remote access with Knimbus', icon: icons.nHouse, outside: outside('Knimbus remote access') },
    { label: 'Print journals', icon: '39PB5M9N9EAY823TG33HPWC3T8.svg', to: ask('Which print journals does the library take?') },
    { label: 'Research support', icon: '06WEC4TTK7SGGXXYTGMNH3Z97S.svg', to: ask('I need help with my research') },
    { label: 'IRINS faculty profiles', icon: '237VMVSHRJNN8DPDK1TKZPM188.svg', outside: outside('IRINS faculty profiles') },
  ]
  const account: Item[] = [
    { label: 'Your books and due dates', icon: icons.nHouse, to: '/' },
    { label: 'Fines and penalties', icon: icons.nClock, to: '/fines' },
    { label: 'Alerts', icon: icons.nBell, to: '/alerts' },
    { label: 'Profile, lists and interests', icon: icons.nBookmark, to: '/profile' },
    { label: 'Listen', icon: icons.nHeadphones, to: '/listen' },
  ]
  const library: Item[] = [
    { label: 'Libraries', icon: icons.nBooks, to: ask('Which libraries are on campus, and when are they open?') },
    { label: 'Calendar', icon: '0EJF88A8H70JCTDAX8BPXBY76H.svg', to: ask('What’s on the library calendar this month?') },
    { label: 'Announcements', icon: icons.nBell, to: '/alerts' },
    { label: 'Gyan Chetna newsletter', icon: '39PB5M9N9EAY823TG33HPWC3T8.svg', outside: outside('The Gyan Chetna newsletter') },
    { label: 'Take a tour', icon: '6YZN6FPWGHP3ZYC99M4CD5JY27.svg', to: ask('Give me a quick tour of the library app') },
    {
      label: 'Install the app',
      icon: '44957APG2NSABQR0A60DC6V0PF.svg',
      onClick: () => {
        if (installEvent) {
          installEvent.prompt().catch(() => {})
          setInstallEvent(null)
        } else {
          toast('Open your browser’s menu and choose Add to Home Screen.')
        }
      },
    },
    { label: 'Talk to a librarian', icon: '06WEC4TTK7SGGXXYTGMNH3Z97S.svg', to: ask('I’d like to talk to a librarian') },
  ]

  return (
    <Screen bg="navy">
      {/* ---------- Title and Find ---------- */}
      <div className="bg-navy" style={{ paddingBottom: 56 }}>
        <div style={{ height: 48, marginTop: 20, padding: '0 12px', display: 'flex', alignItems: 'center' }}>
          <button
            type="button"
            aria-label="Close"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
            style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="wXCircle" />
          </button>
        </div>
        <motion.h1
          className="t-title"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          style={{ padding: '28px 24px 44px', maxWidth: 290 }}
        >
          Everything in the library
        </motion.h1>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28, padding: '0 24px' }}>
          <h2 className="t-heading">Find</h2>
          <Rows items={find} tone="navy" />
        </div>
      </div>

      <Section bg="orange" under="navy" name="Study">
        <h2 className="t-heading">Study</h2>
        <Rows items={study} tone="orange" />
      </Section>

      <Section bg="white" under="orange" name="Online and research">
        <h2 className="t-heading">Online and research</h2>
        <Rows items={online} tone="white" />
      </Section>

      <Section bg="navy" under="white" name="How much you can borrow">
        <h2 className="t-heading" style={{ maxWidth: 220 }}>
          How much you can borrow
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
          {borrowing.map((b, i) => (
            <div
              key={b.who}
              style={{
                borderTop: '1px solid #3D5A75',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
                padding: i === borrowing.length - 1 ? '24px 0 0' : '24px 0',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 18, lineHeight: '24px' }}>
                <span>
                  {b.who}
                  {b.role === user.role && <span style={{ color: 'var(--color-sky)' }}>, like you</span>}
                </span>
                <span>{b.period}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                <Spines count={b.books} />
                <CountUp value={b.books} duration={0.8} style={{ fontSize: 64, lineHeight: '60px', letterSpacing: '-0.04em' }} />
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section bg="white" under="navy" name="Your account">
        <h2 className="t-heading">Your account</h2>
        <p className="t-body t-muted" style={{ marginTop: -12 }}>
          Your books are on Home. Lists, interests and settings are on your profile.
        </p>
        <Rows items={account} tone="white" />
      </Section>

      <Section bg="orange" under="white" name="Library and help">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 className="t-heading" style={{ maxWidth: 260 }}>
            {hours.heading}
          </h2>
          <p className="t-body" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ position: 'relative', width: 10, height: 10, flexShrink: 0 }} aria-hidden>
              <span
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 5,
                  background: hours.open ? 'var(--color-navy)' : 'transparent',
                  boxShadow: hours.open ? undefined : 'inset 0 0 0 1.5px #000',
                }}
              />
              {hours.open && (
                <motion.span
                  style={{ position: 'absolute', inset: 0, borderRadius: 5, background: 'var(--color-navy)' }}
                  animate={{ scale: [1, 2.4], opacity: [0.5, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                />
              )}
            </span>
            {hours.today}
          </p>
          <p className="t-small">Monday to Saturday, 8 am to 8 pm. Closed on Sunday.</p>
        </div>
        <Rows items={library} tone="orange" />
      </Section>

      <Section bg="navy" under="orange" name="About" sheetStyle={{ gap: 32, paddingBottom: 64 }}>
        <img src={asset(brand.logo)} alt="Presidency University" style={{ width: 300, maxWidth: '100%', height: 53, objectFit: 'contain', objectPosition: 'left center' }} />
        <p style={{ fontSize: 24, lineHeight: '30px', fontWeight: 500, maxWidth: 300 }}>Library and Knowledge Resource Center</p>
        <a
          href="mailto:library.services@presidencyuniversity.in"
          style={{ fontSize: 16, lineHeight: '24px', textDecoration: 'underline', textUnderlineOffset: 3, alignSelf: 'flex-start' }}
        >
          library.services@presidencyuniversity.in
        </a>
        <p style={{ fontSize: 16, lineHeight: '24px', maxWidth: 250 }}>© 2017 Presidency University. All rights reserved.</p>
      </Section>
    </Screen>
  )
}
