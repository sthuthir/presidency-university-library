import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { PillButton, Screen, ease } from '../../components/ui'
import { useStore } from '../../data/store'
import { asset, brand } from '../../lib/asset'

// Rays from the Paper sunrise (1.1 Welcome), each drawn from the sun outwards.
const RAYS =
  'M59.0 300.0L-87.0 300.0M59.3 291.1L3.4 287.4M60.2 282.2L-41.0 268.9M61.6 273.5L6.7 262.5M63.6 264.8L-77.4 227.0M66.2 256.3L13.2 238.3M69.4 248.0L-24.9 208.9M73.0 239.8L22.8 215.1M77.2 232.0L-49.2 159.0M81.9 224.4L35.4 193.3M87.1 217.2L6.2 155.1M92.7 210.3L50.6 173.4M98.8 203.8L-4.4 100.6M105.3 197.7L68.4 155.6M112.2 192.1L50.1 111.2M119.4 186.9L88.3 140.4M127.0 182.2L54.0 55.8M134.8 178.0L110.1 127.8M143.0 174.4L103.9 80.1M151.3 171.2L133.3 118.2M159.8 168.6L122.0 27.6M168.5 166.6L157.5 111.7M177.2 165.2L163.9 64.0M186.1 164.3L182.4 108.4M195.0 164.0L195.0 18.0M203.9 164.3L207.6 108.4M212.8 165.2L226.1 64.0M221.5 166.6L232.5 111.7M230.2 168.6L268.0 27.6M238.7 171.2L256.7 118.2M247.0 174.4L286.1 80.1M255.2 178.0L279.9 127.8M263.0 182.2L336.0 55.8M270.6 186.9L301.7 140.4M277.8 192.1L339.9 111.2M284.7 197.7L321.6 155.6M291.2 203.8L394.4 100.6M297.3 210.3L339.4 173.4M302.9 217.2L383.8 155.1M308.1 224.4L354.6 193.3M312.8 232.0L439.2 159.0M317.0 239.8L367.2 215.1M320.6 248.0L414.9 208.9M323.8 256.3L376.8 238.3M326.4 264.8L467.4 227.0M328.4 273.5L383.3 262.5M329.8 282.2L431.0 268.9M330.7 291.1L386.6 287.4M331.0 300.0L477.0 300.0'
    .split('M')
    .filter(Boolean)
    .map((s) => `M${s}`)

/** The sun rises over the horizon while its rays draw outwards from the middle. */
function Sunrise() {
  const mid = (RAYS.length - 1) / 2
  return (
    <svg
      viewBox="0 0 390 300"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden
      style={{ display: 'block', width: '100%', height: 300, flexShrink: 0, overflow: 'visible' }}
    >
      <defs>
        <clipPath id="welcome-horizon">
          <rect x="-200" y="-200" width="790" height="500" />
        </clipPath>
      </defs>
      <g clipPath="url(#welcome-horizon)">
        {RAYS.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            stroke="#FFFFFF"
            strokeWidth={1.5}
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease, delay: 0.35 + (Math.abs(i - mid) / mid) * 0.25 }}
          />
        ))}
        <motion.path
          d="M83 300A112 112 0 0 1 307 300Z"
          fill="#EE7D23"
          initial={{ y: 70 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.1 }}
        />
      </g>
    </svg>
  )
}

export default function Welcome() {
  const { signedIn, onboarded } = useStore()
  return (
    <Screen bg="navy">
      <div style={{ padding: '28px 24px 0' }}>
        <img src={asset(brand.logo)} alt="Presidency University" width={240} height={42} style={{ display: 'block', width: 240, height: 42, objectFit: 'contain', objectPosition: 'left center' }} />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease, delay: 0.05 }}
        style={{ flex: 1, padding: '56px 24px 24px' }}
      >
        <h1 className="t-title" style={{ color: '#fff' }}>
          Your gateway
          <br />
          to knowledge
        </h1>
      </motion.div>
      <Sunrise />
      <div
        style={{
          position: 'relative',
          background: '#fff',
          minHeight: 212,
          padding: '0 24px 24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 20,
        }}
      >
        <PillButton tone="navy" to="/login">
          Log in with university ID
        </PillButton>
        {signedIn && (
          <Link to={onboarded ? '/' : '/onboarding/1'} className="link" style={{ fontSize: 16, lineHeight: '20px', color: 'var(--color-navy)' }}>
            {onboarded ? 'Continue to Home' : 'Continue setting up'}
          </Link>
        )}
      </div>
    </Screen>
  )
}
