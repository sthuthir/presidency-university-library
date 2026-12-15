import { motion, useReducedMotion } from 'motion/react'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../components/Toast'
import { ease, PillButton, Screen, TopBar } from '../../components/ui'
import { getBook } from '../../data/books'
import { BookNotFound, floorShort, numberIn } from './parts'

// The floor plan from the design: two columns of five racks, with a path from the entrance.
const ROWS = [12, 62, 112, 162, 212]
const LEFT_X = 12
const RIGHT_X = 212
const RACK_W = 118
const RACK_H = 34
const START = { x: 171, y: 284 }

/** Puts a rack number on the plan: even racks on the right, odd on the left. */
function rackPosition(rack: number) {
  const right = rack % 2 === 0
  const row = Math.floor(rack / 2) % ROWS.length
  return { right, x: right ? RIGHT_X : LEFT_X, y: ROWS[row] }
}

export default function ShelfDirections() {
  const { id = '' } = useParams()
  const book = getBook(id)
  const navigate = useNavigate()
  const toast = useToast()
  const reduce = useReducedMotion()
  if (!book) return <BookNotFound />

  const rackNo = Number(numberIn(book.rack)) || 1
  const pos = rackPosition(rackNo)
  const midY = pos.y + RACK_H / 2
  // Up from the entrance, round a 20px corner, then across to the rack.
  const path = pos.right
    ? `M${START.x} ${START.y - 2}V${midY + 20}A20 20 0 0 1 ${START.x + 20} ${midY}H${RIGHT_X - 8}`
    : `M${START.x} ${START.y - 2}V${midY + 20}A20 20 0 0 0 ${START.x - 20} ${midY}H${LEFT_X + RACK_W + 8}`

  const floor = floorShort(book.floor)
  const shelf = numberIn(book.shelf)
  const directions = `On the ${book.floor.toLowerCase()}, start at the entrance and walk straight ahead. Turn ${pos.right ? 'right' : 'left'} at ${book.rack}. The book is on ${book.shelf.toLowerCase()}, call number ${book.callNumber}.`
  const draw = { duration: reduce ? 0 : 0.9, ease, delay: reduce ? 0 : 0.35 }
  const after = reduce ? 0 : 1.15

  return (
    <Screen bg="orange">
      <TopBar dark={false} />

      <div style={{ flex: 1, minHeight: 340, padding: '20px 24px 0', display: 'flex', justifyContent: 'center' }}>
        <svg viewBox="0 0 342 310" width="100%" style={{ maxWidth: 342, height: 'auto', overflow: 'visible' }} role="img" aria-label={directions}>
          {ROWS.flatMap((y) =>
            [LEFT_X, RIGHT_X].map((x) =>
              x === pos.x && y === pos.y ? null : (
                <rect key={`${x}-${y}`} x={x} y={y} width={RACK_W} height={RACK_H} rx={17} fill="none" stroke="#000" strokeWidth={1.5} />
              ),
            ),
          )}

          {/* The target rack fills in once the line arrives */}
          <rect x={pos.x} y={pos.y} width={RACK_W} height={RACK_H} rx={17} fill="none" stroke="#000" strokeWidth={1.5} />
          <motion.rect
            x={pos.x}
            y={pos.y}
            width={RACK_W}
            height={RACK_H}
            rx={17}
            fill="#0D3050"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease, delay: after }}
          />
          <motion.text
            x={pos.x + RACK_W / 2}
            y={midY}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#fff"
            style={{ fontSize: 16 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: after + 0.1 }}
          >
            {book.rack}
          </motion.text>

          <motion.path
            d={path}
            fill="none"
            stroke="#0D3050"
            strokeWidth={5}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={draw}
          />

          {/* Start here */}
          <motion.circle
            cx={START.x}
            cy={START.y}
            r={13}
            fill="#0D3050"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.4, ease }}
          />
          <circle cx={START.x} cy={START.y} r={5} fill="#fff" />
          {!reduce && (
            <motion.circle
              cx={START.x}
              cy={START.y}
              r={13}
              fill="none"
              stroke="#0D3050"
              strokeWidth={2}
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 2, opacity: 0 }}
              transition={{ duration: 1.6, repeat: 2, ease: 'easeOut', delay: 0.2 }}
            />
          )}
          <text x={START.x + 23} y={START.y} dominantBaseline="central" fill="#000" style={{ fontSize: 16 }}>
            Start here
          </text>
        </svg>
      </div>

      <motion.div
        className="bg-white"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease, delay: 0.1 }}
        style={{ borderTopLeftRadius: 36, borderTopRightRadius: 36, padding: '28px 24px 48px', marginTop: 28 }}
      >
        <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Directions to {book.title}</h1>
        <div style={{ display: 'flex' }}>
          <Stat label="Floor" value={floor} />
          <Stat label="Rack" value={numberIn(book.rack)} divider />
          <Stat label="Shelf" value={shelf} divider last />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72, gap: 16 }}>
          <span style={{ fontSize: 20, lineHeight: '26px' }}>Look for</span>
          <span style={{ fontSize: 20, lineHeight: '26px', fontWeight: 500 }}>{book.callNumber}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <PillButton
            tone="navy"
            icon="wCheck"
            onClick={() => {
              toast(`Enjoy ${book.title}. Borrow it at the front desk.`)
              navigate(`/book/${book.id}`, { replace: true })
            }}
          >
            I found it
          </PillButton>
          <PillButton
            tone="outline-navy"
            arrow={false}
            style={{ boxShadow: 'inset 0 0 0 1px var(--color-navy)' }}
            to={`/chat?q=${encodeURIComponent(`I can’t find ${book.title} (${book.callNumber}) on ${book.rack}, ${book.shelf.toLowerCase()}`)}`}
          >
            I can't find it
          </PillButton>
        </div>
      </motion.div>
    </Screen>
  )
}

function Stat({ label, value, divider, last }: { label: string; value: string; divider?: boolean; last?: boolean }) {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        paddingLeft: divider ? 20 : 0,
        borderRight: last ? 'none' : '1px solid var(--color-line)',
      }}
    >
      <span style={{ fontSize: 16, lineHeight: '20px' }}>{label}</span>
      <span style={{ fontSize: 60, lineHeight: '60px' }}>{value}</span>
    </div>
  )
}

