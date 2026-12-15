import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Chip, Cover, Icon, Screen, TopBar, ease } from '../../components/ui'
import { TabBar } from '../../components/TabBar'
import { useToast } from '../../components/Toast'
import { books, getBook } from '../../data/books'
import { useStore } from '../../data/store'
import { getShelf, rabbitHoleCodes, type Shelf, type ShelfReply } from './data'

/* The shelf's voice: the bars from the design, standing like book spines. */
const bars: { x: number; y1: number; y2: number; w: number; orange?: boolean }[] = [
  { x: 6, y1: 66, y2: 106, w: 8 },
  { x: 23.35, y1: 47, y2: 125, w: 3 },
  { x: 40.7, y1: 26, y2: 146, w: 5 },
  { x: 58.05, y1: 54, y2: 118, w: 8 },
  { x: 75.4, y1: 11, y2: 161, w: 3, orange: true },
  { x: 92.75, y1: 38, y2: 134, w: 5 },
  { x: 110.1, y1: 2, y2: 170, w: 8 },
  { x: 127.45, y1: 60, y2: 112, w: 3 },
  { x: 144.8, y1: 20, y2: 152, w: 5 },
  { x: 162.15, y1: 42, y2: 130, w: 8 },
  { x: 179.5, y1: 56, y2: 116, w: 3 },
  { x: 196.85, y1: 14, y2: 158, w: 5, orange: true },
  { x: 214.2, y1: 32, y2: 140, w: 8 },
  { x: 231.55, y1: 50, y2: 122, w: 3 },
  { x: 248.9, y1: 8, y2: 164, w: 5 },
  { x: 266.25, y1: 36, y2: 136, w: 8 },
  { x: 283.6, y1: 64, y2: 108, w: 3 },
  { x: 300.95, y1: 24, y2: 148, w: 5 },
  { x: 318.3, y1: 45, y2: 127, w: 8 },
  { x: 335.65, y1: 56, y2: 116, w: 3 },
]

function Voice({ talking }: { talking: boolean }) {
  const reduce = useReducedMotion()
  return (
    <svg viewBox="0 0 342 172" preserveAspectRatio="none" width="100%" height={124} style={{ display: 'block', overflow: 'visible' }} aria-hidden>
      {bars.map((b, i) => (
        <motion.path
          key={i}
          d={`M${b.x} ${b.y1}V${b.y2}`}
          stroke={b.orange ? '#EE7D23' : '#FFFFFF'}
          strokeWidth={b.w}
          strokeLinecap="round"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          initial={reduce ? false : { scaleY: 0, opacity: 0 }}
          animate={
            talking && !reduce
              ? { scaleY: [1, 0.45 + ((i * 37) % 50) / 100, 1.08, 0.7, 1], opacity: 1 }
              : { scaleY: 1, opacity: 1 }
          }
          transition={
            talking
              ? { duration: 0.8, ease: 'easeInOut', repeat: Infinity, delay: (i % 5) * 0.06 }
              : { duration: 0.6, ease, delay: 0.15 + i * 0.025 }
          }
        />
      ))}
    </svg>
  )
}

type Message = { id: number; from: 'you' | 'shelf'; text: string; books?: string[]; links?: ShelfReply['links'] }

const titleWords = (s: string): string[] => s.toLowerCase().match(/[a-z]{4,}/g) ?? []

/** Scripted replies: suggestions, keywords, then book titles, then a hand-off to the library assistant. */
function replyTo(shelf: Shelf, question: string): ShelfReply {
  if (shelf.answers[question]) return shelf.answers[question]
  for (const [re, key] of shelf.keywords) if (re.test(question)) return shelf.answers[key]
  const words = titleWords(question)
  const hit = words.length ? books.find((b) => titleWords(b.title).some((w) => words.includes(w))) : undefined
  if (hit) {
    const here = shelf.books.includes(hit.id)
    return here
      ? {
          text: `${hit.title} is right here on me, ${hit.shelf.toLowerCase()}. ${hit.copiesIn} of ${hit.copiesTotal} copies are in.`,
          books: [hit.id],
        }
      : {
          text: `${hit.title} lives on another shelf: ${hit.floor.toLowerCase()}, ${hit.rack}.`,
          books: [hit.id],
          links: [{ label: 'Take me there', to: `/book/${hit.id}/shelf` }],
        }
  }
  return {
    text: `That’s beyond this shelf. The library assistant knows the whole collection.`,
    links: [{ label: 'Ask the library', to: `/chat?q=${encodeURIComponent(question)}` }],
  }
}

type SpeechRec = { lang: string; interimResults: boolean; start: () => void; onresult: ((e: { results: { 0: { transcript: string } }[] }) => void) | null; onend: (() => void) | null }

