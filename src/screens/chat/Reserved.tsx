import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ease, Icon, TopBar } from '../../components/ui'
import { useToast } from '../../components/Toast'
import { getBook } from '../../data/books'
import { useStore, weekday } from '../../data/store'
import type { IconName } from '../../lib/asset'
import { collectBy } from './assistant'
import { Sunrise } from './parts'

/** 2.8 Reserved: the orange "It's yours" screen, shown over the chat after a reservation. */
export function ReservedSheet({ reservationId, onClose, onCancelled }: { reservationId: string; onClose: () => void; onCancelled: () => void }) {
  const store = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const ref = useRef<HTMLDivElement>(null)
  const r = store.reservations.find((x) => x.id === reservationId)
  const book = r && getBook(r.bookId)
  const remindKey = `chat-remind-${reservationId}`
  const reminded = Boolean(store.extra[remindKey])

  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!r || !book) return null
  const ready = r.status === 'ready' && r.readyUntil
  const day = ready ? weekday(r.readyUntil!) : ''

  const rows: { label: string; icon: IconName; onClick: () => void }[] = []
  if (ready)
    rows.push({
      label: reminded ? `We’ll remind you on ${day}` : `Remind me on ${day}`,
      icon: reminded ? 'nCheck' : 'nBell',
      onClick: () => {
        if (reminded) return
        store.setExtra(remindKey, true)
        toast(`We’ll remind you on ${day} morning.`)
      },
    })
  rows.push({ label: 'See my reservations', icon: 'nBooks', onClick: () => navigate('/') })
  rows.push({
    label: 'Cancel reservation',
    icon: 'nXCircle',
    onClick: () => {
      store.cancelReservation(r.id)
      toast(`Reservation for ${book.title} cancelled.`)
      onCancelled()
    },
  })

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Reservation confirmed"
      className="bg-orange"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ duration: 0.45, ease }}
      style={{
        position: 'fixed',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        margin: '0 auto',
        width: '100%',
        maxWidth: 'var(--app-width)',
        zIndex: 40,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <TopBar dark={false} onBack={onClose} />
      <h1 className="t-title" style={{ padding: '28px 24px 0', whiteSpace: 'pre-line', color: '#000' }}>
        {ready ? `It's yours until\n${collectBy(r.readyUntil!)}` : `You’re ${r.queue === 1 ? 'next' : 'second'}\nin the queue`}
      </h1>
      <p style={{ padding: '24px 24px 32px', fontSize: 18, lineHeight: '26px', color: '#000', flex: 1, whiteSpace: 'pre-line' }}>
        {ready ? `Collect ${book.title}\nfrom the front desk.` : `We’ll tell you when\n${book.title} is back.`}
      </p>
      <Sunrise />
      <div style={{ background: '#fff', padding: '20px 24px calc(48px + env(safe-area-inset-bottom))', display: 'flex', flexDirection: 'column' }}>
        {rows.map((row, i) => (
          <button
            key={row.label}
            type="button"
            onClick={row.onClick}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              minHeight: 68,
              color: 'var(--color-navy)',
              fontSize: 18,
              lineHeight: '24px',
              borderBottom: i < rows.length - 1 ? '1px solid var(--color-line)' : undefined,
            }}
          >
            {row.label}
            <Icon name={row.icon} />
          </button>
        ))}
      </div>
    </motion.div>
  )
}
