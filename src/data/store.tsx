import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getBook } from './books'

// Everything is sample data kept in the browser (localStorage). There is no server or database.

export type Role = 'student' | 'faculty' | 'researcher'

export const borrowRules: Record<Role, { label: string; books: number; days: number }> = {
  student: { label: 'Student', books: 3, days: 14 },
  faculty: { label: 'Faculty', books: 10, days: 30 },
  researcher: { label: 'Research scholar', books: 5, days: 30 },
}

export const fineRules = {
  perDay: 2,
  blockAt: 100,
  lostProcessingFee: 100,
  holdDays: 3,
  maxRenewals: 2,
}

export type Loan = { id: string; bookId: string; borrowedOn: string; dueOn: string; renewals: number }
export type Reservation = { id: string; bookId: string; placedOn: string; status: 'ready' | 'waiting'; readyUntil?: string; queue?: number }
export type Charge = { id: string; bookId: string; amount: number; daysLate: number; returnedOn: string }
export type Payment = { id: string; bookId: string; amount: number; paidOn: string }
export type EggId = 'rabbit' | '42' | 'spine' | 'night' | 'shelf-zero'

export type State = {
  version: number
  signedIn: boolean
  onboarded: boolean
  user: { name: string; fullName: string; role: Role; course: string; id: string }
  loans: Loan[]
  reservations: Reservation[]
  charges: Charge[]
  payments: Payment[]
  saved: string[]
  finds: EggId[]
  interests: string[]
  alerts: { topics: string[]; frequency: 'daily' | 'weekly' | 'monthly'; channels: string[] }
  /** Free space for screens to keep their own small state. */
  extra: Record<string, unknown>
}

const KEY = 'pu-library-demo'
const VERSION = 1

const DAY = 86_400_000
export function today(): Date {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  return d
}
export function addDays(date: Date | string, days: number): Date {
  return new Date(new Date(date).getTime() + days * DAY)
}
export function iso(d: Date): string {
  return d.toISOString()
}
/** Whole days from today to `date` (negative when it's in the past). */
export function daysUntil(date: string | Date): number {
  const a = today().getTime()
  const b = new Date(date)
  b.setHours(12, 0, 0, 0)
  return Math.round((b.getTime() - a) / DAY)
}
export function weekday(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-IN', { weekday: 'long' })
}
export function shortDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })
}
/** "today", "tomorrow", "Friday", "this Friday", or "12 December". */
export function friendlyDay(date: string | Date): string {
  const n = daysUntil(date)
  if (n === 0) return 'today'
  if (n === 1) return 'tomorrow'
  if (n === -1) return 'yesterday'
  if (n > 1 && n < 7) return weekday(date)
  if (n < -1 && n > -7) return `last ${weekday(date)}`
  return shortDate(date)
}

function seed(): State {
  const t = today()
  return {
    version: VERSION,
    signedIn: false,
    onboarded: false,
    user: { name: 'Ananya', fullName: 'Ananya Rao', role: 'student', course: 'Psychology, second year', id: 'PU22PSY041' },
    loans: [
      { id: 'l1', bookId: 'computer-networks', borrowedOn: iso(addDays(t, -17)), dueOn: iso(addDays(t, -3)), renewals: 0 },
      { id: 'l2', bookId: 'ignited-minds', borrowedOn: iso(addDays(t, -10)), dueOn: iso(addDays(t, 4)), renewals: 0 },
    ],
    reservations: [
      { id: 'r1', bookId: 'tell-tale-brain', placedOn: iso(addDays(t, -5)), status: 'ready', readyUntil: iso(addDays(t, 3)) },
    ],
    charges: [{ id: 'c1', bookId: 'design-everyday-things', amount: 20, daysLate: 10, returnedOn: iso(addDays(t, -14)) }],
    payments: [
      { id: 'p1', bookId: 'wings-of-fire', amount: 8, paidOn: iso(addDays(t, -95)) },
      { id: 'p2', bookId: 'operating-systems', amount: 4, paidOn: iso(addDays(t, -135)) },
    ],
    saved: ['why-we-sleep', 'cosmos'],
    finds: ['rabbit', '42'],
    interests: ['Psychology', 'Neuroscience', 'Fiction'],
    alerts: { topics: ['Psychology', 'New arrivals'], frequency: 'weekly', channels: ['In the app', 'Email'] },
    extra: {},
  }
}

function load(): State {
  // ?demo in the URL skips login with fresh sample data (handy for screenshots and sharing a deep link).
  if (typeof location !== 'undefined' && new URLSearchParams(location.search).has('demo')) {
    return { ...seed(), signedIn: true, onboarded: true }
  }
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as State
      if (s.version === VERSION) return s
    }
  } catch {
    /* ignore */
  }
  return seed()
}

