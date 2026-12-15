import { motion } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { useToast } from '../../components/Toast'
import { ease, PillButton, Screen } from '../../components/ui'
import { useStore, type EggId } from '../../data/store'
import { Keyframes } from './parts'

type Egg = {
  bg: 'orange' | 'navy'
  art: ReactNode
  align: 'end' | 'center'
  title: [string, string]
  text: string
  primary: { label: string; to: string; tone: 'navy' | 'orange' }
  secondary: { label: string; to: string }
}

const eggs: Record<Exclude<EggId, '42'>, Egg> = {
  rabbit: {
    bg: 'orange',
    art: <RabbitArt />,
    align: 'end',
    title: ['You followed', 'the rabbit'],
    text: 'It went from dreams to mushrooms.',
    primary: { label: 'Open Entangled Life', to: '/book/entangled-life', tone: 'navy' },
    secondary: { label: 'Climb back out', to: '/rabbit-hole/dreams' },
  },
  spine: {
    bg: 'navy',
    art: <ArchesArt />,
    align: 'end',
    title: ['You pulled it', 'anyway'],
    text: 'Behind it: secret rooms and hidden cities.',
    primary: { label: 'Step inside', to: '/rabbit-hole/hidden-cities', tone: 'orange' },
    secondary: { label: 'Put the book back', to: '/explore' },
  },
  night: {
    bg: 'navy',
    art: <NightArt />,
    align: 'end',
    title: ['The library sleeps.', "This shelf doesn't."],
    text: 'The Night Shelf disappears at 8 am.',
    primary: { label: 'Browse the Night Shelf', to: '/rabbit-hole/night-shelf', tone: 'navy' },
    secondary: { label: 'Back to Explore', to: '/explore' },
  },
  'shelf-zero': {
    bg: 'orange',
    art: <ZeroArt />,
    align: 'center',
    title: ['You found', 'Shelf Zero'],
    text: "It isn't on any map. Its trail opens only here.",
    primary: { label: 'Open the secret trail', to: '/rabbit-hole/shelf-zero', tone: 'navy' },
    secondary: { label: 'Leave it hidden', to: '/' },
  },
}

const keyframes = `
@keyframes egg-twinkle { 0%, 100% { opacity: 1 } 50% { opacity: .2 } }
@keyframes egg-ears { 0%, 80%, 100% { transform: rotate(0) } 85% { transform: rotate(-5deg) } 90% { transform: rotate(3deg) } }
@keyframes egg-tail { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.08) } }
@keyframes egg-spin { to { transform: rotate(360deg) } }
@keyframes egg-glow { 0%, 100% { opacity: 1 } 50% { opacity: .75 } }
`

export default function EasterEgg() {
  const { id } = useParams()
  const egg = id && id in eggs ? eggs[id as keyof typeof eggs] : undefined
  const { finds, addFind } = useStore()
  const toast = useToast()
  const done = useRef(false)

  useEffect(() => {
    if (!egg || done.current) return
    done.current = true
    const isNew = !finds.includes(id as EggId)
    addFind(id as EggId)
    if (isNew) toast('A new find. It’s saved in your profile.')
  }, [egg, id, finds, addFind, toast])

  if (!egg) return <Navigate to="/explore" replace />

  return (
    <Screen bg={egg.bg} style={{ minHeight: '100dvh' }}>
      <Keyframes css={keyframes} />
      <div style={{ flex: 1, display: 'flex', alignItems: egg.align === 'end' ? 'flex-end' : 'center', paddingTop: egg.align === 'center' ? 20 : 40, minHeight: 360 }}>
        {egg.art}
      </div>
      <section
        aria-labelledby="egg-title"
        style={{ background: '#fff', color: 'var(--color-navy)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 40, minHeight: 364, padding: '32px 24px 48px' }}
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.35 }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <h1 id="egg-title" style={{ fontSize: 32, lineHeight: '38px', fontWeight: 500, letterSpacing: '-0.02em' }}>
            {egg.title[0]}
            <br />
            {egg.title[1]}
          </h1>
          <p style={{ fontSize: 18, lineHeight: '26px' }}>{egg.text}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.5 }}
          style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
        >
          <PillButton tone={egg.primary.tone} to={egg.primary.to}>
            {egg.primary.label}
          </PillButton>
          <PillButton tone="outline-navy" to={egg.secondary.to} arrow={false} style={{ boxShadow: 'inset 0 0 0 1px var(--color-navy)' }}>
            {egg.secondary.label}
          </PillButton>
        </motion.div>
      </section>
    </Screen>
  )
}

/* ---------- Illustrations (redrawn from the Paper SVGs so they can move) ---------- */

const artStyle = { display: 'block', width: '100%', height: 'auto' } as const

