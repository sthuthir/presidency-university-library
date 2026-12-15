import { motion, useReducedMotion } from 'motion/react'
import { ease } from '../../components/ui'

/** Rays from the design's sunrise: [x1, y1, x2, y2, width, navy?]. */
const rays: [number, number, number, number, number, boolean][] = [
  [107, 118, 73, 118, 5, true],
  [107.5, 109.6, 60, 103.4, 2, false],
  [109.2, 101.4, 76.3, 92.6, 5, false],
  [111.9, 93.5, 67.5, 75.1, 2, false],
  [115.6, 86, 86.1, 69, 5, true],
  [120.2, 79, 82.1, 49.8, 2, false],
  [125.7, 72.7, 101.7, 48.7, 5, false],
  [132, 67.2, 102.8, 29.1, 2, false],
  [139, 62.6, 122, 33.1, 5, true],
  [146.5, 58.9, 128.1, 14.5, 2, false],
  [154.4, 56.2, 145.6, 23.3, 5, false],
  [162.6, 54.5, 156.4, 7, 2, false],
  [171, 54, 171, 20, 5, true],
  [179.4, 54.5, 185.6, 7, 2, false],
  [187.6, 56.2, 196.4, 23.3, 5, false],
  [195.5, 58.9, 213.9, 14.5, 2, false],
  [203, 62.6, 220, 33.1, 5, true],
  [210, 67.2, 239.2, 29.1, 2, false],
  [216.3, 72.7, 240.3, 48.7, 5, false],
  [221.8, 79, 259.9, 49.8, 2, false],
  [226.4, 86, 255.9, 69, 5, true],
  [230.1, 93.5, 274.5, 75.1, 2, false],
  [232.8, 101.4, 265.7, 92.6, 5, false],
  [234.5, 109.6, 282, 103.4, 2, false],
  [235, 118, 269, 118, 5, true],
]

/** The sunrise on the orange alert. Rays draw out from the sun when it comes into view. */
export function Sun() {
  const reduce = useReducedMotion()
  return (
    <svg viewBox="0 0 342 120" width="100%" style={{ maxWidth: 342, height: 'auto', display: 'block', alignSelf: 'center' }} aria-hidden>
      {rays.map(([x1, y1, x2, y2, w, navy], i) => (
        <motion.path
          key={i}
          d={`M${x1} ${y1}L${x2} ${y2}`}
          stroke={navy ? '#0D3050' : '#FFFFFF'}
          strokeWidth={w}
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease, delay: 0.15 + Math.abs(i - 12) * 0.025 }}
        />
      ))}
      <motion.path
        d="M121 118A50 50 0 0 1 221 118Z"
        fill="#0D3050"
        initial={reduce ? false : { y: 16, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease }}
      />
    </svg>
  )
}

/** The pill switch from the design: navy with an orange knob when on, outlined grey when off. */
export function Switch({ on, onChange, labelledBy }: { on: boolean; onChange: (v: boolean) => void; labelledBy?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-labelledby={labelledBy}
      onClick={() => onChange(!on)}
      style={{
        width: 56,
        height: 32,
        borderRadius: 16,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: on ? 'flex-end' : 'flex-start',
        padding: on ? '0 4px' : '0 3px',
        background: on ? 'var(--color-navy)' : 'transparent',
        boxShadow: on ? 'none' : 'inset 0 0 0 1.5px var(--color-muted)',
        transition: 'background 0.2s, box-shadow 0.2s',
      }}
    >
      <motion.span
        layout
        transition={{ duration: 0.25, ease }}
        style={{
          width: on ? 24 : 22,
          height: on ? 24 : 22,
          borderRadius: 12,
          background: on ? 'var(--color-orange)' : 'var(--color-muted)',
          display: 'block',
        }}
      />
    </button>
  )
}
