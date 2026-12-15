import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Chip, Cover, ease, Icon, PillButton, Screen, TopBar } from '../../components/ui'
import { books, searchBooks, type Book } from '../../data/books'
import { daysUntil, friendlyDay, useStore } from '../../data/store'
import { availability, Dot } from './parts'

export type SearchType = 'books' | 'ebooks' | 'eresources' | 'journals' | 'audio'

const types: { id: SearchType; label: string }[] = [
  { id: 'books', label: 'Books' },
  { id: 'ebooks', label: 'E-books' },
  { id: 'eresources', label: 'E-resources' },
  { id: 'journals', label: 'Journals' },
  { id: 'audio', label: 'Audiobooks' },
]

/** Formats that live in outside systems in this demo. */
const outside: Partial<Record<SearchType, string>> = {
  ebooks: 'E-books',
  eresources: 'E-resources',
  journals: 'Journals',
}

const floors = ['Ground floor', 'First floor', 'Second floor']
const suggestions = ['Computer networks', 'Psychology', 'Indian history', 'Poetry', 'Science fiction', 'Abdul Kalam']

export default function Search() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const type = (params.get('type') as SearchType) || 'books'
  const now = params.get('now') === '1'
  const isNew = params.get('new') === '1'
  const floor = params.get('floor') ?? ''
  const author = params.get('author') ?? ''
  const subject = params.get('subject') ?? ''
  const fullText = params.get('ft') === '1'
  const peer = params.get('pr') === '1'

  const { loans } = useStore()
  const [text, setText] = useState(q)
  const [moreOpen, setMoreOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // Keep the field in step when the URL changes (back button, suggestion chips).
  useEffect(() => setText(q), [q])

  const update = (patch: Record<string, string | null>, replace = true) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === '') next.delete(k)
      else next.set(k, v)
    }
    setParams(next, { replace })
  }

  // Results update as you type, after a short pause.
  useEffect(() => {
    if (text === q) return
    const t = window.setTimeout(() => update({ q: text.trim() ? text : null }), 250)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  useEffect(() => {
    if (!q && !author && !subject) inputRef.current?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    update({ q: text.trim() || null }, false)
    inputRef.current?.blur()
  }

  const hasQuery = Boolean(q.trim() || author || subject)

  const results = useMemo(() => {
    let list: Book[] = q.trim() ? searchBooks(q) : author || subject ? books : []
    if (author) list = list.filter((b) => b.author.toLowerCase().includes(author.toLowerCase()))
    if (subject) list = list.filter((b) => b.subjects.some((s) => s.toLowerCase() === subject.toLowerCase()))
    if (type === 'audio') list = list.filter((b) => b.hasAudio)
    if (now) list = list.filter((b) => b.copiesIn > 0)
    if (isNew) list = list.filter((b) => b.isNew)
    if (floor) list = list.filter((b) => b.floor === floor)
    return list
  }, [q, author, subject, type, now, isNew, floor])

  const filterCount = [now, isNew, Boolean(floor), Boolean(author), Boolean(subject)].filter(Boolean).length
  const clearFilters = () => update({ now: null, new: null, floor: null, author: null, subject: null })
  const askHref = `/chat?q=${encodeURIComponent(q.trim() ? `Help me find ${q.trim()}` : 'Help me find a book')}`

  return (
    <Screen bg="navy">
      <style>{fieldCss}</style>
      <TopBar
        right={
          <button
            type="button"
            onClick={() => setMoreOpen((o) => !o)}
            aria-expanded={moreOpen}
            aria-controls="search-more"
            style={{ height: 48, padding: '0 12px', fontSize: 16, lineHeight: '20px', color: '#fff' }}
          >
            {moreOpen ? 'Fewer options' : filterCount ? `More options (${filterCount})` : 'More options'}
          </button>
        }
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: '24px 0 28px' }}>
        <form role="search" onSubmit={submit} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 24px' }}>
          <label htmlFor="search-q" style={srOnly}>
            Search the catalogue
          </label>
          <input
            id="search-q"
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search the catalogue"
            className="search-field"
            style={{
              flex: 1,
              minWidth: 0,
              background: 'transparent',
              border: 0,
              outline: 'none',
              color: '#fff',
              caretColor: '#fff',
              fontSize: 32,
              lineHeight: '40px',
              letterSpacing: '-0.01em',
              padding: 0,
            }}
          />
          <AnimatePresence>
            {text && (
              <motion.button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setText('')
                  update({ q: null })
                  inputRef.current?.focus()
                }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
                style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
              >
                <Icon name="wXCircle" />
              </motion.button>
            )}
          </AnimatePresence>
        </form>

        <div role="group" aria-label="What to search" style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '0 24px', scrollbarWidth: 'none' }}>
          {types.map((t) => (
            <Chip
              key={t.id}
              dark
              active={type === t.id}
              onClick={() => update({ type: t.id === 'books' ? null : t.id })}
              style={type === t.id ? undefined : { boxShadow: 'inset 0 0 0 1px #A9B8C6' }}
            >
              {t.label}
            </Chip>
          ))}
        </div>

        <AnimatePresence initial={false}>
          {moreOpen && (
            <motion.div
              id="search-more"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '0 24px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <Chip dark active={now} onClick={() => update({ now: now ? null : '1' })}>
                    Available now
                  </Chip>
                  <Chip dark active={isNew} onClick={() => update({ new: isNew ? null : '1' })}>
                    New arrivals
                  </Chip>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <Chip dark active={!floor} onClick={() => update({ floor: null })}>
                    Any floor
                  </Chip>
                  {floors.map((f) => (
                    <Chip key={f} dark active={floor === f} onClick={() => update({ floor: floor === f ? null : f })}>
                      {f}
                    </Chip>
                  ))}
                </div>
                {(author || subject) && (
                  <p className="t-small" style={{ color: 'var(--color-sky)' }}>
                    {author && <>By {author}. </>}
                    {subject && <>On {subject}. </>}
                    <button type="button" className="link" onClick={clearFilters} style={{ color: '#fff' }}>
                      Clear
                    </button>
                  </p>
                )}
                <Link to="/search/advanced" className="link" style={{ fontSize: 18, lineHeight: '24px', alignSelf: 'flex-start', padding: '4px 0' }}>
                  Advanced search
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div
        className="bg-white"
        style={{ flex: 1, borderTopLeftRadius: 36, borderTopRightRadius: 36, padding: '12px 24px 56px', display: 'flex', flexDirection: 'column' }}
      >
        {outside[type] ? (
          <OutsideFormat label={outside[type]!} q={q} fullText={fullText} peer={peer} onBooks={() => update({ type: null })} />
        ) : !hasQuery ? (
          <EmptyQuery onPick={(s) => update({ q: s }, false)} />
        ) : results.length === 0 ? (
          <NoResults q={q} askHref={askHref} filtered={filterCount > 0 || type === 'audio'} onClear={() => update({ now: null, new: null, floor: null, author: null, subject: null, type: null })} />
        ) : (
          <ul aria-label="Results" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            <AnimatePresence initial={false} mode="popLayout">
              {results.map((b, i) => {
                const loan = loans.find((l) => l.bookId === b.id)
                const a = availability(b)
                return (
                  <motion.li
                    key={b.id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease, delay: Math.min(i, 6) * 0.04 }}
                    style={{ borderBottom: i === results.length - 1 ? 'none' : '1px solid var(--color-line)' }}
                  >
                    <Link to={`/book/${b.id}`} style={{ display: 'flex', alignItems: 'center', gap: 20, minHeight: 158, padding: '18px 0' }}>
                      <Cover bookId={b.id} width={84} height={122} radius={14} />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
                        <span style={{ fontSize: 20, lineHeight: '26px', fontWeight: 500 }}>{b.title}</span>
                        <span className="t-small">{b.author}</span>
                        <span className="t-small" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {loan ? (
                            <>
                              <Dot on={false} />
                              {daysUntil(loan.dueOn) < 0 ? 'You have it. It’s late' : `You have it until ${friendlyDay(loan.dueOn)}`}
                            </>
                          ) : (
                            <>
                              <Dot on={a.inNow} />
                              {a.text}
                            </>
                          )}
                        </span>
                      </div>
                    </Link>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </Screen>
  )
}

const fieldCss = `
.search-field::placeholder { color: rgba(255, 255, 255, 0.45); }
.search-field::-webkit-search-cancel-button, .search-field::-webkit-search-decoration { -webkit-appearance: none; appearance: none; }
`

const srOnly = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const

function Panel({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease }}
      style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingTop: 36 }}
    >
      {children}
    </motion.div>
  )
}

function EmptyQuery({ onPick }: { onPick: (s: string) => void }) {
  return (
    <Panel>
      <h2 className="t-heading">What are you looking for?</h2>
      <p className="t-body t-muted">Type a title, an author or a topic. Or start with one of these.</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {suggestions.map((s) => (
          <Chip key={s} onClick={() => onPick(s)}>
            {s}
          </Chip>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 12 }}>
        <PillButton tone="navy" to="/chat">
          Ask the library
        </PillButton>
        <PillButton tone="outline-navy" to="/search/advanced">
          Advanced search
        </PillButton>
      </div>
    </Panel>
  )
}

function NoResults({ q, askHref, filtered, onClear }: { q: string; askHref: string; filtered: boolean; onClear: () => void }) {
  return (
    <Panel>
      <h2 className="t-heading">{q.trim() ? `Nothing matched “${q.trim()}”` : 'Nothing matched'}</h2>
      <p className="t-body t-muted">
        {filtered ? 'Your filters may be hiding something. ' : ''}A librarian can look further, or you can say exactly what you want in advanced search.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered && (
          <PillButton tone="orange" onClick={onClear}>
            Clear filters
          </PillButton>
        )}
        <PillButton tone="navy" to={askHref}>
          Ask the library
        </PillButton>
        <PillButton tone="outline-navy" to="/search/advanced">
          Advanced search
        </PillButton>
      </div>
    </Panel>
  )
}

function OutsideFormat({ label, q, fullText, peer, onBooks }: { label: string; q: string; fullText: boolean; peer: boolean; onBooks: () => void }) {
  const extras = [fullText && 'full text', peer && 'peer reviewed'].filter(Boolean).join(', ')
  const question = `Find ${label.toLowerCase()}${q.trim() ? ` about ${q.trim()}` : ''}${extras ? ` (${extras})` : ''}`
  return (
    <Panel>
      <h2 className="t-heading">{label} live on the library’s online platforms</h2>
      <p className="t-body t-muted">
        In this demo they aren’t connected yet. The library can search them for you, or you can look through printed books instead.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <PillButton tone="navy" to={`/chat?q=${encodeURIComponent(question)}`}>
          Ask the library
        </PillButton>
        <PillButton tone="outline-navy" onClick={onBooks}>
          Search books instead
        </PillButton>
      </div>
    </Panel>
  )
}
