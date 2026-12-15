import { motion } from 'motion/react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen, TopBar, ease } from '../../components/ui'
import { useToast } from '../../components/Toast'
import { useStore } from '../../data/store'
import { asset, brand } from '../../lib/asset'
import { RoundButton } from './parts'
import './start.css'

function Field({
  id,
  label,
  height,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  id: string
  label: string
  height: number
  type?: string
  value: string
  onChange: (v: string) => void
  placeholder: string
  autoComplete: string
}) {
  const [focus, setFocus] = useState(false)
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        height,
        flexShrink: 0,
        borderBottom: `1px solid ${focus ? '#FFFFFF' : '#7F95A9'}`,
        transition: 'border-color 0.25s',
      }}
    >
      <label htmlFor={id} className="visually-hidden">
        {label}
      </label>
      <input
        id={id}
        className="start-input"
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoCapitalize={type === 'password' ? 'off' : 'characters'}
        spellCheck={false}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
      />
    </div>
  )
}

export default function Login() {
  const { signIn, onboarded } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')

  // Sample data only: any college ID and password are accepted.
  function submit(e: FormEvent) {
    e.preventDefault()
    signIn()
    navigate(onboarded ? '/' : '/onboarding/1')
  }

  return (
    <Screen bg="navy">
      <TopBar onBack={() => navigate('/welcome')} />
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <motion.h1
          className="t-title"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          style={{ padding: '28px 24px 0', color: '#fff' }}
        >
          Who's reading?
        </motion.h1>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '72px 24px 24px' }}>
          <Field id="college-id" label="College ID" height={72} value={id} onChange={setId} placeholder="PU22PSY041" autoComplete="username" />
          <Field
            id="password"
            label="Password"
            height={96}
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="Password"
            autoComplete="current-password"
          />
          <div style={{ height: 72, display: 'flex', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => toast('Ask at the library front desk and they will reset your password.')}
              style={{ fontSize: 16, lineHeight: '20px', color: '#fff', textDecoration: 'underline', textUnderlineOffset: 3 }}
            >
              I forgot my password
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 24px 56px' }}>
          <img src={asset(brand.symbol)} alt="" width={64} height={46} style={{ display: 'block' }} />
          <RoundButton tone="white" label="Log in" type="submit" />
        </div>
      </form>
    </Screen>
  )
}
