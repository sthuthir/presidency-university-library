import { AnimatePresence, motion, useReducedMotion, useTime, useTransform, type MotionValue } from 'motion/react'
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { TabBar } from '../../components/TabBar'
import { useToast } from '../../components/Toast'
import { Cover, CountUp, ease, Icon, PillButton, Screen, Section } from '../../components/ui'
import { getBook, type Book } from '../../data/books'
import { useStore } from '../../data/store'
import { asset, brand, type IconName } from '../../lib/asset'
import { ArrowCircle, Keyframes } from './parts'
import { faceOffs, heroShelves, journals, libraryClosed, tabs, type ExploreTab } from './data'

type Bg = 'navy' | 'white' | 'orange' | 'sky'
type Block = { key: string; bg: Bg; render: () => ReactNode }

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const tab = (tabs.find((t) => t.id === params.get('tab'))?.id ?? 'for-you') as ExploreTab
  const night = libraryClosed() || params.has('night')

  const setTab = (t: ExploreTab) => {
    const next = new URLSearchParams(params)
    if (t === 'for-you') next.delete('tab')
    else next.set('tab', t)
    setParams(next, { replace: true })
  }
  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const blocks: Record<string, Block> = {
    shelf: { key: 'shelf', bg: 'white', render: () => <NewOnShelf /> },
    rabbit: { key: 'rabbit', bg: 'orange', render: () => <RabbitHoleTeaser /> },
    faceoff: { key: 'faceoff', bg: 'white', render: () => <FaceOff /> },
    pick: { key: 'pick', bg: 'navy', render: () => <LibrarysPick /> },
    borrowed: { key: 'borrowed', bg: 'white', render: () => <MostBorrowed /> },
    subjects: { key: 'subjects', bg: 'orange', render: () => <Subjects /> },
    sunrise: { key: 'sunrise', bg: 'navy', render: () => <CollectionSunrise /> },
    browse: {
      key: 'browse',
      bg: 'white',
      render: () => (
        <Browse
          onTop={toTop}
          onEResources={() => {
            setTab('digital')
            toTop()
          }}
        />
      ),
    },
  }
  const order: Record<ExploreTab, string[]> = {
    'for-you': ['shelf', 'rabbit', 'faceoff', 'pick', 'borrowed', 'subjects', 'sunrise', 'browse'],
    print: ['shelf', 'pick', 'borrowed', 'sunrise', 'browse'],
    digital: ['rabbit', 'browse'],
    journals: ['browse'],
  }

  let prev: Bg = 'navy'
  const stack = order[tab].map((k) => {
    const b = blocks[k]
    const under = prev
    prev = b.bg
    return { ...b, under }
  })

  return (
    <Screen bg="navy">
      <Keyframes />
      <Header tab={tab} onTab={setTab} />
      {night && <NightEntry />}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }}>
          {tab === 'journals' ? <JournalsHero /> : <HeroShelf tab={tab} />}
          {stack.map((b) => (
            <Section key={b.key} bg={b.bg} under={b.under} name={b.key} sheetStyle={sheetStyles[b.key]}>
              {b.render()}
            </Section>
          ))}
        </motion.div>
      </AnimatePresence>
      <TabBar />
    </Screen>
  )
}

const sheetStyles: Record<string, CSSProperties> = {
  shelf: { gap: 56, paddingBottom: 72 },
  rabbit: { gap: 40, paddingBottom: 64 },
  faceoff: { gap: 36, paddingBottom: 72 },
  pick: { gap: 0, paddingBottom: 90 },
  borrowed: { gap: 0 },
  subjects: { gap: 78, paddingBottom: 100 },
  sunrise: { gap: 0, paddingTop: 64, paddingBottom: 48 },
  browse: { gap: 0, paddingBottom: 40 },
}

/* ---------- Header and tabs ---------- */

