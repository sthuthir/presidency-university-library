import { motion } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../../components/Toast'
import { ease, Icon, Screen, Section, TopBar } from '../../components/ui'
import { borrowRules, useStore, type Role } from '../../data/store'
import { asset, brand } from '../../lib/asset'
import { numberWord } from '../../lib/hours'
import { Avatar, Secrets } from './parts'

export default function Profile() {
  const { user, finds, saved, setRole, signOut, resetDemo } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const rules = borrowRules[user.role]
  const hiding = 5 - finds.length

  return (
    <Screen bg="white">
      {/* ---------- You ---------- */}
      <div className="bg-navy" style={{ paddingBottom: 56 }}>
        <TopBar />
        <motion.h1 className="t-title" style={{ padding: '28px 24px 24px' }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
          {user.fullName}
        </motion.h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '8px 24px 0' }}>
          <Avatar name={user.name} size={72} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div className="t-lead" style={{ lineHeight: '26px' }}>
              {user.course}
            </div>
            <div className="t-body t-sky">
              {rules.label}, {numberWord(rules.books)} books for {rules.days} days
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Secrets ---------- */}
      <Section bg="orange" under="navy" name="Secrets found" sheetStyle={{ gap: 32 }}>
        <h2 className="t-heading" style={{ maxWidth: 300 }}>
          {finds.length === 0
            ? 'Five secrets are hiding in the library'
            : hiding === 0
              ? 'All five secrets found'
              : `${capital(numberWord(finds.length))} ${finds.length === 1 ? 'secret' : 'secrets'} found, ${numberWord(hiding)} still hiding`}
        </h2>
        <Secrets found={finds} />
      </Section>

      {/* ---------- Saved ---------- */}
      <Section bg="navy" under="orange" name="Saved for later">
        <h2 className="t-heading">Saved for later</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Tile to="/kit" label="Semester kits" bg="#fff" radius="75px 20px 20px 20px" align="end" icon={<Icon name="nCap" />} i={0} />
          <Tile to="/search?q=" label="Lists" bg="var(--color-sky)" radius="20px 75px 20px 20px" icon={<Icon name="nBooks" />} i={1} />
          <Tile
            to={saved.length ? `/book/${saved[0]}` : '/explore'}
            label={`Selected books${saved.length ? ` (${saved.length})` : ''}`}
            bg="var(--color-sky)"
            radius="20px 20px 20px 75px"
            align="end"
            icon={<Icon name="nBookmark" />}
            i={2}
          />
          <Tile to="/rabbit-hole/dreams" label="Rabbit holes" bg="#fff" radius="20px 20px 75px 20px" icon={<img src={asset(brand.rabbit)} alt="" width={38} height={40} />} i={3} />
        </div>
      </Section>

      {/* ---------- Settings ---------- */}
      <Section bg="white" under="navy" name="Settings" sheetStyle={{ paddingBottom: 64 }}>
        <h2 className="t-heading">Settings</h2>
        <div className="row-list">
          <RowLink to="/alerts">Alerts</RowLink>
          <RowLink to="/onboarding/2">Change my interests</RowLink>
          <RowLink onClick={() => toast('Reading history is off. Only you can see what you borrow.')}>Reading history and privacy</RowLink>
          <div className="row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12, padding: '18px 0' }}>
            <span className="t-body">Show the app as</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(Object.keys(borrowRules) as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  aria-pressed={user.role === r}
                  style={{
                    height: 40,
                    padding: '0 14px',
                    borderRadius: 20,
                    fontSize: 16,
                    boxShadow: 'inset 0 0 0 1px var(--color-navy)',
                    background: user.role === r ? 'var(--color-navy)' : 'transparent',
                    color: user.role === r ? '#fff' : 'var(--color-navy)',
                    transition: 'background .2s, color .2s',
                  }}
                >
                  {borrowRules[r].label}
                </button>
              ))}
            </div>
          </div>
          <RowLink
            onClick={() => {
              resetDemo()
              toast('Sample data reset')
              navigate('/welcome')
            }}
          >
            Reset the demo
          </RowLink>
          <RowLink
            onClick={() => {
              signOut()
              navigate('/welcome')
            }}
          >
            Log out
          </RowLink>
        </div>
      </Section>
    </Screen>
  )
}

function capital(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function Tile({ to, label, bg, radius, icon, align, i }: { to: string; label: string; bg: string; radius: string; icon: ReactNode; align?: 'end'; i: number }) {
  const style: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: align === 'end' ? 'flex-end' : 'flex-start',
    height: 150,
    padding: 20,
    borderRadius: radius,
    background: bg,
    color: 'var(--color-navy)',
  }
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease, delay: i * 0.07 }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.97 }}
    >
      <Link to={to} style={style}>
        {icon}
        <span style={{ fontSize: 20, lineHeight: '26px', fontWeight: 500, textAlign: align === 'end' ? 'right' : 'left', maxWidth: 125 }}>{label}</span>
      </Link>
    </motion.div>
  )
}

function RowLink({ to, onClick, children }: { to?: string; onClick?: () => void; children: ReactNode }) {
  const inner = (
    <>
      <span className="t-body">{children}</span>
      <Icon name="nArrowRight" />
    </>
  )
  return to ? (
    <Link to={to} className="row">
      {inner}
    </Link>
  ) : (
    <button type="button" className="row" onClick={onClick}>
      {inner}
    </button>
  )
}