type Actions = {
  signIn: (role?: Role) => void
  signOut: () => void
  finishOnboarding: (patch?: Partial<Pick<State, 'interests' | 'alerts'>>) => void
  setRole: (role: Role) => void
  renew: (loanId: string) => { ok: boolean; reason?: string }
  reserve: (bookId: string) => Reservation
  cancelReservation: (id: string) => void
  toggleSave: (bookId: string) => void
  addFind: (egg: EggId) => void
  setInterests: (interests: string[]) => void
  setAlerts: (alerts: State['alerts']) => void
  setExtra: (key: string, value: unknown) => void
  resetDemo: () => void
}

type Derived = {
  rules: (typeof borrowRules)[Role]
  overdue: Loan[]
  /** Fines on books still out, growing every day. */
  liveFines: { loan: Loan; amount: number; daysLate: number }[]
  finesTotal: number
  borrowingBlocked: boolean
  freeSlots: number
  readyReservations: Reservation[]
}

const Ctx = createContext<(State & Actions & Derived) | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* ignore */
    }
  }, [state])

  const patch = useCallback((fn: (s: State) => State) => setState((s) => fn(s)), [])

  const renew = useCallback(
    (loanId: string) => {
      const loan = state.loans.find((l) => l.id === loanId)
      if (!loan) return { ok: false, reason: 'That loan was not found.' }
      if (daysUntil(loan.dueOn) < 0) return { ok: false, reason: 'Late books can’t be renewed. Please return it to the front desk.' }
      if (loan.renewals >= fineRules.maxRenewals) return { ok: false, reason: 'You’ve renewed this book twice already.' }
      const days = borrowRules[state.user.role].days
      patch((s) => ({
        ...s,
        loans: s.loans.map((l) => (l.id === loanId ? { ...l, dueOn: iso(addDays(l.dueOn, days)), renewals: l.renewals + 1 } : l)),
      }))
      return { ok: true }
    },
    [state.loans, state.user.role, patch],
  )

  const reserve = useCallback(
    (bookId: string) => {
      const existing = state.reservations.find((r) => r.bookId === bookId)
      if (existing) return existing
      const book = getBook(bookId)
      const r: Reservation = book && book.copiesIn > 0
        ? { id: `r${Date.now()}`, bookId, placedOn: iso(today()), status: 'ready', readyUntil: iso(addDays(today(), fineRules.holdDays)) }
        : { id: `r${Date.now()}`, bookId, placedOn: iso(today()), status: 'waiting', queue: 2 }
      patch((s) => ({ ...s, reservations: [...s.reservations, r] }))
      return r
    },
    [state.reservations, patch],
  )

  const value = useMemo(() => {
    const rules = borrowRules[state.user.role]
    const overdue = state.loans.filter((l) => daysUntil(l.dueOn) < 0)
    const liveFines = overdue.map((loan) => {
      const daysLate = -daysUntil(loan.dueOn)
      return { loan, daysLate, amount: daysLate * fineRules.perDay }
    })
    const finesTotal = liveFines.reduce((s, f) => s + f.amount, 0) + state.charges.reduce((s, c) => s + c.amount, 0)
    const actions: Actions = {
      signIn: (role) => patch((s) => ({ ...s, signedIn: true, user: { ...s.user, role: role ?? s.user.role } })),
      signOut: () => patch((s) => ({ ...s, signedIn: false })),
      finishOnboarding: (p) => patch((s) => ({ ...s, ...p, onboarded: true })),
      setRole: (role) => patch((s) => ({ ...s, user: { ...s.user, role } })),
      renew,
      reserve,
      cancelReservation: (id) => patch((s) => ({ ...s, reservations: s.reservations.filter((r) => r.id !== id) })),
      toggleSave: (bookId) =>
        patch((s) => ({ ...s, saved: s.saved.includes(bookId) ? s.saved.filter((b) => b !== bookId) : [...s.saved, bookId] })),
      addFind: (egg) => patch((s) => (s.finds.includes(egg) ? s : { ...s, finds: [...s.finds, egg] })),
      setInterests: (interests) => patch((s) => ({ ...s, interests })),
      setAlerts: (alerts) => patch((s) => ({ ...s, alerts })),
      setExtra: (key, v) => patch((s) => ({ ...s, extra: { ...s.extra, [key]: v } })),
      resetDemo: () => setState(seed()),
    }
    return {
      ...state,
      ...actions,
      rules,
      overdue,
      liveFines,
      finesTotal,
      borrowingBlocked: finesTotal >= fineRules.blockAt,
      freeSlots: Math.max(0, rules.books - state.loans.length),
      readyReservations: state.reservations.filter((r) => r.status === 'ready'),
    }
  }, [state, patch, renew, reserve])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStore must be used inside StoreProvider')
  return v
}