function Header({ tab, onTab }: { tab: ExploreTab; onTab: (t: ExploreTab) => void }) {
  return (
    <header style={{ color: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 48, padding: '0 24px', marginTop: 20 }}>
        <h1 style={{ fontSize: 20, lineHeight: '24px', fontWeight: 500 }}>Explore</h1>
        <motion.div whileTap={{ scale: 0.96 }} transition={{ duration: 0.15 }}>
          <Link
            to="/chat"
            style={{ display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 18px 0 14px', borderRadius: 22, border: '1px solid #A9B8C6' }}
          >
            <img src={asset(brand.symbol)} alt="" width={29} height={21} />
            <span style={{ fontSize: 16, lineHeight: '20px' }}>Ask</span>
          </Link>
        </motion.div>
      </div>
      <div role="tablist" aria-label="What to explore" style={{ display: 'flex', justifyContent: 'space-between', padding: '28px 24px 0' }}>
        {tabs.map((t) => {
          const active = t.id === tab
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => onTab(t.id)}
              style={{
                position: 'relative',
                height: 36,
                display: 'flex',
                alignItems: 'flex-start',
                fontSize: 16,
                lineHeight: '20px',
                fontWeight: active ? 500 : 400,
                opacity: active ? 1 : 0.7,
                transition: 'opacity .2s',
              }}
            >
              <span>{t.label}</span>
              {active && (
                <motion.span
                  layoutId="explore-tab"
                  transition={{ duration: 0.4, ease }}
                  style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, background: 'var(--color-orange)' }}
                />
              )}
            </button>
          )
        })}
      </div>
    </header>
  )
}

function NightEntry() {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: 0.3 }} style={{ padding: '28px 24px 0' }}>
      <Link
        to="/egg/night"
        style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px 14px 14px', borderRadius: 24, border: '1px solid #A9B8C6', color: '#fff' }}
      >
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden style={{ flexShrink: 0 }}>
          <path d="M20 4A12 12 0 1 0 27 22A10 10 0 0 1 20 4Z" fill="#fff" />
          <circle cx="7" cy="7" r="1.4" fill="#fff" style={{ animation: 'ex-twinkle 2.4s ease-in-out infinite' }} />
          <circle cx="12" cy="3" r="1" fill="#fff" style={{ animation: 'ex-twinkle 3s ease-in-out infinite .8s' }} />
        </svg>
        <span style={{ flex: 1, fontSize: 16, lineHeight: '22px' }}>The library is closed. The Night Shelf is open.</span>
        <Icon name="wArrowRight" />
      </Link>
    </motion.div>
  )
}

/* ---------- Hero shelf (navy) ---------- */

