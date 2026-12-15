import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { Cover, PillButton, Screen, ease } from '../../components/ui'
import { useStore } from '../../data/store'
import { getBook } from '../../data/books'
import { firstShelf, type OnboardingAnswers } from './parts'

/** A spine or block that grows up from the shelf. */
function Spine({ delay, style }: { delay: number; style: CSSProperties }) {
  return (
    <motion.div
      aria-hidden
      initial={{ scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={{ duration: 0.7, ease, delay }}
      style={{ flexShrink: 0, transformOrigin: 'bottom', ...style }}
    />
  )
}

/** A cover that slides up onto the shelf. */
function ShelfCover({ id, width, height, delay }: { id: string; width: number; height: number; delay: number }) {
  return (
    <motion.div
      initial={{ y: height * 0.6, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease, delay }}
      style={{ flexShrink: 0 }}
    >
      <Cover bookId={id} width={width} height={height} link style={{ borderRadius: '12px 12px 0 0' }} />
    </motion.div>
  )
}

export default function FirstShelf() {
  const { user, extra, interests } = useStore()
  const picks = ((extra.onboarding as Partial<OnboardingAnswers> | undefined)?.picks ?? []).filter((id) => getBook(id))
  const { recs, because } = firstShelf(picks, interests)
  const titles = because.map((id) => getBook(id)!.title)
  // "Klara and the Sun, and Sapiens" reads better than two bare "and"s.
  const reason = titles.join(titles.some((t) => t.includes(' and ')) ? ', and ' : ' and ')

  return (
    <Screen bg="orange">
      <motion.h1
        className="t-title"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease }}
        style={{ padding: '96px 24px 0', color: '#000' }}
      >
        Your first shelf,
        <br />
        {user.name}
      </motion.h1>

      <div
        style={{
          flex: 1,
          minHeight: 260,
          marginTop: 24,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 8,
          paddingLeft: 24,
          borderBottom: '2px solid #000',
          overflow: 'hidden',
        }}
      >
        <Spine delay={0.15} style={{ width: 38, height: 212, background: 'var(--color-navy)', borderRadius: '19px 19px 0 0' }} />
        <ShelfCover id={recs[0]} width={132} height={198} delay={0.25} />
        <Spine delay={0.35} style={{ width: 30, height: 150, background: '#fff' }} />
        <ShelfCover id={recs[1]} width={110} height={168} delay={0.4} />
        <Spine delay={0.5} style={{ flex: '1 0 40px', height: 224, background: 'var(--color-sky)', borderTopLeftRadius: 40 }} />
      </div>

      <div
        style={{
          background: '#fff',
          minHeight: 244,
          padding: '32px 24px 48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 28,
        }}
      >
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.5 }}
          style={{ fontSize: 22, lineHeight: '30px', color: 'var(--color-navy)' }}
        >
          Picked because you pulled out {reason}.
        </motion.p>
        <PillButton tone="navy" to="/">
          Start exploring
        </PillButton>
      </div>
    </Screen>
  )
}