export default function TalkingShelf() {
  const { code } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { addFind } = useStore()
  const shelf = getShelf(code)
  const lower = (code ?? '').toLowerCase()
  const redirect = lower === 'zero' ? '/egg/shelf-zero' : rabbitHoleCodes[lower]

  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [focused, setFocused] = useState(false)
  const [talking, setTalking] = useState(false)
  const [listening, setListening] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (!redirect) return
    if (lower === 'zero') addFind('shelf-zero')
    navigate(redirect, { replace: true })
  }, [redirect, lower, addFind, navigate])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    if (messages.length) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages, talking])

  function ask(q: string) {
    const question = q.trim()
    if (!question || talking) return
    setText('')
    setMessages((m) => [...m, { id: Date.now(), from: 'you', text: question }])
    setTalking(true)
    const reply = replyTo(shelf, question)
    timer.current = window.setTimeout(() => {
      setMessages((m) => [...m, { id: Date.now() + 1, from: 'shelf', ...reply }])
      setTalking(false)
    }, 1100)
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    ask(text)
  }

  function listen() {
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec }
    const Rec = w.SpeechRecognition ?? w.webkitSpeechRecognition
    if (!Rec) {
      toast('Voice isn’t available in this browser. Type your question instead.')
      return
    }
    const rec = new Rec()
    rec.lang = 'en-IN'
    rec.interimResults = false
    rec.onresult = (e) => ask(e.results[0][0].transcript)
    rec.onend = () => setListening(false)
    setListening(true)
    rec.start()
  }

  if (redirect) return null

  const asked = new Set(messages.filter((m) => m.from === 'you').map((m) => m.text))
  const suggestions = shelf.suggestions.filter((s) => !asked.has(s)).slice(0, messages.length ? 3 : 2)

  return (
    <Screen bg="white">
      <div className="bg-navy" style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
      <TopBar
        dark
        right={<span style={{ height: 48, display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 16, lineHeight: '20px' }}>{shelf.rack}</span>}
      />
      <h1 className="t-title" style={{ padding: '28px 24px 0', maxWidth: 364 }}>
        {shelf.title}
      </h1>

      <div style={{ padding: '32px 24px 0' }}>
        <Voice talking={talking || listening} />
      </div>

      <form onSubmit={onSubmit} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '32px 24px 0' }}>
        <label style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, flexGrow: 1, minWidth: 0 }}>
          <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Ask the {shelf.name} shelf</span>
          {!focused && !text && <span aria-hidden style={{ width: 2, height: 28, background: '#fff', flexShrink: 0 }} />}
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={listening ? 'Listening…' : 'Ask me something'}
            enterKeyHint="send"
            style={{
              flexGrow: 1,
              minWidth: 0,
              height: 32,
              background: 'transparent',
              border: 0,
              outline: 'none',
              padding: 0,
              fontSize: 24,
              lineHeight: '32px',
              color: '#fff',
              caretColor: '#fff',
            }}
          />
        </label>
        {text.trim() ? (
          <button type="submit" aria-label="Ask" style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', translate: '12px', flexShrink: 0 }}>
            <Icon name="wArrowRight" />
          </button>
        ) : (
          <button type="button" onClick={listen} aria-label="Ask by voice" style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', translate: '12px', flexShrink: 0 }}>
            <svg width="26" height="26" viewBox="0 0 256 256" aria-hidden>
              <path
                d="M80,128V64a48,48,0,0,1,96,0v64a48,48,0,0,1-96,0Zm128,0a8,8,0,0,0-16,0,64,64,0,0,1-128,0,8,8,0,0,0-16,0,80.11,80.11,0,0,0,72,79.6V240a8,8,0,0,0,16,0V207.6A80.11,80.11,0,0,0,208,128Z"
                fill={listening ? '#EE7D23' : '#FFFFFF'}
              />
            </svg>
          </button>
        )}
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, padding: '28px 24px 40px', gap: 24 }}>
        <div aria-live="polite" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <AnimatePresence initial={false}>
            {messages.map((m) =>
              m.from === 'you' ? (
                <motion.p
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease }}
                  style={{ alignSelf: 'flex-end', maxWidth: '85%', padding: '12px 18px', borderRadius: '22px 22px 6px 22px', background: 'var(--color-navy-line)', fontSize: 18, lineHeight: '24px' }}
                >
                  {m.text}
                </motion.p>
              ) : (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
                >
                  <p style={{ fontSize: 20, lineHeight: '28px' }}>{m.text}</p>
                  {m.books && m.books.length > 0 && (
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      {m.books.map((id, j) => (
                        <motion.div key={id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease, delay: 0.1 + j * 0.08 }}>
                          <Cover bookId={id} width={64} height={96} radius={10} link />
                        </motion.div>
                      ))}
                    </div>
                  )}
                  {m.links?.map((l) => (
                    <Link
                      key={l.to}
                      to={l.to}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 52, borderRadius: 26, padding: '0 18px 0 20px', boxShadow: 'inset 0 0 0 1px #A9B8C6', fontSize: 18, fontWeight: 500 }}
                    >
                      {l.label}
                      <Icon name="wArrowRight" />
                    </Link>
                  ))}
                </motion.div>
              ),
            )}
          </AnimatePresence>
          {talking && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} style={{ fontSize: 18, lineHeight: '24px' }}>
              The shelf is thinking…
            </motion.p>
          )}
        </div>

        {suggestions.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: 8, rowGap: 10 }}>
            {suggestions.map((s) => (
              <Chip key={s} dark onClick={() => ask(s)} style={{ boxShadow: 'inset 0 0 0 1px #A9B8C6' }}>
                {s}
              </Chip>
            ))}
          </div>
        )}
        <div ref={endRef} style={{ scrollMarginBottom: 96 }} />
      </div>
      </div>

      <div className="bg-navy">
      <section
        aria-label="On this shelf"
        style={{ background: '#fff', color: 'var(--color-navy)', borderTopLeftRadius: 36, borderTopRightRadius: 36, padding: '24px 24px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        <h2 style={{ fontSize: 20, lineHeight: '26px', fontWeight: 500 }}>On this shelf</h2>
        <div style={{ display: 'flex', gap: 10, overflowX: 'auto', margin: '0 -24px', padding: '0 24px', scrollbarWidth: 'none' }}>
          {shelf.books.map((id, i) =>
            getBook(id) ? (
              <motion.div
                key={id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease, delay: 0.3 + i * 0.08 }}
                style={{ flexShrink: 0 }}
              >
                <Cover bookId={id} width={78} height={116} radius={12} link />
              </motion.div>
            ) : null,
          )}
        </div>
      </section>
      </div>
      <TabBar />
    </Screen>
  )
}
