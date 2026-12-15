import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode, type RefObject } from 'react'
import { useNavigate } from 'react-router-dom'
import { Chip, ease, Icon, Screen, TopBar } from '../../components/ui'
import { books } from '../../data/books'
import { useStore } from '../../data/store'

type Kind = 'books' | 'e-books' | 'audiobooks' | 'journals'
const kinds: Kind[] = ['books', 'e-books', 'audiobooks', 'journals']
const kindToType: Record<Kind, string | null> = { books: null, 'e-books': 'ebooks', audiobooks: 'audio', journals: 'journals' }

const libraries = ['all libraries', 'the central library']
const ANY_AUTHOR = 'any author'
const ANY_SUBJECT = 'any subject'

const allSubjects = Array.from(new Set(books.flatMap((b) => b.subjects))).sort()
const allAuthors = Array.from(new Set(books.map((b) => b.author))).sort()

type Blank = 'kind' | 'about' | 'author' | 'subject' | 'library' | null

const initial = { kind: 'books' as Kind, about: 'networks', author: '', subject: '', library: libraries[0], fullText: true, peer: false }
const blankState = { ...initial, about: '', fullText: false }

export default function AdvancedSearch() {
  const navigate = useNavigate()
  const { extra, setExtra } = useStore()
  const saved = (extra.advancedSearch as typeof initial | undefined) ?? initial
  const [f, setF] = useState(saved)
  const [open, setOpen] = useState<Blank>(null)
  const aboutRef = useRef<HTMLInputElement>(null)
  const authorRef = useRef<HTMLInputElement>(null)

  const set = <K extends keyof typeof initial>(k: K, v: (typeof initial)[K]) => setF((s) => ({ ...s, [k]: v }))

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    setExtra('advancedSearch', f)
    const p = new URLSearchParams()
    if (f.about.trim()) p.set('q', f.about.trim())
    const type = kindToType[f.kind]
    if (type) p.set('type', type)
    if (f.author.trim()) p.set('author', f.author.trim())
    if (f.subject) p.set('subject', f.subject)
    if (f.fullText) p.set('ft', '1')
    if (f.peer) p.set('pr', '1')
    navigate(`/search?${p.toString()}`)
  }

  const authorMatches = useMemo(() => {
    const q = f.author.trim().toLowerCase()
    return (q ? allAuthors.filter((a) => a.toLowerCase().includes(q)) : allAuthors).slice(0, 6)
  }, [f.author])

  const toggle = (b: Exclude<Blank, null>) => setOpen((o) => (o === b ? null : b))

  return (
    <Screen bg="navy">
      <style>{blankCss}</style>
      <TopBar
        right={
          <button
            type="button"
            onClick={() => {
              setF(blankState)
              setOpen(null)
              setExtra('advancedSearch', undefined)
            }}
            style={{ height: 48, padding: '0 12px', fontSize: 16, lineHeight: '20px', color: '#fff' }}
          >
            Start again
          </button>
        }
      />

      <form onSubmit={submit} style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          style={{ padding: '40px 24px 0', fontSize: 36, lineHeight: '56px', letterSpacing: '-0.015em', color: '#fff' }}
        >
          <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Advanced search</h1>
          <div>
            Find me{' '}
            <ChoiceBlank label="What to find" open={open === 'kind'} onClick={() => toggle('kind')}>
              {f.kind}
            </ChoiceBlank>
          </div>
          <div>
            about{' '}
            <TextBlank
              inputRef={aboutRef}
              label="Topic or title"
              value={f.about}
              placeholder="anything"
              onChange={(v) => set('about', v)}
              onFocus={() => setOpen('about')}
            />
          </div>
          <div>
            by{' '}
            <TextBlank
              inputRef={authorRef}
              label="Author"
              value={f.author}
              placeholder={ANY_AUTHOR}
              onChange={(v) => set('author', v)}
              onFocus={() => setOpen('author')}
            />
          </div>
          <div>
            on{' '}
            <ChoiceBlank label="Subject" open={open === 'subject'} onClick={() => toggle('subject')}>
              {f.subject || ANY_SUBJECT}
            </ChoiceBlank>
          </div>
          <div>
            in{' '}
            <ChoiceBlank label="Library" open={open === 'library'} onClick={() => toggle('library')}>
              {f.library}
            </ChoiceBlank>
          </div>
        </motion.div>

        {/* Options for the blank being edited */}
        <div style={{ flex: 1, minHeight: 120, padding: '24px 24px 32px' }}>
          <AnimatePresence mode="wait">
            {open && (
              <motion.div
                key={open}
                role="group"
                aria-label="Choices"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.3, ease }}
                style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
              >
                {open === 'kind' &&
                  kinds.map((k) => (
                    <Option key={k} active={f.kind === k} onClick={() => { set('kind', k); setOpen(null) }}>
                      {k}
                    </Option>
                  ))}
                {open === 'about' &&
                  ['networks', 'sleep', 'the brain', 'Indian history', 'poetry', 'space'].map((s) => (
                    <Option key={s} active={f.about === s} onClick={() => { set('about', s); setOpen(null) }}>
                      {s}
                    </Option>
                  ))}
                {open === 'author' && (
                  <>
                    <Option active={!f.author} onClick={() => { set('author', ''); setOpen(null) }}>
                      {ANY_AUTHOR}
                    </Option>
                    {authorMatches.map((a) => (
                      <Option key={a} active={f.author === a} onClick={() => { set('author', a); setOpen(null) }}>
                        {a}
                      </Option>
                    ))}
                  </>
                )}
                {open === 'subject' && (
                  <>
                    <Option active={!f.subject} onClick={() => { set('subject', ''); setOpen(null) }}>
                      {ANY_SUBJECT}
                    </Option>
                    {allSubjects.map((s) => (
                      <Option key={s} active={f.subject === s} onClick={() => { set('subject', s); setOpen(null) }}>
                        {s}
                      </Option>
                    ))}
                  </>
                )}
                {open === 'library' &&
                  libraries.map((l) => (
                    <Option key={l} active={f.library === l} onClick={() => { set('library', l); setOpen(null) }}>
                      {l}
                    </Option>
                  ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div role="group" aria-label="Online filters" style={{ display: 'flex', gap: 8, padding: '0 24px 48px' }}>
          <Toggle on={f.fullText} onClick={() => set('fullText', !f.fullText)}>
            Full text
          </Toggle>
          <Toggle on={f.peer} onClick={() => set('peer', !f.peer)}>
            Peer reviewed
          </Toggle>
        </div>

        <motion.button
          type="submit"
          whileTap={{ scale: 0.98 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px 56px', width: '100%', color: '#fff' }}
        >
          <span style={{ fontSize: 24, lineHeight: '32px' }}>Show results</span>
          <motion.span
            whileHover={{ x: 4 }}
            style={{ width: 64, height: 64, borderRadius: 32, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="nArrowRight" />
          </motion.span>
        </motion.button>
      </form>
    </Screen>
  )
}

const blankCss = `
.blank-input::placeholder { color: var(--color-sky); opacity: 1; }
.blank-input:focus { outline: none; }
.blank-input:focus-visible { outline: none; }
.blank-wrap:focus-within { outline: 2px solid var(--color-blue); outline-offset: 3px; border-radius: 6px; }
`

const blankText: CSSProperties = {
  color: 'var(--color-sky)',
  textDecoration: 'underline 1px',
  textUnderlineOffset: 8,
}

function ChoiceBlank({ children, open, onClick, label }: { children: ReactNode; open: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-label={`${label}: ${String(children)}`}
      style={{ ...blankText, fontSize: 'inherit', lineHeight: 'inherit', letterSpacing: 'inherit', textDecorationThickness: open ? 2 : 1, color: open ? '#fff' : 'var(--color-sky)', transition: 'color 0.2s' }}
    >
      {children}
    </button>
  )
}

/** A text blank that grows with what's typed in it. */
function TextBlank({
  value,
  placeholder,
  onChange,
  onFocus,
  label,
  inputRef,
}: {
  value: string
  placeholder: string
  onChange: (v: string) => void
  onFocus: () => void
  label: string
  inputRef: RefObject<HTMLInputElement | null>
}) {
  return (
    <span className="blank-wrap" style={{ display: 'inline-grid', verticalAlign: 'top', maxWidth: '100%' }}>
      <span aria-hidden style={{ gridArea: '1 / 1', visibility: 'hidden', whiteSpace: 'pre', ...blankText, paddingRight: 2 }}>
        {value || placeholder}
      </span>
      <input
        ref={inputRef}
        className="blank-input"
        size={1}
        aria-label={label}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        enterKeyHint="search"
        autoComplete="off"
        style={{
          gridArea: '1 / 1',
          width: '100%',
          minWidth: 0,
          background: 'transparent',
          border: 0,
          padding: 0,
          fontSize: 'inherit',
          lineHeight: 'inherit',
          letterSpacing: 'inherit',
          caretColor: '#fff',
          ...blankText,
        }}
      />
    </span>
  )
}

function Option({ children, active, onClick }: { children: ReactNode; active: boolean; onClick: () => void }) {
  return (
    <Chip dark active={active} onClick={onClick} style={active ? undefined : { boxShadow: 'inset 0 0 0 1px #A9B8C6' }}>
      {children}
    </Chip>
  )
}

function Toggle({ children, on, onClick }: { children: ReactNode; on: boolean; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      whileTap={{ scale: 0.96 }}
      style={{
        height: 48,
        padding: '0 20px',
        borderRadius: 24,
        fontSize: 16,
        lineHeight: '20px',
        background: on ? 'var(--color-orange)' : 'transparent',
        color: on ? '#000' : '#fff',
        boxShadow: on ? 'none' : 'inset 0 0 0 1px #A9B8C6',
        transition: 'background 0.2s, color 0.2s',
      }}
    >
      {children}
    </motion.button>
  )
}
