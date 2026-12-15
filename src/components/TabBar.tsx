import { motion } from 'motion/react'
import { NavLink } from 'react-router-dom'
import { ease } from './ui'

const tabs = [
  {
    to: '/',
    label: 'Home',
    path: 'M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z',
  },
  {
    to: '/explore',
    label: 'Explore',
    path: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm51.58,57.79-32,64a4.08,4.08,0,0,1-1.79,1.79l-64,32a4,4,0,0,1-5.37-5.37l32-64a4.08,4.08,0,0,1,1.79-1.79l64-32A4,4,0,0,1,179.58,81.79Z',
  },
  {
    to: '/listen',
    label: 'Listen',
    path: 'M232,128v56a24,24,0,0,1-24,24H192a24,24,0,0,1-24-24V144a24,24,0,0,1,24-24h23.65a87.71,87.71,0,0,0-87-80H128a88,88,0,0,0-87.64,80H64a24,24,0,0,1,24,24v40a24,24,0,0,1-24,24H48a24,24,0,0,1-24-24V128A104.11,104.11,0,0,1,201.89,54.66,103.41,103.41,0,0,1,232,128Z',
  },
]

/** Bottom tabs: Home, Explore, Listen. Put it last inside a <Screen>; it sticks to the bottom. */
export function TabBar() {
  return (
    <nav
      aria-label="Main"
      style={{
        position: 'sticky',
        bottom: 0,
        zIndex: 20,
        marginTop: 'auto',
        background: 'rgba(255,255,255,0.94)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderTop: '1px solid rgba(13,48,80,0.06)',
        padding: '6px 32px calc(10px + env(safe-area-inset-bottom))',
        display: 'flex',
        justifyContent: 'space-between',
      }}
    >
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.to === '/'} style={{ display: 'flex', alignItems: 'center', gap: 8, height: 48, position: 'relative' }}>
          {({ isActive }) => (
            <>
              <svg width="22" height="22" viewBox="0 0 256 256" aria-hidden>
                <path d={t.path} fill={isActive ? '#0D3050' : '#566778'} />
              </svg>
              <span style={{ fontSize: 16, lineHeight: '20px', fontWeight: isActive ? 700 : 400, color: isActive ? 'var(--color-navy)' : 'var(--color-muted)' }}>
                {t.label}
              </span>
              {isActive && (
                <motion.span
                  layoutId="tab-dot"
                  transition={{ duration: 0.4, ease }}
                  style={{ position: 'absolute', left: 8, bottom: 2, width: 6, height: 6, borderRadius: 3, background: 'var(--color-orange)' }}
                />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