function HeroShelf({ tab }: { tab: Exclude<ExploreTab, 'journals'> }) {
  const shelf = heroShelves[tab]
  const list = useMemo(() => shelf.ids.map((id) => getBook(id)).filter((b): b is Book => !!b), [shelf])
  const [i, setI] = useState(0)
  const n = list.length
  const shown = [0, 1, 2].map((k) => list[(i + k) % n])
  const current = shown[0]
  const next = () => setI((v) => (v + 1) % n)
  const prev = () => setI((v) => (v - 1 + n) % n)

  const note =
    shelf.note === 'digital'
      ? current.hasAudio
        ? 'Audiobook and e-book'
        : 'E-book, open now'
      : current.copiesIn === 0
        ? 'All copies are out'
        : `${current.copiesIn} ${current.copiesIn === 1 ? 'copy' : 'copies'} in`

  return (
    <section aria-label={shelf.title} style={{ padding: '48px 0 74px', overflow: 'clip', color: '#fff' }}>
      <h2 className="t-heading" style={{ padding: '0 24px', maxWidth: 390 }}>
        {shelf.title}
      </h2>
      <motion.div
        onPanEnd={(_, info) => {
          if (info.offset.x < -40) next()
          else if (info.offset.x > 40) prev()
        }}
        style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', gap: 24, height: 336, margin: '40px 0 0', paddingLeft: 24, touchAction: 'pan-y' }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((b, k) => {
            const big = k === 0
            return (
              <motion.div
                key={b.id}
                layout="position"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0, width: big ? 224 : 176, height: big ? 336 : 264 }}
                exit={{ opacity: 0, x: -60, transition: { duration: 0.35, ease } }}
                transition={{ duration: 0.6, ease }}
                style={{ flexShrink: 0 }}
              >
                <Link to={`/book/${b.id}`} tabIndex={big ? 0 : -1} aria-hidden={big ? undefined : true} style={{ display: 'block', width: '100%', height: '100%' }}>
                  <img
                    src={asset(b.cover)}
                    alt={big ? `${b.title} by ${b.author}` : ''}
                    draggable={false}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: big ? 22 : 20, display: 'block', background: 'var(--color-navy-line)' }}
                  />
                </Link>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </motion.div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, padding: '28px 24px 0' }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease }}
            style={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: 250 }}
          >
            <Link to={`/book/${current.id}`} style={{ fontSize: 22, lineHeight: '28px', fontWeight: 500 }}>
              {current.title}
            </Link>
            <span style={{ fontSize: 16, lineHeight: '22px' }}>{note}</span>
          </motion.div>
        </AnimatePresence>
        <motion.button
          type="button"
          onClick={next}
          aria-label="Next book"
          whileTap={{ scale: 0.94 }}
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.2, ease }}
          style={{ width: 56, height: 56, borderRadius: 28, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
        >
          <Icon name="nArrowRight" />
        </motion.button>
      </div>
    </section>
  )
}

function JournalsHero() {
  return (
    <section aria-label="Journals" style={{ padding: '48px 24px 74px', color: '#fff', display: 'flex', flexDirection: 'column', gap: 28 }}>
      <h2 className="t-heading">Journals you can read today</h2>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
        <span style={{ fontSize: 76, lineHeight: '76px', letterSpacing: '-0.02em', flexShrink: 0, whiteSpace: 'nowrap', overflowWrap: 'normal' }}>
          <CountUp value={155} />
        </span>
        <span className="t-body" style={{ paddingBottom: 8 }}>
          print journals, plus 17 databases online
        </span>
      </div>
      <div className="row-list" style={{ borderColor: 'var(--color-navy-line)' }}>
        {journals.map((j) => (
          <Link key={j.name} to={`/search?q=${encodeURIComponent(j.name)}`} className="row" style={{ padding: '14px 0' }}>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span className="t-body">{j.name}</span>
              <span className="t-small t-sky">{j.access}</span>
            </span>
            <Icon name="wArrowRight" />
          </Link>
        ))}
      </div>
    </section>
  )
}

/* ---------- New on the shelf: spines ---------- */

type Spine = { label: string; to: string; bg: string; color: string; height: number; radius: string; mark: ReactNode }

const spines: Spine[] = [
  {
    label: 'In the Rear-View Mirror',
    to: '/search?q=In%20the%20Rear-View%20Mirror',
    bg: 'var(--color-sky)',
    color: 'var(--color-navy)',
    height: 262,
    radius: '27px 27px 0 0',
    mark: <span style={{ width: 22, height: 22, borderRadius: 11, background: 'var(--color-navy)' }} />,
  },
  {
    label: 'Ignited Minds',
    to: '/book/ignited-minds',
    bg: 'var(--color-navy)',
    color: '#fff',
    height: 198,
    radius: '0',
    mark: <span style={{ width: 24, height: 12, borderRadius: '12px 12px 0 0', background: 'var(--color-orange)' }} />,
  },
  {
    label: 'Wings of Fire',
    to: '/book/wings-of-fire',
    bg: 'var(--color-orange)',
    color: '#000',
    height: 226,
    radius: '0 54px 0 0',
    mark: <span style={{ width: 20, height: 20, background: 'var(--color-navy)', translate: '-8px 0' }} />,
  },
]

