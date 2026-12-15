import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRef, useState, type ChangeEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Chip, Icon, PillButton, Screen, TopBar, ease } from '../../components/ui'
import { useToast } from '../../components/Toast'
import { daysUntil } from '../../data/store'
import { asset } from '../../lib/asset'
import { courses, getCourse, sampleCourse, useKits } from './data'

const cameraIcon = '7ZEBPR1GTPE7T8EEGNH1NKWPBW.svg'

/** The syllabus inside a camera frame. The orange line sweeps while a photo is being read. */
function SyllabusArt({ reading }: { reading: boolean }) {
  const reduce = useReducedMotion()
  return (
    <svg viewBox="0 0 342 250" width="100%" style={{ display: 'block', maxHeight: 250 }} aria-hidden>
      <path
        d="M2 50V26A24 24 0 0 1 26 2H50M292 2H316A24 24 0 0 1 340 26V50M340 200V224A24 24 0 0 1 316 248H292M50 248H26A24 24 0 0 1 2 224V200"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <motion.g initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: 0.1 }}>
        <rect x="101" y="34" width="140" height="182" rx="18" fill="#FFFFFF" />
        <circle cx="131" cy="66" r="12" fill="#EE7D23" />
        <path d="M121 100H221M121 116H221M121 132H190" stroke="#0D3050" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M121 152V192H161A40 40 0 0 0 121 152Z" fill="#0D3050" />
        <path d="M221 152V192H181A40 40 0 0 1 221 152Z" fill="#2F78BD" />
      </motion.g>
      <motion.path
        d="M14 125H328"
        stroke="#EE7D23"
        strokeWidth="2.5"
        strokeLinecap="round"
        animate={reading && !reduce ? { y: [0, -85, 85, 0] } : { y: 0 }}
        transition={reading ? { duration: 1.4, ease: 'easeInOut', repeat: Infinity } : { duration: 0.3 }}
      />
    </svg>
  )
}

export default function SemesterKit() {
  const navigate = useNavigate()
  const toast = useToast()
  const { kits } = useKits()
  const fileRef = useRef<HTMLInputElement>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [reading, setReading] = useState(false)

  function onPhoto(e: ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.length) return
    setReading(true)
    // In the demo any photo reads as the sample course.
    window.setTimeout(() => {
      toast(`Found ${sampleCourse.name} in your syllabus`)
      navigate(`/kit/check?course=${sampleCourse.id}&from=photo`)
    }, 1500)
  }

  return (
    <Screen bg="navy">
      <TopBar />
      <h1 className="t-title" style={{ padding: '28px 24px 0', maxWidth: 348, color: '#fff' }}>
        Pack for the whole semester
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, gap: 32, padding: '36px 24px 32px' }}>
        <SyllabusArt reading={reading} />
        <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={onPhoto} style={{ display: 'none' }} aria-hidden tabIndex={-1} />
        <motion.button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={reading}
          whileTap={{ scale: 0.98 }}
          whileHover={{ scale: 1.01 }}
          transition={{ duration: 0.2, ease }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            height: 60,
            borderRadius: 30,
            padding: '0 20px 0 24px',
            background: 'var(--color-orange)',
            color: '#000',
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: 18, lineHeight: '24px', fontWeight: 500 }}>{reading ? 'Reading your syllabus…' : 'Photograph my syllabus'}</span>
          <img src={asset(cameraIcon)} width={24} height={24} alt="" style={{ display: 'block' }} />
        </motion.button>
      </div>

      <div
        style={{
          background: '#fff',
          color: 'var(--color-navy)',
          borderTopLeftRadius: 36,
          borderTopRightRadius: 36,
          padding: '28px 24px 40px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {kits.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 12 }}>
            <h2 style={{ fontSize: 20, lineHeight: '26px', fontWeight: 500 }}>Your kits</h2>
            <div className="row-list">
              {kits.map((k) => {
                const n = daysUntil(k.examDate)
                return (
                  <Link key={k.id} to={`/kit/${k.id}`} className="row" style={{ minHeight: 72, borderColor: 'var(--color-line)' }}>
                    <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ fontSize: 18, lineHeight: '24px', fontWeight: 500 }}>{getCourse(k.courseId).name}</span>
                      <span style={{ fontSize: 16, lineHeight: '22px', color: 'var(--color-muted)' }}>
                        {n > 1 ? `Exam in ${n} days` : n === 1 ? 'Exam tomorrow' : n === 0 ? 'Exam today' : 'Exam done'}
                      </span>
                    </span>
                    <Icon name="nArrowRight" />
                  </Link>
                )
              })}
            </div>
          </div>
        )}

        <h2 style={{ fontSize: 20, lineHeight: '26px', fontWeight: 500 }}>Or pick a course</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: 8, rowGap: 10 }}>
          {courses.map((c) => (
            <Chip key={c.id} active={picked === c.id} onClick={() => setPicked(picked === c.id ? null : c.id)}>
              {c.name}
            </Chip>
          ))}
        </div>
        <AnimatePresence initial={false}>
          {picked && (
            <motion.div
              key="go"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{ paddingTop: 8 }}>
                <PillButton tone="navy" to={`/kit/check?course=${picked}`}>
                  Continue with {getCourse(picked).name}
                </PillButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Screen>
  )
}
