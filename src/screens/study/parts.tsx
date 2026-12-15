import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { Cover, ease } from '../../components/ui'
import { getBook } from '../../data/books'
import { getLocalBook } from './data'

/** A catalogue cover, or a drawn cover for kit books that aren't in the catalogue. */
export function AnyCover({ id, width, height, radius = 12, link = false, label }: { id: string; width: number; height: number; radius?: number; link?: boolean; label?: string }) {
  if (getBook(id)) return <Cover bookId={id} width={width} height={height} radius={radius} link={link} />
  const local = getLocalBook(id)
  return (
    <div style={{ width, height, borderRadius: radius, overflow: 'hidden', flexShrink: 0 }}>
    <svg
      role="img"
      aria-label={local ? `${local.title} by ${local.author}` : (label ?? 'Book cover')}
      width={width}
      height={height}
      viewBox="0 0 80 120"
      preserveAspectRatio="none"
      style={{ display: 'block' }}
    >
      <rect width="80" height="120" fill="#2F78BD" />
      <rect x="14" y="22" width="52" height="16" rx="8" fill="#FFFFFF" />
      <rect x="14" y="46" width="52" height="16" rx="8" fill="#A8D4F5" />
      <rect x="14" y="70" width="52" height="16" rx="8" fill="#0D3050" />
      <circle cx="62" cy="102" r="8" fill="#EE7D23" />
    </svg>
    </div>
  )
}

/** The navy tick from the design that pops in. */
export function Tick({ size = 30, delay = 0 }: { size?: number; delay?: number }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 30 30"
      aria-hidden
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.4, opacity: 0 }}
      transition={{ duration: 0.35, ease, delay }}
      style={{ display: 'block', flexShrink: 0 }}
    >
      <circle cx="15" cy="15" r="15" fill="#0D3050" />
      <motion.path
        d="M9.5 15.5l3.8 3.8 7.4-8"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, ease, delay: delay + 0.12 }}
      />
    </motion.svg>
  )
}

export const plainButton: CSSProperties = { display: 'flex', alignItems: 'center', width: '100%', textAlign: 'left' }