const verticalText: CSSProperties = { writingMode: 'vertical-rl', rotate: '180deg', whiteSpace: 'pre', fontSize: 16, lineHeight: '20px' }

function NewOnShelf() {
  const spineIn = {
    hidden: { y: '105%' },
    show: (k: number) => ({ y: 0, transition: { duration: 0.8, ease, delay: 0.1 + k * 0.09 } }),
  }
  return (
    <>
      <h2 className="t-heading">New on the shelf</h2>
      <div>
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '0px 0px -60px 0px' }}
          style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 268, clipPath: 'inset(-80px -80px 0 -80px)' }}
        >
          {spines.map((s, k) => (
            <motion.div key={s.label} custom={k} variants={spineIn} whileHover={{ y: -8 }} whileTap={{ y: -4 }}>
              <Link
                to={s.to}
                aria-label={s.label}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: 54,
                  height: s.height,
                  padding: '16px 0',
                  background: s.bg,
                  color: s.color,
                  borderRadius: s.radius,
                }}
              >
                {s.mark}
                <span style={verticalText}>{s.label}</span>
              </Link>
            </motion.div>
          ))}
          <motion.div custom={spines.length} variants={spineIn} style={{ marginLeft: 6 }}>
            <Link
              to="/egg/spine"
              aria-label="A loose book that says Do Not Pull"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 50,
                height: 204,
                background: '#fff',
                border: '1.5px solid var(--color-navy)',
                color: 'var(--color-navy)',
                rotate: '11deg',
                animation: 'ex-wiggle 3.2s ease-in-out 1.6s infinite',
              }}
            >
              <span style={verticalText}>Do Not Pull</span>
            </Link>
          </motion.div>
        </motion.div>
        <div style={{ height: 2, background: 'var(--color-navy)' }} />
      </div>
    </>
  )
}

/* ---------- One Big Question (orange) ---------- */

const rings: [number, number, number][] = [
  [171, 171, 170],
  [176, 175, 154],
  [181, 179, 138],
  [186, 183, 122],
  [191, 187, 106],
  [196, 191, 90],
  [201, 195, 74],
  [206, 199, 58],
  [211, 203, 42],
  [216, 207, 26],
]

function RabbitHoleTeaser() {
  return (
    <>
      <svg viewBox="0 0 342 342" width="100%" style={{ maxWidth: 342, aspectRatio: '1', display: 'block', overflow: 'visible' }} aria-hidden>
        {rings.map(([cx, cy, r], k) => (
          <circle
            key={r}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="#000"
            strokeWidth={1.5}
            style={{
              transformBox: 'view-box',
              transformOrigin: '220px 210px',
              animation: `ex-pulse 4.8s ease-in-out ${-((rings.length - k) * 0.32).toFixed(2)}s infinite`,
            }}
          />
        ))}
        <circle cx={220} cy={210} r={14} fill="#0D3050" style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: 'ex-dot 2.4s ease-in-out infinite' }} />
      </svg>
      <h2 className="t-title" style={{ color: '#000' }}>
        Why do
        <br />
        we dream?
      </h2>
      <motion.div whileTap={{ scale: 0.97 }} whileHover={{ scale: 1.02 }} transition={{ duration: 0.2, ease }} style={{ alignSelf: 'flex-start' }}>
        <Link
          to="/rabbit-hole/dreams"
          style={{ display: 'flex', alignItems: 'center', gap: 16, height: 56, padding: '0 18px 0 24px', borderRadius: 28, background: 'var(--color-navy)', color: '#fff' }}
        >
          <span style={{ fontSize: 18, lineHeight: '24px', fontWeight: 500 }}>Dive in</span>
          <Icon name="wArrowRight" />
        </Link>
      </motion.div>
    </>
  )
}

/* ---------- Book Face-off (white) ---------- */

