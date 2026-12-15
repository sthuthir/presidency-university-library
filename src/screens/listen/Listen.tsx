import { AnimatePresence, motion } from 'motion/react'
import { Fragment, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { TabBar } from '../../components/TabBar'
import { Cover, ease, Icon, PillButton, Screen, Section, ServicesButton } from '../../components/ui'
import { getBook } from '../../data/books'
import { useStore } from '../../data/store'
import { asset, brand } from '../../lib/asset'
import { audios, forYou, getAudio, shortListens } from './data'
import { listenKeyframes, Waveform } from './parts'

const playWhite = '1HHB7WHZ8PBCJBJMHQA12SX8RC.svg'

export default function Listen() {
  const { extra } = useStore()
  const current = getAudio(extra['listen:last'] as string | undefined) ?? audios[0]
  const stored = Number(extra[`listen:${current.id}`])
  const pos = Number.isFinite(stored) ? stored : current.start
  const unit = current.unit.charAt(0).toUpperCase() + current.unit.slice(1)

  return (
    <Screen bg="white">
      <style>{listenKeyframes}</style>

      {/* Keep listening (orange) */}
      <section aria-label="Keep listening" style={{ background: 'var(--color-orange)', color: '#000', paddingBottom: 56, overflow: 'clip' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 48, padding: '0 13px 0 24px', marginTop: 20 }}>
          <Link to="/chat" aria-label="Ask the library" style={{ position: 'relative', width: 48, height: 48, display: 'block' }}>
            <span style={{ position: 'absolute', inset: 0, borderRadius: 24, background: 'var(--color-navy)' }} />
            <img src={asset(brand.symbol)} alt="" width={32} height={23} style={{ position: 'absolute', left: 8, top: 12 }} />
            <span style={{ position: 'absolute', left: 37, top: -1, width: 12, height: 12, borderRadius: 6, background: '#fff' }} />
          </Link>
          <ServicesButton dark={false} />
        </div>
        <h1 className="t-title" style={{ padding: '28px 24px 0', maxWidth: 378 }}>
          Pick up where you left off
        </h1>
        <div style={{ position: 'relative', height: 270 }}>
          <SoundLines />
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.1 }}
            style={{ position: 'absolute', left: 24, top: 42 }}
          >
            <Link to={`/listen/${current.id}`} aria-label={`Keep listening to ${current.title}`}>
              {current.bookId ? <Cover bookId={current.bookId} width={150} height={225} radius={16} /> : <ShortCover id={current.id} size={150} />}
            </Link>
          </motion.div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, padding: '44px 24px 0' }}>
          <h2 className="t-heading">{current.title}</h2>
          <span style={{ fontSize: 20, lineHeight: '26px', whiteSpace: 'nowrap' }}>
            {unit} {current.number}
          </span>
        </div>
        <div style={{ padding: '20px 0 28px' }}>
          <Waveform progress={pos / current.duration} played="#0D3050" rest="rgba(0,0,0,.45)" head="#000" />
        </div>
        <div style={{ padding: '0 24px' }}>
          <motion.div whileTap={{ scale: 0.98 }} whileHover={{ scale: 1.01 }} transition={{ duration: 0.2, ease }}>
            <Link
              to={`/listen/${current.id}`}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60, padding: '0 20px 0 24px', borderRadius: 30, background: 'var(--color-navy)', color: '#fff' }}
            >
              <span style={{ fontSize: 18, lineHeight: '24px', fontWeight: 500 }}>Keep listening</span>
              <img src={asset(playWhite)} alt="" width={22} height={22} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Minutes to spare? (white) */}
      <Section bg="white" under="orange" name="Minutes to spare">
        <h2 className="t-heading">Minutes to spare?</h2>
        <div>
          {shortListens.map((s, k) => {
            const a = getAudio(s.id)!
            return (
              <motion.div key={s.id} whileHover={{ x: 4 }} transition={{ duration: 0.25, ease }}>
                <Link to={`/listen/${s.id}`} style={{ display: 'flex', alignItems: 'center', gap: 20, height: 128, borderTop: '1px solid var(--color-line)' }}>
                  <Pie minutes={s.minutes} colour={s.colour} delay={0.15 + k * 0.12} />
                  <span style={{ width: 68, flexShrink: 0, fontSize: 56, lineHeight: '60px', letterSpacing: '-0.04em' }}>{s.minutes}</span>
                  <span style={{ fontSize: 20, lineHeight: '26px', maxWidth: 130 }}>{a.title}</span>
                  <span style={srOnly}>
                    {s.minutes} minutes
                  </span>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </Section>

      {/* Audiobooks for you (navy) */}
      <AudiobooksForYou />

      {/* Mini player (white) */}
      <Section bg="white" under="navy" name="Now playing" sheetStyle={{ padding: '24px 24px 16px', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, height: 72 }}>
          <Link to={`/listen/${current.id}`} style={{ flexShrink: 0 }} tabIndex={-1} aria-hidden>
            {current.bookId ? <Cover bookId={current.bookId} width={48} height={72} radius={10} /> : <ShortCover id={current.id} size={48} />}
          </Link>
          <Link to={`/listen/${current.id}`} style={{ flex: 1, fontSize: 20, lineHeight: '26px', fontWeight: 500 }}>
            {current.title}
          </Link>
          <motion.div whileTap={{ scale: 0.92 }} whileHover={{ scale: 1.05 }} transition={{ duration: 0.2, ease }}>
            <Link
              to={`/listen/${current.id}`}
              aria-label={`Play ${current.title}`}
              style={{ width: 56, height: 56, borderRadius: 28, background: 'var(--color-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="nPlay" />
            </Link>
          </motion.div>
        </div>
      </Section>
      <TabBar />
    </Screen>
  )
}

const srOnly: CSSProperties = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }

/** Sound arcs coming off the cover; they drift outward in a slow wave. */
function SoundLines() {
  const arcs: { d: string; stroke: string; w: number }[] = [
    { d: 'M150 91A44 44 0 0 1 150 179', stroke: '#0D3050', w: 8 },
    { d: 'M150 71A64 64 0 0 1 150 199', stroke: '#000000', w: 2 },
    { d: 'M150 53A82 82 0 0 1 150 217', stroke: '#FFFFFF', w: 5 },
    { d: 'M150 31A104 104 0 0 1 150 239', stroke: '#000000', w: 2 },
    { d: 'M222.63 34.5A124 124 0 0 1 222.63 235.5', stroke: '#0D3050', w: 11 },
    { d: 'M251.44 30A146 146 0 0 1 251.44 240', stroke: '#000000', w: 2 },
    { d: 'M277.22 31.5A164 164 0 0 1 277.22 238.5', stroke: '#FFFFFF', w: 5 },
    { d: 'M303.53 30A186 186 0 0 1 303.53 240', stroke: '#000000', w: 2 },
    { d: 'M328.97 33A206 206 0 0 1 328.97 237', stroke: '#0D3050', w: 8 },
    { d: 'M350.13 30A226 226 0 0 1 350.13 240', stroke: '#000000', w: 2 },
  ]
  return (
    <svg width="390" height="270" viewBox="0 0 390 270" aria-hidden style={{ position: 'absolute', left: 0, top: 20 }}>
      {arcs.map((a, k) => (
        <path
          key={k}
          d={a.d}
          stroke={a.stroke}
          strokeWidth={a.w}
          strokeLinecap="round"
          fill="none"
          style={{ transformBox: 'fill-box', animation: `ls-wave 3.2s ease-in-out ${(k * 0.16).toFixed(2)}s infinite` }}
        />
      ))}
    </svg>
  )
}

/** A clock face that fills to show how many minutes a listen takes. */
function Pie({ minutes, colour, delay }: { minutes: number; colour: string; delay: number }) {
  return (
    <svg width="88" height="88" viewBox="0 0 88 88" aria-hidden style={{ flexShrink: 0 }}>
      <circle cx="44" cy="44" r="42" stroke="#0D3050" strokeWidth="1.5" fill="none" />
      <motion.circle
        cx="44"
        cy="44"
        r="21"
        fill="none"
        stroke={colour}
        strokeWidth="42"
        transform="rotate(-90 44 44)"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: minutes / 60 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease, delay }}
      />
    </svg>
  )
}

/** Cover for a short listen that isn't a catalogue book. */
function ShortCover({ id, size }: { id: string; size: number }) {
  const s = shortListens.find((x) => x.id === id)
  const h = Math.round(size * 1.5)
  return (
    <svg width={size} height={h} viewBox="0 0 80 120" aria-hidden style={{ borderRadius: size > 60 ? 16 : 10, display: 'block' }}>
      <rect width="80" height="120" fill="#DDEBF7" />
      <circle cx="40" cy="60" r="26" fill="none" stroke="#0D3050" strokeWidth="1.5" />
      <path d={`M40 60V34A26 26 0 0 1 ${40 + 26 * Math.sin(((s?.minutes ?? 10) / 60) * 2 * Math.PI)} ${60 - 26 * Math.cos(((s?.minutes ?? 10) / 60) * 2 * Math.PI)}Z`} fill={s?.colour ?? '#EE7D23'} />
    </svg>
  )
}

/* ---------- Audiobooks for you ---------- */

const sizes = [
  { w: 92, h: 138, r: 14 },
  { w: 148, h: 224, r: 18 },
  { w: 116, h: 174, r: 14 },
]
const barSets: { w: number; h: number; c: string }[][] = [
  [
    { w: 3, h: 120, c: '#fff' },
    { w: 7, h: 190, c: 'var(--color-orange)' },
  ],
  [
    { w: 7, h: 150, c: '#fff' },
    { w: 3, h: 90, c: '#fff' },
  ],
  [
    { w: 3, h: 110, c: '#fff' },
    { w: 7, h: 170, c: 'var(--color-orange)' },
  ],
]

function AudiobooksForYou() {
  const [all, setAll] = useState(false)
  const list = forYou.map((id) => getAudio(id)!).filter(Boolean)
  return (
    <Section bg="navy" under="white" name="Audiobooks for you" sheetStyle={{ padding: '56px 0', gap: 32, overflow: 'clip' }}>
      <h2 className="t-heading" style={{ padding: '0 24px' }}>
        Audiobooks for you
      </h2>
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 10, height: 252, overflowX: 'auto', overflowY: 'hidden', padding: '0 24px', scrollbarWidth: 'none' }}
      >
        {list.map((a, k) => {
          const s = sizes[k % sizes.length]
          const bars = barSets[k % barSets.length]
          const book = getBook(a.bookId!)
          return (
            <Fragment key={a.id}>
              <motion.div whileHover={{ y: -6 }} whileTap={{ scale: 0.97 }} transition={{ duration: 0.25, ease }} style={{ flexShrink: 0 }}>
                <Link to={`/listen/${a.id}`} aria-label={`Listen to ${a.title}`}>
                  <img
                    src={book ? asset(book.cover) : ''}
                    alt=""
                    width={s.w}
                    height={s.h}
                    loading="lazy"
                    style={{ display: 'block', width: s.w, height: s.h, objectFit: 'cover', borderRadius: s.r }}
                  />
                </Link>
              </motion.div>
              {k < list.length - 1 &&
                bars.map((b, j) => (
                  <span
                    key={j}
                    aria-hidden
                    style={{
                      flexShrink: 0,
                      width: b.w,
                      height: b.h,
                      borderRadius: b.w > 4 ? 4 : 2,
                      background: b.c,
                      animation: `ls-eq ${2.2 + ((k + j) % 3) * 0.6}s ease-in-out ${(k * 0.3 + j * 0.5).toFixed(1)}s infinite`,
                    }}
                  />
                ))}
            </Fragment>
          )
        })}
      </div>
      <div style={{ padding: '0 24px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <PillButton tone="outline-white" onClick={() => setAll((v) => !v)} style={{ boxShadow: 'inset 0 0 0 1px #A9B8C6' }}>
          {all ? 'Show fewer' : 'See all audiobooks'}
        </PillButton>
        <AnimatePresence initial={false}>
          {all && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease }}
              style={{ overflow: 'hidden' }}
            >
              <div className="row-list" style={{ paddingTop: 16 }}>
                {audios
                  .filter((a) => a.bookId)
                  .map((a) => (
                    <Link key={a.id} to={`/listen/${a.id}`} className="row" style={{ padding: '12px 0', justifyContent: 'flex-start' }}>
                      <Cover bookId={a.bookId!} width={48} height={72} radius={10} />
                      <span style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
                        <span className="t-body t-medium">{a.title}</span>
                        <span className="t-small t-sky">{a.author}</span>
                      </span>
                      <Icon name="wArrowRight" />
                    </Link>
                  ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Section>
  )
}
