import { AnimatePresence, motion } from 'motion/react'
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { ease } from './ui'

const Ctx = createContext<(message: string) => void>(() => {})

/** Short confirmation that slides up above the tabs, e.g. toast('Renewed until 30 December'). */
export function useToast() {
  return useContext(Ctx)
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<{ id: number; text: string } | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const show = useCallback((text: string) => {
    window.clearTimeout(timer.current)
    setMsg({ id: Date.now(), text })
    timer.current = window.setTimeout(() => setMsg(null), 2800)
  }, [])
  return (
    <Ctx.Provider value={show}>
      {children}
      <div
        aria-live="polite"
        style={{ position: 'fixed', left: 0, right: 0, bottom: 'calc(84px + env(safe-area-inset-bottom))', zIndex: 50, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}
      >
        <AnimatePresence>
          {msg && (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.35, ease }}
              style={{
                maxWidth: 380,
                margin: '0 24px',
                padding: '14px 20px',
                borderRadius: 18,
                background: '#fff',
                color: 'var(--color-navy)',
                borderLeft: '4px solid var(--color-orange)',
                fontSize: 16,
                lineHeight: '22px',
                boxShadow: '0 12px 30px rgba(13,48,80,0.25)',
              }}
            >
              {msg.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  )
}