function FaceOff() {
  const { extra, setExtra } = useStore()
  const toast = useToast()
  const [pair, setPair] = useState(() => Number(extra['faceoff:pair'] ?? 0) % faceOffs.length)
  const [a, b] = faceOffs[pair]
  const pairKey = `faceoff:${a}-${b}`
  const picked = (extra[pairKey] as string | undefined) ?? null
  const choice = picked ? getBook(picked) : undefined

  const pick = (id: string) => {
    setExtra(pairKey, id)
    if (!picked) toast('Noted. We’ll show you more like it.')
  }
  const another = () => {
    const nextPair = (pair + 1) % faceOffs.length
    setPair(nextPair)
    setExtra('faceoff:pair', nextPair)
  }

  return (
    <>
      <h2 className="t-heading">
        Which would you
        <br />
        open first?
      </h2>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pair}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.35, ease }}
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[a, b].map((id) => {
              const book = getBook(id)!
              const state = picked === null ? 'idle' : picked === id ? 'chosen' : 'other'
              return (
                <motion.button
                  key={id}
                  type="button"
                  onClick={() => pick(id)}
                  aria-pressed={picked === id}
                  aria-label={`${book.title} by ${book.author}`}
                  animate={{ scale: state === 'chosen' ? 1.03 : state === 'other' ? 0.95 : 1, opacity: state === 'other' ? 0.4 : 1 }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.4, ease }}
                  style={{ display: 'block', borderRadius: 20, outline: state === 'chosen' ? '3px solid var(--color-orange)' : 'none', outlineOffset: 4 }}
                >
                  <img src={asset(book.cover)} alt="" style={{ display: 'block', width: '100%', aspectRatio: '163 / 248', objectFit: 'cover', borderRadius: 20 }} />
                </motion.button>
              )
            })}
            <motion.div
              aria-hidden
              animate={{ scale: picked ? 0 : 1, opacity: picked ? 0 : 1 }}
              transition={{ duration: 0.3, ease }}
              style={{
                position: 'absolute',
                left: 'calc(50% - 30px)',
                top: 'calc(50% - 30px)',
                width: 60,
                height: 60,
                borderRadius: 30,
                background: 'var(--color-orange)',
                color: '#000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
                lineHeight: '24px',
                fontWeight: 500,
                pointerEvents: 'none',
              }}
            >
              or
            </motion.div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[a, b].map((id) => (
              <span key={id} style={{ fontSize: 20, lineHeight: '24px', fontWeight: 500 }}>
                {getBook(id)!.title}
              </span>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
      <AnimatePresence initial={false}>
        {choice && (
          <motion.div
            key={choice.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.45, ease }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <p style={{ fontSize: 22, lineHeight: '28px', fontWeight: 500 }}>{choice.title} it is.</p>
                <p className="t-body">{choice.blurb} We’ll show you more like it.</p>
              </div>
              <PillButton tone="navy" to={`/book/${choice.id}`}>
                Open {choice.title}
              </PillButton>
              <button type="button" onClick={another} className="link" style={{ alignSelf: 'flex-start', height: 44, fontSize: 18 }}>
                Ask me another
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/* ---------- Library's Pick (navy) ---------- */

function LibrarysPick() {
  const book = getBook('monk-ferrari')!
  return (
    <>
      <h2 className="t-heading">Library's Pick</h2>
      <div style={{ position: 'relative', height: 358, marginTop: 0 }}>
        <div style={{ position: 'absolute', left: '50%', bottom: 1, width: 280, height: 140, marginLeft: -140, overflow: 'hidden' }}>
          <motion.div
            initial={{ y: 90 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease, delay: 0.15 }}
            style={{ width: 280, height: 140, borderRadius: '140px 140px 0 0', background: 'var(--color-orange)' }}
          />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 1, background: '#fff' }} />
        <div style={{ position: 'absolute', left: '50%', top: 40, marginLeft: -90 }}>
          <Cover bookId={book.id} width={180} height={287} radius={16} link />
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginTop: 34 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Link to={`/book/${book.id}`} style={{ fontSize: 22, lineHeight: '28px', fontWeight: 500, maxWidth: 270 }}>
            The Monk Who Sold
            <br />
            His Ferrari
          </Link>
          <p style={{ fontSize: 16, lineHeight: '24px', maxWidth: 250 }}>
            A lawyer trades a hectic
            <br />
            career for wisdom.
          </p>
        </div>
        <ArrowCircle to={`/book/${book.id}`} label={`View ${book.title}`} />
      </div>
    </>
  )
}

/* ---------- Most borrowed (white) ---------- */

const borrowed: { title: string; to: string; cover: ReactNode }[] = [
  {
    title: 'Introduction to Matrix Theory',
    to: '/search?q=Matrix%20Theory',
    cover: <img src={asset('55CSNRSCEJEZMFTFK3RJMWN3W0.svg')} alt="" width={76} height={114} style={{ borderRadius: 14, display: 'block' }} />,
  },
  {
    title: 'Highway Engineering',
    to: '/search?q=Highway%20Engineering',
    cover: <img src={asset('5DYKXG48FRQZVCBB2KZ9CZ0NSE.svg')} alt="" width={76} height={114} style={{ borderRadius: 14, display: 'block' }} />,
  },
  { title: 'Computer Networks', to: '/book/computer-networks', cover: <Cover bookId="computer-networks" width={76} height={114} radius={14} /> },
]

function MostBorrowed() {
  return (
    <>
      <h2 className="t-heading" style={{ paddingBottom: 28 }}>
        Most borrowed
      </h2>
      {borrowed.map((b, k) => (
        <motion.div key={b.title} whileHover={{ x: 4 }} transition={{ duration: 0.25, ease }}>
          <Link
            to={b.to}
            style={{ display: 'flex', alignItems: 'center', gap: 16, height: 156, borderTop: '1px solid var(--color-line)' }}
          >
            <span style={{ width: 56, flexShrink: 0, fontSize: 72, lineHeight: '72px' }}>{k + 1}</span>
            <span style={{ flex: 1, fontSize: 20, lineHeight: '26px', fontWeight: 500, maxWidth: 160 }}>{b.title}</span>
            <span style={{ marginLeft: 'auto' }}>{b.cover}</span>
          </Link>
        </motion.div>
      ))}
    </>
  )
}

/* ---------- Knowledge Map: orbits (orange) ---------- */

const C = 171 // orbit centre inside the 342px box

/** Moves its children around the orbit centre by `angle` (radians), keeping text upright. */
function Orbiting({ angle, ax, ay, children }: { angle: MotionValue<number>; ax: number; ay: number; children: ReactNode }) {
  const dx = ax - C
  const dy = ay - C
  const x = useTransform(angle, (a) => dx * Math.cos(a) - dy * Math.sin(a) - dx)
  const y = useTransform(angle, (a) => dx * Math.sin(a) + dy * Math.cos(a) - dy)
  return <motion.div style={{ position: 'absolute', inset: 0, x, y, pointerEvents: 'none' }}>{children}</motion.div>
}

function SubjectLink({ to, left, top, children, light }: { to: string; left: number; top: number; children: ReactNode; light?: boolean }) {
  return (
    <Link
      to={to}
      style={{
        position: 'absolute',
        left: left - 8,
        top: top - 10,
        padding: '10px 8px',
        fontSize: 16,
        lineHeight: '24px',
        color: light ? '#fff' : '#000',
        pointerEvents: 'auto',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </Link>
  )
}

function Subjects() {
  const reduce = useReducedMotion()
  const time = useTime()
  const inner = useTransform(time, (t) => (reduce ? 0 : Math.sin(t / 3400) * 0.16))
  const outer = useTransform(time, (t) => (reduce ? 0 : Math.sin(t / 4600 + 1.2) * -0.1))
  return (
    <>
      <h2 className="t-heading" style={{ color: '#000' }}>
        Wander between subjects
      </h2>
      <div style={{ position: 'relative', width: 342, height: 342, margin: '0 auto', maxWidth: '100%' }}>
        <svg width="342" height="342" viewBox="0 0 342 342" aria-hidden style={{ position: 'absolute', inset: 0 }}>
          <g stroke="#000" strokeWidth="1.5" fill="none">
            <circle cx={C} cy={C} r="104" />
            <circle cx={C} cy={C} r="160" />
          </g>
          <circle cx={C} cy={C} r="56" fill="#0D3050" />
        </svg>
        <SubjectLink to="/search?q=Psychology" left={115} top={159} light>
          <span style={{ display: 'block', width: 112, textAlign: 'center' }}>Psychology</span>
        </SubjectLink>
        <Orbiting angle={inner} ax={97.5} ay={97.5}>
          <svg width="342" height="342" aria-hidden style={{ position: 'absolute', inset: 0 }}>
            <circle cx="97.5" cy="97.5" r="14" fill="#fff" />
          </svg>
          <SubjectLink to="/search?q=Biology" left={126} top={81}>
            Biology
          </SubjectLink>
        </Orbiting>
        <Orbiting angle={inner} ax={238} ay={252}>
          <svg width="342" height="342" aria-hidden style={{ position: 'absolute', inset: 0 }}>
            <path d="M238 234L254 262H222Z" fill="#000" />
          </svg>
          <SubjectLink to="/rabbit-hole/dreams" left={212} top={272}>
            Dreams
          </SubjectLink>
        </Orbiting>
        <Orbiting angle={outer} ax={269} ay={45}>
          <svg width="342" height="342" aria-hidden style={{ position: 'absolute', inset: 0 }}>
            <rect x="256" y="32" width="26" height="26" fill="#0D3050" />
          </svg>
          <SubjectLink to="/search?q=Medicine" left={172} top={33}>
            Medicine
          </SubjectLink>
        </Orbiting>
        <Orbiting angle={outer} ax={62} ay={300}>
          <svg width="342" height="342" aria-hidden style={{ position: 'absolute', inset: 0 }}>
            <path d="M52 310V278A32 32 0 0 1 84 310Z" fill="#fff" />
          </svg>
          <SubjectLink to="/search?q=Economics" left={94} top={278}>
            Economics
          </SubjectLink>
        </Orbiting>
      </div>
    </>
  )
}

/* ---------- The Big Number: collection sunrise (navy) ---------- */

const RAYS = (() => {
  const total = 73 // 64 rays of books (63,574) + 9 rays of bound volumes (8,980)
  return Array.from({ length: total }, (_, i) => {
    const a = Math.PI - (i * Math.PI) / (total - 1)
    const white = i < 64
    const frac = i === 63 ? 0.574 : i === 72 ? 0.98 : 1
    const r0 = 88
    const r1 = r0 + 82 * frac
    const p = (r: number) => `${(171 + r * Math.cos(a)).toFixed(1)} ${(174 - r * Math.sin(a)).toFixed(1)}`
    return { d: `M${p(r0)}L${p(r1)}`, color: white ? '#FFFFFF' : '#A8D4F5' }
  })
})()

const stats: [string, number][] = [
  ['Bound volumes', 8980],
  ['Print journals', 155],
  ['Magazines', 38],
  ['Databases', 17],
  ['Newspapers', 17],
]

function CollectionSunrise() {
  return (
    <>
      <motion.svg
        viewBox="0 0 342 226"
        width="100%"
        style={{ maxWidth: 342, display: 'block', overflow: 'visible' }}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '0px 0px -80px 0px' }}
        role="img"
        aria-label="A sunrise of 73 rays. Each ray is 1,000 items: 64 white rays for books and 9 blue rays for bound volumes."
      >
        <defs>
          <clipPath id="ex-horizon">
            <rect x="0" y="0" width="342" height="174" />
          </clipPath>
        </defs>
        <g strokeWidth="1.75" strokeLinecap="round" fill="none">
          {RAYS.map((r, i) => (
            <motion.path
              key={i}
              d={r.d}
              stroke={r.color}
              variants={{ hidden: { pathLength: 0, opacity: 0 }, show: { pathLength: 1, opacity: 1, transition: { duration: 0.45, ease, delay: 0.1 + i * 0.006 } } }}
            />
          ))}
        </g>
        <g clipPath="url(#ex-horizon)">
          <motion.path
            d="M101 174A70 70 0 0 1 241 174Z"
            fill="#EE7D23"
            variants={{ hidden: { y: 72 }, show: { y: 0, transition: { duration: 0.9, ease } } }}
          />
        </g>
        <motion.path
          d="M101 188H241M117 201H225M135 214H207"
          stroke="#EE7D23"
          strokeWidth="1.75"
          strokeLinecap="round"
          variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.6, delay: 0.5 } } }}
        />
      </motion.svg>
      <div style={{ paddingTop: 36, fontSize: 76, lineHeight: '76px', letterSpacing: '-0.02em' }}>
        <CountUp value={63574} duration={1.2} />
      </div>
      <h2 className="t-heading">books, all yours to open</h2>
      <p style={{ padding: '14px 0 36px', fontSize: 16, lineHeight: '24px' }}>
        Each ray is 1,000 items. White rays are books.
        <br />
        Blue rays are bound volumes.
      </p>
      <div>
        {stats.map(([label, value]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56, borderTop: '1px solid #3D5A75', fontSize: 18, lineHeight: '24px' }}>
            <span>{label}</span>
            <CountUp value={value} duration={0.9} />
          </div>
        ))}
      </div>
    </>
  )
}

