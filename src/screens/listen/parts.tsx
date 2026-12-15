import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { clock, waveBars } from './data'

/** The tick-mark timeline from the design. Pass `onSeek` to make it a slider. */
export function Waveform({
  progress,
  played,
  rest,
  head,
  duration,
  onSeek,
  label = 'Position',
}: {
  progress: number
  played: string
  rest: string
  head: string
  duration?: number
  onSeek?: (fraction: number) => void
  label?: string
}) {
  const ref = useRef<SVGSVGElement>(null)
  const p = Math.max(0, Math.min(1, progress))
  const headX = Math.max(1.5, Math.min(388.5, p * 390))
  const dragging = useRef(false)

  const seekFrom = (e: PointerEvent<SVGSVGElement>) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box || !onSeek) return
    onSeek(Math.max(0, Math.min(1, (e.clientX - box.left) / box.width)))
  }
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (!onSeek || !duration) return
    const step = 5 / duration
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onSeek(Math.min(1, p + step))
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onSeek(Math.max(0, p - step))
    else if (e.key === 'Home') onSeek(0)
    else if (e.key === 'End') onSeek(1)
    else return
    e.preventDefault()
  }

  const playedD = waveBars.filter((b) => b.x < headX - 2).map((b) => `M${b.x} ${b.tall ? '6V50' : '15V41'}`).join('')
  const restD = waveBars.filter((b) => b.x > headX + 2).map((b) => `M${b.x} ${b.tall ? '6V50' : '15V41'}`).join('')

  const interactive = !!onSeek
  return (
    <svg
      ref={ref}
      viewBox="0 0 390 56"
      preserveAspectRatio="none"
      width="100%"
      height="56"
      style={{ display: 'block', cursor: interactive ? 'pointer' : undefined, touchAction: interactive ? 'none' : undefined }}
      {...(interactive
        ? {
            role: 'slider',
            tabIndex: 0,
            'aria-label': label,
            'aria-valuemin': 0,
            'aria-valuemax': Math.round(duration ?? 100),
            'aria-valuenow': Math.round(p * (duration ?? 100)),
            'aria-valuetext': duration ? `${clock(p * duration)} of ${clock(duration)}` : undefined,
            onKeyDown: onKey,
            onPointerDown: (e: PointerEvent<SVGSVGElement>) => {
              dragging.current = true
              e.currentTarget.setPointerCapture(e.pointerId)
              seekFrom(e)
            },
            onPointerMove: (e: PointerEvent<SVGSVGElement>) => dragging.current && seekFrom(e),
            onPointerUp: () => (dragging.current = false),
            onPointerCancel: () => (dragging.current = false),
          }
        : { 'aria-hidden': true })}
    >
      <path d={playedD} stroke={played} strokeWidth="1.75" vectorEffect="non-scaling-stroke" />
      <path d={restD} stroke={rest} strokeWidth="1.75" vectorEffect="non-scaling-stroke" />
      <path d={`M${headX} 1V55`} stroke={head} strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export const listenKeyframes = `
@keyframes ls-wave { 0% { opacity: .2; transform: translateX(-8px) } 45% { opacity: 1 } 100% { opacity: .2; transform: translateX(8px) } }
@keyframes ls-eq { 0%, 100% { transform: scaleY(1) } 50% { transform: scaleY(.55) } }
`
