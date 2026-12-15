import { motion } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ease, Icon } from '../../components/ui'

/** Ambient keyframes used on the Explore screens. Reduced motion is handled in global.css. */
export const exploreKeyframes = `
@keyframes ex-pulse { 0%, 100% { transform: scale(1); opacity: 1 } 50% { transform: scale(1.035); opacity: .6 } }
@keyframes ex-dot { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.18) } }
@keyframes ex-twinkle { 0%, 100% { opacity: 1 } 50% { opacity: .25 } }
@keyframes ex-wiggle { 0%, 100% { rotate: 11deg } 50% { rotate: 14deg } }
@keyframes ex-ears { 0%, 86%, 100% { transform: rotate(0) } 90% { transform: rotate(-6deg) } 94% { transform: rotate(4deg) } }
@keyframes ex-peek { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-5px) } }
`

export function Keyframes({ css = exploreKeyframes }: { css?: string }) {
  return <style>{css}</style>
}

/** White (or navy) 56px circle with an arrow, used under big covers. */
export function ArrowCircle({ to, label, tone = 'white' }: { to: string; label: string; tone?: 'white' | 'navy' }) {
  return (
    <motion.div whileTap={{ scale: 0.94 }} whileHover={{ scale: 1.05 }} transition={{ duration: 0.2, ease }} style={{ flexShrink: 0 }}>
      <Link
        to={to}
        aria-label={label}
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          background: tone === 'white' ? '#fff' : 'var(--color-navy)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={tone === 'white' ? 'nArrowRight' : 'wArrowRight'} />
      </Link>
    </motion.div>
  )
}

/** A coloured sheet with rounded top corners sitting on the colour above. Accepts any CSS colour. */
export function Sheet({ bg, under, children, style, grow }: { bg: string; under: string; children: ReactNode; style?: CSSProperties; grow?: boolean }) {
  return (
    <section style={{ background: under, display: 'flex', width: '100%', flex: grow ? 1 : undefined }}>
      <div style={{ background: bg, borderTopLeftRadius: 36, borderTopRightRadius: 36, width: '100%', ...style }}>{children}</div>
    </section>
  )
}

/** Underlined text link in the design's style (44px tall touch target). */
export const linkStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  alignSelf: 'flex-start',
  height: 44,
  fontSize: 16,
  lineHeight: '24px',
  textDecoration: 'underline',
  textDecorationThickness: 1,
  textUnderlineOffset: 3,
}