/* ---------- Newsletter and browse (white) ---------- */

function BrowseRow({ label, icon, to, onClick }: { label: string; icon: IconName; to?: string; onClick?: () => void }) {
  const style: CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', height: 72, fontSize: 20, lineHeight: '26px' }
  const inner = (
    <>
      <span>{label}</span>
      <Icon name={icon} />
    </>
  )
  return (
    <motion.div whileHover={{ x: 4 }} transition={{ duration: 0.25, ease }} style={{ borderTop: '1px solid var(--color-line)' }}>
      {to ? (
        <Link to={to} style={style}>
          {inner}
        </Link>
      ) : (
        <button type="button" onClick={onClick} style={style}>
          {inner}
        </button>
      )}
    </motion.div>
  )
}

function Browse({ onTop, onEResources }: { onTop: () => void; onEResources: () => void }) {
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, paddingBottom: 56 }}>
        <svg width="104" height="156" viewBox="0 0 80 120" aria-hidden style={{ borderRadius: 18, flexShrink: 0 }}>
          <rect width="80" height="120" fill="#DDEBF7" />
          <circle cx="40" cy="38" r="12" fill="#EE7D23" />
          <path d="M10 56V90H39.5A29 34 0 0 0 10 56Z" fill="#0D3050" />
          <path d="M70 56V90H40.5A29 34 0 0 1 70 56Z" fill="#2F78BD" />
          <path d="M10 98H70M20 106H60" stroke="#0D3050" strokeWidth="1.5" />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 style={{ fontSize: 24, lineHeight: '30px', fontWeight: 500 }}>
            Gyan Chetna
            <br />
            newsletter
          </h2>
          <Link to="/services" style={{ display: 'flex', alignItems: 'center', height: 44, fontSize: 16, lineHeight: '26px', textDecoration: 'underline', textUnderlineOffset: 3 }}>
            Read this issue
          </Link>
        </div>
      </div>
      <BrowseRow label="All subjects" icon="nBooks" to="/services" />
      <BrowseRow label="Topics and tags" icon="nArticle" to="/search" />
      <BrowseRow label="E-resources" icon="nGlobe" onClick={onEResources} />
      <div style={{ borderBottom: '1px solid var(--color-line)' }}>
        <BrowseRow label="Back to top" icon="nArrowUp" onClick={onTop} />
      </div>
    </>
  )
}
