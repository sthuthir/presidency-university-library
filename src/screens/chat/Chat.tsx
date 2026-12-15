import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AssistantSymbol, ease, Icon, PillButton, Screen, TopBar } from '../../components/ui'
import { useToast } from '../../components/Toast'
import { getBook } from '../../data/books'
import { addDays, friendlyDay, useStore } from '../../data/store'
import { collectBy, greetingFor, renewConfirm, reply, reserveConfirm, suggestionsFor, ticketRows, type Act, type Answer, type Block, type Turn } from './assistant'
import { Actions, BookCard, BookRow, Chips, ConfirmButtons, FadeUp, FineRows, FortyTwo, KeyRows, LinkRows, LoanRows, ThinkingOrbit, Ticket } from './parts'
import { ReservedSheet } from './Reserved'

const HEADER = 68 // TopBar: 20px margin + 48px row
const BAR = 72 // "Ask me more" row

// Kept outside the component so a detour (book page, shelf directions) and Back returns to the same chat.
// Leaving the chat with its own back arrow starts fresh next time.
let saved: { turns: Turn[]; draft: string } = { turns: [], draft: '' }

let nextId = 0
const uid = () => `t${Date.now().toString(36)}${nextId++}`

export default function Chat() {
  const store = useStore()
  const storeRef = useRef(store)
  storeRef.current = store
  const toast = useToast()
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const [params, setParams] = useSearchParams()

  const [turns, setTurns] = useState<Turn[]>(() => saved.turns.map((t) => (t.answer ? t : { ...t, answer: reply(t.question, store) })))
  const [draft, setDraft] = useState(saved.draft)
  const [sheet, setSheet] = useState<{ turnId: string; reservationId: string } | null>(null)
  const thinking = turns.some((t) => !t.answer)
  const started = turns.length > 0

  useEffect(() => {
    saved = { turns, draft }
  }, [turns, draft])

  const updateAnswer = useCallback((id: string, patch: Partial<Answer>) => {
    setTurns((ts) => ts.map((t) => (t.id === id && t.answer ? { ...t, answer: { ...t.answer, ...patch } } : t)))
  }, [])

  /** Ask a question: show it, "think" for a moment, then answer. */
  const ask = useCallback(
    (text: string) => {
      const q = text.trim()
      if (!q) return
      const id = uid()
      setTurns((ts) => (ts.some((t) => !t.answer) ? ts : [...ts, { id, question: q }]))
      setDraft('')
      window.setTimeout(
        () => {
          const s = storeRef.current
          const answer = reply(q, s)
          setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, answer } : t)))
          if (answer.effect === 'find42') {
            if (!s.finds.includes('42')) toast('You found a secret. It’s saved in your profile.')
            s.addFind('42')
          }
        },
        1100 + Math.random() * 400,
      )
    },
    [toast],
  )

  /** Steps that need no thinking, like "Does this look right?". */
  const showNow = useCallback((question: string, answer: Answer) => {
    setTurns((ts) => [...ts, { id: uid(), question, answer, quiet: true }])
  }, [])

  // /chat?q=… starts straight away with that question.
  const askedFromUrl = useRef(false)
  useEffect(() => {
    const q = params.get('q')
    if (askedFromUrl.current || !q) return
    askedFromUrl.current = true
    ask(q)
    setParams({}, { replace: true })
  }, [params, setParams, ask])

  // Bring each new question to the top of the screen (instantly when coming back to a kept chat).
  const count = useRef(-1)
  useEffect(() => {
    const n = turns.length
    const prev = count.current
    count.current = n
    if (n === 0 || n <= prev) return
    const el = document.getElementById(`turn-${turns[n - 1].id}`)
    el?.scrollIntoView({ behavior: prev === -1 || reduce ? 'auto' : 'smooth', block: 'start' })
  }, [turns, reduce])

  const onAct = useCallback(
    (a: Act) => {
      const s = storeRef.current
      if (a.kind === 'link') navigate(a.to)
      else if (a.kind === 'href') window.location.href = a.href
      else if (a.kind === 'send') ask(a.text)
      else if (a.kind === 'reserve') showNow(`Reserve ${getBook(a.bookId)?.title ?? 'it'}`, reserveConfirm(s, a.bookId))
      else if (a.kind === 'renew') {
        const loan = s.loans.find((l) => l.id === a.loanId)
        showNow(`Renew ${getBook(loan?.bookId ?? '')?.title ?? 'it'}`, renewConfirm(s, a.loanId))
      } else if (a.kind === 'saveAll') {
        const add = a.bookIds.filter((id) => !s.saved.includes(id))
        add.forEach((id) => s.toggleSave(id))
        toast(add.length ? `Saved ${add.length} ${add.length === 1 ? 'book' : 'books'} to your list.` : 'They’re already in your list.')
      }
    },
    [ask, navigate, showNow, toast],
  )

  const confirmReserve = (turnId: string, bookId: string) => {
    const r = store.reserve(bookId)
    updateAnswer(turnId, { status: 'done', reservationId: r.id, note: r.status === 'ready' && r.readyUntil ? `Reserved. Collect it by ${collectBy(r.readyUntil)}.` : 'Reserved. You’re in the queue.' })
    setSheet({ turnId, reservationId: r.id })
  }

  const confirmRenew = (turnId: string, loanId: string) => {
    const loan = store.loans.find((l) => l.id === loanId)
    const res = store.renew(loanId)
    if (res.ok && loan) {
      const due = addDays(loan.dueOn, store.rules.days)
      updateAnswer(turnId, { status: 'done', note: `Renewed. It’s due ${friendlyDay(due)} now.` })
      toast(`Renewed until ${friendlyDay(due)}.`)
    } else updateAnswer(turnId, { status: 'failed', note: res.reason ?? 'That didn’t work. Please ask at the front desk.' })
  }

  const leave = () => {
    saved = { turns: [], draft: '' }
    if (window.history.length > 1) navigate(-1)
    else navigate('/')
  }

  const [l1, l2] = greetingFor(store)

  return (
    <Screen bg="navy">
      <div style={{ position: 'sticky', top: 0, zIndex: 10, background: 'var(--color-navy)', display: 'flow-root' }}>
        <TopBar
          onBack={leave}
          right={
            <div style={{ marginRight: 12 }} role="status" aria-label={thinking ? 'The library is thinking' : 'Library assistant'}>
              <AssistantSymbol thinking={thinking} />
            </div>
          }
        />
      </div>

      {!started ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h1 className="t-title" style={{ padding: '28px 24px 0' }}>
            {l1}
            <br />
            {l2}
          </h1>
          <Composer value={draft} onChange={setDraft} onSend={ask} placeholder="Ask me something" autoFocus style={{ paddingTop: 56 }} />
          <div style={{ flex: 1, minHeight: 40 }} />
          <AnimatePresence initial={false}>
            {!draft.trim() && (
              <motion.div
                key="suggestions"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.3, ease }}
                style={{ padding: '0 24px 32px' }}
              >
                <Chips items={suggestionsFor[store.user.role]} onPick={ask} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <>
          <div role="log" aria-live="polite" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '0 24px' }}>
            {turns.map((t, i) => (
              <TurnView
                key={t.id}
                turn={t}
                first={i === 0}
                last={i === turns.length - 1}
                busy={thinking}
                onAct={onAct}
                onSend={ask}
                onConfirmReserve={(bookId) => confirmReserve(t.id, bookId)}
                onConfirmRenew={(loanId) => confirmRenew(t.id, loanId)}
                onCancel={() => updateAnswer(t.id, { status: 'cancelled', note: 'No problem. Nothing has changed.' })}
                onShowTicket={(reservationId) => setSheet({ turnId: t.id, reservationId })}
              />
            ))}
          </div>
          <Composer
            value={draft}
            onChange={setDraft}
            onSend={ask}
            disabled={thinking}
            placeholder="Ask me more"
            style={{ position: 'sticky', bottom: 0, zIndex: 5, background: 'var(--color-navy)', minHeight: BAR, paddingTop: 12, paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}
          />
        </>
      )}

      <AnimatePresence>
        {sheet && (
          <ReservedSheet
            key={sheet.reservationId}
            reservationId={sheet.reservationId}
            onClose={() => setSheet(null)}
            onCancelled={() => {
              updateAnswer(sheet.turnId, { status: 'cancelled', note: 'Reservation cancelled.' })
              setSheet(null)
            }}
          />
        )}
      </AnimatePresence>
    </Screen>
  )
}

