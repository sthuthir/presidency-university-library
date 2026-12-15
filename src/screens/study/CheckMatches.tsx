import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Icon, Screen, TopBar, ease } from '../../components/ui'
import { useToast } from '../../components/Toast'
import { getCourse, newKit, useKits } from './data'
import { Tick } from './parts'

export default function CheckMatches() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { kits, saveKit } = useKits()
  const course = getCourse(params.get('course'))
  const editing = kits.find((k) => k.id === params.get('kit'))

  const [on, setOn] = useState<string[]>(() => editing?.items ?? course.matches.filter((m) => m.on).map((m) => m.id))
  const toggle = (id: string) => setOn((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))
  const count = on.length

  function save() {
    if (!count) return
    const items = course.matches.filter((m) => on.includes(m.id)).map((m) => m.id)
    const kit = editing ? { ...editing, items } : newKit(course, items)
    saveKit(kit)
    toast(editing ? 'Your kit is updated' : `Saved to your ${course.name} kit`)
    navigate(`/kit/${kit.id}`, { replace: !!editing })
  }

  return (
    <Screen bg="orange">
      <TopBar dark={false} />
      <h1 className="t-title" style={{ padding: '28px 24px 0', maxWidth: 324, color: '#000' }}>
        Which of these belong?
      </h1>

      <ul style={{ listStyle: 'none', margin: 0, display: 'flex', flexDirection: 'column', flexGrow: 1, padding: '36px 24px 0' }}>
        {course.matches.map((m, i) => {
          const ticked = on.includes(m.id)
          const last = i === course.matches.length - 1
          return (
            <li key={m.id} style={{ borderTop: '1px solid #000', borderBottom: last ? '1px solid #000' : undefined }}>
              <button
                type="button"
                onClick={() => toggle(m.id)}
                aria-pressed={ticked}
                aria-label={`${m.label}: ${ticked ? 'in your kit. Tap to leave it out' : 'left out. Tap to add it back'}`}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, width: '100%', minHeight: 84, color: '#000' }}
              >
                <span style={{ position: 'relative', fontSize: 22, lineHeight: '28px', maxWidth: 270 }}>
                  {m.label}
                  <motion.span
                    aria-hidden
                    initial={false}
                    animate={{ scaleX: ticked ? 0 : 1 }}
                    transition={{ duration: 0.35, ease }}
                    style={{ position: 'absolute', left: 0, right: 0, top: '55%', height: 1.5, background: '#000', transformOrigin: 'left center' }}
                  />
                </span>
                <span style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexShrink: 0 }}>
                  <AnimatePresence mode="wait" initial={false}>
                    {ticked ? (
                      <Tick key="tick" />
                    ) : (
                      <motion.span
                        key="undo"
                        initial={{ opacity: 0, x: 6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 6 }}
                        transition={{ duration: 0.25, ease }}
                        className="link"
                        style={{ fontSize: 18, lineHeight: '24px', textUnderlineOffset: 2 }}
                      >
                        Undo
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <motion.button
        type="button"
        onClick={save}
        disabled={!count}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2, ease }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          padding: '0 24px',
          margin: '36px 0 56px',
          height: 64,
          color: '#000',
          opacity: count ? 1 : 0.5,
        }}
      >
        <span style={{ fontSize: 22, lineHeight: '28px', fontWeight: 500 }}>
          {count ? `Save ${count} to my kit` : 'Tick at least one'}
        </span>
        <span
          style={{ width: 64, height: 64, borderRadius: 32, background: 'var(--color-navy)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
        >
          <Icon name="wArrowRight" />
        </span>
      </motion.button>
    </Screen>
  )
}