function RabbitArt() {
  return (
    <svg viewBox="0 0 390 420" style={artStyle} role="img" aria-label="A navy rabbit with a white tail">
      <motion.g initial={{ y: 160 }} animate={{ y: [160, -14, 0] }} transition={{ duration: 0.9, ease, times: [0, 0.6, 1], delay: 0.1 }}>
        <g fill="#0D3050">
          <g style={{ transformBox: 'fill-box', transformOrigin: '50% 100%', animation: 'egg-ears 3.6s ease-in-out 1.2s infinite' }}>
            <rect x="92" y="70" width="38" height="170" rx="19" transform="rotate(-8 111 155)" />
            <rect x="142" y="60" width="38" height="180" rx="19" transform="rotate(10 161 150)" />
          </g>
          <circle cx="130" cy="278" r="76" />
          <path d="M78 420A136 136 0 0 1 350 420Z" />
        </g>
        <circle cx="348" cy="372" r="30" fill="#FFFFFF" style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: 'egg-tail 2.2s ease-in-out infinite' }} />
        <circle cx="104" cy="266" r="8" fill="#FFFFFF" />
        <circle cx="56" cy="290" r="7" fill="#000000" />
      </motion.g>
    </svg>
  )
}

function ArchesArt() {
  const arches = [165, 147, 129, 111, 93, 75, 57, 39]
  return (
    <svg viewBox="0 0 390 420" style={artStyle} role="img" aria-label="Arches leading to an orange doorway">
      {arches.map((r, k) => {
        const x0 = 195 - r
        const x1 = 195 + r
        const top = 175 + k * 16
        return (
          <motion.path
            key={r}
            d={`M${x0} 420V${top}A${r} ${r} 0 0 1 ${x1} ${top}V420`}
            stroke="#FFFFFF"
            strokeWidth="1.5"
            fill="none"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease, delay: 0.05 + (arches.length - k) * 0.06 }}
          />
        )
      })}
      <motion.path
        d="M171 420V304A24 24 0 0 1 219 304V420Z"
        fill="#EE7D23"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.7, ease, delay: 0.55 }}
        style={{ transformBox: 'fill-box', transformOrigin: '50% 100%', animation: 'egg-glow 2.8s ease-in-out 1.4s infinite' }}
      />
    </svg>
  )
}

function NightArt() {
  const stars: [number, number, number][] = [
    [40, 70, 2.5],
    [96, 36, 2],
    [150, 104, 3],
    [60, 150, 2],
    [330, 190, 2.5],
    [205, 60, 2],
    [350, 40, 3],
    [120, 190, 2],
    [24, 220, 2.5],
  ]
  return (
    <svg viewBox="0 0 390 420" style={artStyle} role="img" aria-label="A crescent moon and stars over a row of library buildings">
      {stars.map(([cx, cy, r], k) => (
        <circle key={k} cx={cx} cy={cy} r={r} fill="#FFFFFF" style={{ animation: `egg-twinkle ${2 + (k % 3) * 0.7}s ease-in-out ${k * 0.35}s infinite` }} />
      ))}
      <motion.path
        d="M286 48A78 78 0 1 0 330 172A66 66 0 0 1 286 48Z"
        fill="#FFFFFF"
        initial={{ opacity: 0, y: 24, rotate: -10 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.9, ease, delay: 0.1 }}
      />
      <motion.g initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.3 }}>
        <g stroke="#FFFFFF" strokeWidth="1.5" fill="none">
          <path d="M24 420V290A26 26 0 0 1 76 290V420M86 420V310H128V420M138 420V262H190V420M256 420V300A56 56 0 0 1 312 356V420M256 420V300M322 420V286H366V420" />
          <path d="M0 419H390" />
          <path d="M152 282H176M152 292H176" />
        </g>
        <path d="M200 420V324H246V420Z" fill="#EE7D23" style={{ animation: 'egg-glow 3s ease-in-out 1s infinite' }} />
        <circle cx="107" cy="330" r="7" fill="#FFFFFF" />
        <path d="M334 304H354V324H334Z" fill="#A8D4F5" style={{ animation: 'egg-twinkle 4s ease-in-out 2s infinite' }} />
      </motion.g>
    </svg>
  )
}

function ZeroArt() {
  return (
    <svg viewBox="0 0 390 400" style={artStyle} role="img" aria-label="A navy ring with a blue arc, like a zero">
      <motion.circle
        cx="195"
        cy="206"
        r="136"
        stroke="#0D3050"
        strokeWidth="92"
        fill="none"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      />
      <g style={{ transformBox: 'view-box', transformOrigin: '195px 206px', animation: 'egg-spin 30s linear 1s infinite' }}>
        <motion.path
          d="M195 70A136 136 0 0 1 313 274"
          stroke="#2F78BD"
          strokeWidth="92"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease, delay: 0.3 }}
        />
      </g>
    </svg>
  )
}