/* ---------- Typing straight onto the page ---------- */

function Composer({
  value,
  onChange,
  onSend,
  placeholder,
  disabled,
  autoFocus,
  style,
}: {
  value: string
  onChange: (v: string) => void
  onSend: (v: string) => void
  placeholder: string
  disabled?: boolean
  autoFocus?: boolean
  style?: CSSProperties
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const toast = useToast()
  const typing = value.trim().length > 0

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 32 * 6)}px`
  }, [value])

  const send = () => {
    if (!typing || disabled) return
    onSend(value)
  }
  const onKeyDown = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      send()
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '0 12px 0 24px', width: '100%', ...style }}
    >
      <div style={{ position: 'relative', flex: 1, minWidth: 0, display: 'flex' }}>
        <textarea
          ref={ref}
          rows={1}
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Ask the library"
          enterKeyHint="send"
          style={{
            width: '100%',
            background: 'transparent',
            border: 0,
            outline: 'none',
            resize: 'none',
            padding: 0,
            margin: 0,
            color: '#fff',
            caretColor: '#fff',
            fontSize: 24,
            lineHeight: '32px',
            letterSpacing: '-0.005em',
            overflowY: 'auto',
            display: 'block',
          }}
        />
        {!value && (
          <span aria-hidden style={{ position: 'absolute', left: 2, top: 0, fontSize: 24, lineHeight: '32px', letterSpacing: '-0.005em', opacity: 0.6, pointerEvents: 'none' }}>
            {placeholder}
          </span>
        )}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {typing ? (
          <motion.button
            key="send"
            type="submit"
            aria-label="Send"
            disabled={disabled}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: disabled ? 0.5 : 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            whileTap={{ scale: 0.92 }}
            transition={{ duration: 0.2, ease }}
            style={{ width: 52, height: 52, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginRight: 12 }}
          >
            <Icon name="nArrowUp" />
          </motion.button>
        ) : (
          <motion.button
            key="mic"
            type="button"
            aria-label="Ask by voice"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              toast('Voice input is a demo for now. Type your question instead.')
              ref.current?.focus()
            }}
            style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
          >
            <Icon name="wMicrophone" size={26} />
          </motion.button>
        )}
      </AnimatePresence>
    </form>
  )
}

/* ---------- One question and its answer ---------- */

function TurnView({
  turn,
  first,
  last,
  busy,
  onAct,
  onSend,
  onConfirmReserve,
  onConfirmRenew,
  onCancel,
  onShowTicket,
}: {
  turn: Turn
  first: boolean
  last: boolean
  busy: boolean
  onAct: (a: Act) => void
  onSend: (q: string) => void
  onConfirmReserve: (bookId: string) => void
  onConfirmRenew: (loanId: string) => void
  onCancel: () => void
  onShowTicket: (reservationId: string) => void
}) {
  const store = useStore()
  const a = turn.answer
  const pending = !a

  const block = (b: Block) => {
    switch (b.kind) {
      case 'text':
        return <p className="t-body" style={{ lineHeight: '26px' }}>{b.text}</p>
      case 'book':
        return <BookCard bookId={b.bookId} />
      case 'books':
        return <BookRow bookIds={b.bookIds} />
      case 'actions':
        return <Actions actions={b.actions} onAct={onAct} />
      case 'chips':
        return <Chips items={b.items} onPick={onSend} disabled={busy} />
      case 'rows':
        return <KeyRows rows={b.rows} />
      case 'links':
        return <LinkRows links={b.links} onAct={onAct} />
      case 'loans':
        return <LoanRows onRenew={(loanId) => onAct({ kind: 'renew', label: 'Renew', loanId })} />
      case 'fines':
        return <FineRows />
      case 'reserveTicket':
        return (
          <>
            <Ticket bookId={b.bookId} rows={ticketRows(store, b.bookId)} />
            <div style={{ marginTop: 28 }}>
              <Outcome answer={a!} yes="Yes, reserve it" onYes={() => onConfirmReserve(b.bookId)} onNo={onCancel} onShowTicket={onShowTicket} />
            </div>
          </>
        )
      case 'renewConfirm': {
        const loan = store.loans.find((l) => l.id === b.loanId)
        if (!loan) return null
        const rows: [string, string][] =
          a!.status === 'done'
            ? [['Due', friendlyDay(loan.dueOn)]]
            : [
                ['Due now', friendlyDay(loan.dueOn)],
                ['New due date', friendlyDay(addDays(loan.dueOn, store.rules.days))],
                ['Renewals left', `${Math.max(0, 1 - loan.renewals)} after this`],
              ]
        return (
          <>
            <Ticket bookId={loan.bookId} rows={rows} />
            <div style={{ marginTop: 28 }}>
              <Outcome answer={a!} yes="Yes, renew it" onYes={() => onConfirmRenew(b.loanId)} onNo={onCancel} onShowTicket={onShowTicket} />
            </div>
          </>
        )
      }
      case 'fortyTwo':
        return null
    }
  }

  const isFortyTwo = a?.blocks.some((b) => b.kind === 'fortyTwo')

  return (
    <section
      id={`turn-${turn.id}`}
      aria-label={turn.question}
      style={{
        scrollMarginTop: HEADER,
        minHeight: last ? `calc(100dvh - ${HEADER + BAR}px)` : undefined,
        display: 'flex',
        flexDirection: 'column',
        paddingTop: first ? 28 : 40,
        paddingBottom: last ? 32 : 40,
        borderTop: first ? undefined : '1px solid var(--color-navy-line)',
      }}
    >
      {!turn.quiet && (
        <motion.p
          layout="position"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: pending ? 1 : 0.7, y: 0 }}
          transition={{ duration: 0.4, ease }}
          style={pending ? { fontSize: 24, lineHeight: '32px' } : { fontSize: 16, lineHeight: '22px' }}
        >
          {turn.question}
        </motion.p>
      )}

      {pending ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 0' }}>
          <FadeUp delay={0.1}>
            <ThinkingOrbit size={240} />
          </FadeUp>
        </div>
      ) : isFortyTwo ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28, flex: 1 }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 0' }}>
            <FortyTwo />
          </div>
          <FadeUp delay={0.6}>
            <h2 className="t-heading" style={{ fontSize: 32, lineHeight: '38px', letterSpacing: '-0.02em', whiteSpace: 'pre-line' }}>
              {a.heading}
            </h2>
          </FadeUp>
          <FadeUp delay={0.7}>
            <PillButton tone="white" to="/rabbit-hole/philosophy">
              Follow the philosophy trail
            </PillButton>
          </FadeUp>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28, paddingTop: turn.quiet ? 0 : 24 }}>
          <FadeUp>
            <h2 className="t-heading" style={{ fontSize: 32, lineHeight: '38px', letterSpacing: '-0.02em', whiteSpace: 'pre-line' }}>
              {a.heading}
            </h2>
          </FadeUp>
          {a.blocks.map((b, i) => (
            <FadeUp key={i} delay={0.08 + i * 0.07}>
              {block(b)}
            </FadeUp>
          ))}
        </div>
      )}
    </section>
  )
}

/** Confirm buttons while pending, then what happened. */
function Outcome({
  answer,
  yes,
  onYes,
  onNo,
  onShowTicket,
}: {
  answer: Answer
  yes: string
  onYes: () => void
  onNo: () => void
  onShowTicket: (reservationId: string) => void
}) {
  const { reservations } = useStore()
  if (answer.status === 'pending') return <ConfirmButtons yes={yes} onYes={onYes} onNo={onNo} />
  const stillHeld = answer.reservationId && reservations.some((r) => r.id === answer.reservationId)
  return (
    <FadeUp style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <p className="t-body" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {answer.status === 'done' && <Icon name="wCheck" />}
        {answer.note}
      </p>
      {answer.status === 'done' && stillHeld && (
        <div>
          <button
            type="button"
            onClick={() => onShowTicket(answer.reservationId!)}
            style={{ height: 48, borderRadius: 24, padding: '0 18px', boxShadow: 'inset 0 0 0 1px #A9B8C6', fontSize: 16 }}
          >
            See the reservation
          </button>
        </div>
      )}
    </FadeUp>
  )
}
