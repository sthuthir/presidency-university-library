// A scripted, offline "assistant". It matches keywords in the question and answers with
// cards built from the sample catalogue (books.ts) and the signed-in person's data (store).
// There is no AI behind it.
import { books, getBook, searchBooks, type Book } from '../../data/books'
import { borrowRules, daysUntil, fineRules, friendlyDay, shortDate, addDays, type Role, type useStore } from '../../data/store'
import { libraryStatus, numberWord } from '../../lib/hours'

export type Store = ReturnType<typeof useStore>

export type Act =
  | { kind: 'link'; label: string; to: string; primary?: boolean }
  | { kind: 'href'; label: string; href: string; primary?: boolean }
  | { kind: 'send'; label: string; text: string; primary?: boolean }
  | { kind: 'reserve'; label: string; bookId: string; primary?: boolean }
  | { kind: 'renew'; label: string; loanId: string; primary?: boolean }
  | { kind: 'saveAll'; label: string; bookIds: string[]; primary?: boolean }

export type Block =
  | { kind: 'text'; text: string }
  | { kind: 'book'; bookId: string }
  | { kind: 'books'; bookIds: string[] }
  | { kind: 'actions'; actions: Act[] }
  | { kind: 'chips'; items: string[] }
  | { kind: 'rows'; rows: [string, string][] }
  | { kind: 'links'; links: Act[] }
  | { kind: 'loans' }
  | { kind: 'fines' }
  | { kind: 'reserveTicket'; bookId: string }
  | { kind: 'renewConfirm'; loanId: string }
  | { kind: 'fortyTwo' }

export type Answer = {
  heading: string
  blocks: Block[]
  /** For confirmation answers. */
  status?: 'pending' | 'done' | 'cancelled' | 'failed'
  note?: string
  reservationId?: string
  /** Side effect to run once when the answer is shown. */
  effect?: 'find42'
}

/** `quiet` turns come from a button (like Reserve it), so the question isn't repeated on screen. */
export type Turn = { id: string; question: string; answer?: Answer; quiet?: boolean }

export const LIBRARIAN_EMAIL = 'library@presidencyuniversity.in'

export const suggestionsFor: Record<Role, string[]> = {
  student: ["Study for Friday's exam", 'Surprise me', 'Find a short book', 'Read from home'],
  faculty: ['Build a reading list', 'Surprise me', 'Reserve for class', 'Past papers'],
  researcher: ['Peer-reviewed papers', 'Full text', 'Read from home', 'Find faculty'],
}

export function greetingFor(store: Store): [string, string] {
  const { role, name, fullName } = store.user
  const last = fullName.trim().split(/\s+/).pop() ?? name
  if (role === 'faculty') return ['What are you', `teaching, Dr. ${last}?`]
  if (role === 'researcher') return ["What's your next", `question, ${name}?`]
  return ['What do you', `need, ${name}?`]
}

/* ---------- Text helpers ---------- */

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const STOP = new Set(
  `a an the is are was were be do does did done you your i im me my mine we us our have has had any some for of on in at to
  about with and or but can could would should will please find show get got give want need needs book books read reading
  available availability where what whats which who how there theres it its this that these those library copy copies tell
  know like from by into out shelf rack floor kept keep located location borrow borrowing issue issued looking look search
  exam exams test tests study studying revise revision prepare preparing paper friday monday tuesday wednesday thursday
  saturday sunday fridays mondays tomorrow today next week soon hold have something anything one ones good best recommend recommendation
  suggest more less on any title called named by author written hi hey hello thanks okay ok yes no not`.split(/\s+/),
)

function contentWords(q: string): string[] {
  return norm(q)
    .split(' ')
    .filter((w) => w.length > 2 && !STOP.has(w))
}

function titleKey(b: Book) {
  return norm(b.title).replace(/^the /, '')
}

/** A book named in the question: by title, then by author surname, then by catalogue search. */
export function findBookInQuery(q: string): Book | undefined {
  const n = ` ${norm(q)} `
  const byTitle = books
    .filter((b) => n.includes(` ${titleKey(b)} `) || n.includes(` ${norm(b.title)} `))
    .sort((a, b) => titleKey(b).length - titleKey(a).length)
  if (byTitle[0]) return byTitle[0]
  const bySurname = books.filter((b) => {
    const surname = norm(b.author).split(' ').filter((w) => w.length > 3)
    return surname.some((s) => n.includes(` ${s} `))
  })
  if (bySurname.length === 1) return bySurname[0]
  return undefined
}

/** Catalogue search on the question's content words, keeping only the closest matches. */
function topicSearch(q: string): { words: string[]; results: Book[] } {
  const words = contentWords(q)
  if (!words.length) return { words, results: [] }
  // "networks" should also find "Networking": search on simple stems.
  const stems = words.map((w) => (w.length > 4 ? w.replace(/(ing|es|s)$/, '') : w))
  const found = searchBooks(stems.join(' '))
  const score = (b: Book) => {
    const hay = `${b.title} ${b.author} ${b.subjects.join(' ')} ${b.blurb}`.toLowerCase()
    return stems.reduce((s, w) => s + (hay.includes(w) ? 1 : 0), 0)
  }
  const best = found.length ? score(found[0]) : 0
  return { words, results: found.filter((b) => score(b) >= best) }
}

function copiesLine(b: Book): string {
  if (b.copiesIn === 0) return 'All copies are out.'
  if (b.copiesIn === 1) return 'One copy is in.'
  return `${cap(numberWord(b.copiesIn))} copies are in.`
}

export function locationLine(b: Book): string {
  return `${b.floor}, ${b.rack.toLowerCase()}`
}

/* ---------- Book answers ---------- */

function loanFor(store: Store, bookId: string) {
  return store.loans.find((l) => l.bookId === bookId)
}

function bookActions(store: Store, b: Book, third?: Act): Act[] {
  const acts: Act[] = []
  const onLoan = loanFor(store, b.id)
  const held = store.reservations.find((r) => r.bookId === b.id)
  if (!onLoan && !held) acts.push({ kind: 'reserve', label: 'Reserve it', bookId: b.id, primary: true })
  acts.push({ kind: 'link', label: 'Take me to the shelf', to: `/book/${b.id}/shelf` })
  acts.push(third ?? { kind: 'link', label: 'See the book', to: `/book/${b.id}` })
  return acts
}

/** "Is Dune available?" / "Where is Cosmos?" */
function availabilityAnswer(store: Store, b: Book): Answer {
  const onLoan = loanFor(store, b.id)
  const held = store.reservations.find((r) => r.bookId === b.id)
  let heading: string
  const blocks: Block[] = [{ kind: 'book', bookId: b.id }]
  if (onLoan) {
    const d = daysUntil(onLoan.dueOn)
    heading = `You have this one.\n${d < 0 ? `It’s ${-d} ${-d === 1 ? 'day' : 'days'} late.` : `It’s due ${friendlyDay(onLoan.dueOn)}.`}`
  } else if (held) {
    heading = held.status === 'ready' ? `It’s waiting for you\nat the front desk.` : `You’re in the queue\nfor this one.`
    if (held.status === 'ready' && held.readyUntil) blocks.push({ kind: 'text', text: `It’s on hold for you. Collect it by ${collectBy(held.readyUntil)}.` })
  } else if (b.copiesIn === 0) {
    heading = `All ${numberWord(b.copiesTotal)} copies\nare out right now.`
    blocks.push({ kind: 'text', text: 'Reserve it and you’ll join the queue. We’ll tell you when a copy is back.' })
  } else {
    heading = `Yes. ${copiesLine(b)}`
  }
  blocks.push({ kind: 'actions', actions: bookActions(store, b) })
  return { heading, blocks }
}

function examAnswer(store: Store, q: string): Answer {
  const { words, results } = topicSearch(q)
  const named = findBookInQuery(q)
  let picks = named ? [named, ...results.filter((r) => r.id !== named.id)] : results
  let guessed = false
  if (!picks.length) {
    // No subject given: start from the person's course or first interest.
    const subject = store.user.course.split(',')[0] || store.interests[0] || 'Psychology'
    picks = books.filter((b) => b.subjects.some((s) => s.toLowerCase() === subject.toLowerCase()))
    guessed = true
  }
  const kitAct: Act = { kind: 'link', label: 'Make my exam kit', to: '/kit' }
  const first = picks[0]
  if (!first) return fallback(q, store)

  const blocks: Block[] = []
  const main = picks.find((p) => !loanFor(store, p.id))
  const held = picks.filter((p) => loanFor(store, p.id)).slice(0, 1)
  const loanNote = held.map((h): Block => {
    const d = daysUntil(loanFor(store, h.id)!.dueOn)
    return {
      kind: 'text',
      text: d < 0 ? `You already have ${h.title}. It’s ${-d} ${-d === 1 ? 'day' : 'days'} late, so return it at the front desk before the fine grows.` : `You already have ${h.title}, due ${friendlyDay(loanFor(store, h.id)!.dueOn)}.`,
    }
  })
  if (!main) {
    return { heading: 'You already have\nthe best one.', blocks: [...loanNote, { kind: 'book', bookId: first.id }, { kind: 'actions', actions: [{ ...kitAct, primary: true }] }] }
  }
  const heading = `Start with this one.\n${copiesLine(main)}`
  blocks.push({ kind: 'book', bookId: main.id })
  blocks.push({ kind: 'actions', actions: bookActions(store, main, kitAct) })
  blocks.push(...loanNote)
  const more = picks.filter((p) => p.id !== main.id && !loanFor(store, p.id)).slice(0, 3)
  if (guessed) {
    blocks.push({ kind: 'text', text: `Picked for ${store.user.course.split(',')[0] || 'your course'}. A different subject? Tell me which one.` })
    blocks.push({ kind: 'chips', items: ['Computer networks exam', 'Operating systems exam'] })
  } else if (more.length) {
    blocks.push({ kind: 'text', text: `More on ${words.slice(0, 2).join(' ') || 'this'}:` })
    blocks.push({ kind: 'books', bookIds: more.map((m) => m.id) })
  }
  return { heading, blocks }
}

let surpriseIndex = Math.floor(Math.random() * books.length)
function surpriseAnswer(store: Store): Answer {
  const pool = books.filter((b) => b.copiesIn > 0 && !loanFor(store, b.id))
  const liked = pool.filter((b) => b.subjects.some((s) => store.interests.includes(s)))
  const list = liked.length > 2 ? liked : pool
  surpriseIndex = (surpriseIndex + 1) % list.length
  const b = list[surpriseIndex]
  return {
    heading: `Try this one.\n${copiesLine(b)}`,
    blocks: [
      { kind: 'text', text: b.blurb },
      { kind: 'book', bookId: b.id },
      { kind: 'actions', actions: bookActions(store, b, { kind: 'send', label: 'Another one', text: 'Surprise me' }) },
    ],
  }
}

function shortBookAnswer(store: Store): Answer {
  const short = [...books].filter((b) => !loanFor(store, b.id)).sort((a, b) => a.pages - b.pages)
  const inNow = short.filter((b) => b.copiesIn > 0)
  const b = inNow[0] ?? short[0]
  const others = short.filter((x) => x.id !== b.id && x.pages <= 260).slice(0, 3)
  const blocks: Block[] = [
    { kind: 'book', bookId: b.id },
    { kind: 'actions', actions: bookActions(store, b, { kind: 'link', label: 'Listen instead', to: `/listen/${b.id}` }) },
  ]
  if (!b.hasAudio) (blocks[1] as { actions: Act[] }).actions[2] = { kind: 'link', label: 'See the book', to: `/book/${b.id}` }
  if (others.length) {
    blocks.push({ kind: 'text', text: 'Also short:' })
    blocks.push({ kind: 'books', bookIds: others.map((o) => o.id) })
  }
  return { heading: `${b.title} is ${b.pages} pages.\n${copiesLine(b)}`, blocks }
}

function topicAnswer(store: Store, words: string[], results: Book[]): Answer {
  if (results.length === 1) {
    const ans = availabilityAnswer(store, results[0])
    return ans.heading.startsWith('Yes.') ? { ...ans, heading: `One book on ${words.join(' ')}.\n${copiesLine(results[0])}` } : ans
  }
  const topic = words.join(' ')
  const top = results[0]
  return {
    heading: `${cap(numberWord(results.length))} books on ${topic}.\nStart with this one.`,
    blocks: [
      { kind: 'book', bookId: top.id },
      { kind: 'actions', actions: bookActions(store, top) },
      { kind: 'books', bookIds: results.slice(1, 4).map((b) => b.id) },
      { kind: 'links', links: [{ kind: 'link', label: `See all results for “${topic}”`, to: `/search?q=${encodeURIComponent(topic)}` }] },
    ],
  }
}

/* ---------- Account answers ---------- */

function loansAnswer(store: Store): Answer {
  if (!store.loans.length) {
    return {
      heading: `You have no books out.\nYou can borrow ${numberWord(store.rules.books)}.`,
      blocks: [{ kind: 'chips', items: ['Surprise me', 'Find a short book'] }],
    }
  }
  const sorted = [...store.loans].sort((a, b) => daysUntil(a.dueOn) - daysUntil(b.dueOn))
  const first = sorted[0]
  const fb = getBook(first.bookId)
  const late = store.overdue.length
  let heading: string
  if (late > 1) heading = `${cap(numberWord(late))} books are late.`
  else if (late === 1) heading = `${fb?.title ?? 'One book'} is\n${-daysUntil(first.dueOn)} ${-daysUntil(first.dueOn) === 1 ? 'day' : 'days'} late.`
  else heading = `${fb?.title ?? 'Your next book'} is\ndue ${friendlyDay(first.dueOn)}.`
  const blocks: Block[] = [{ kind: 'loans' }]
  if (late) blocks.push({ kind: 'text', text: `Late books can’t be renewed. Return them at the front desk and the fine stops growing (₹${fineRules.perDay} a day).` })
  for (const r of store.readyReservations) {
    const b = getBook(r.bookId)
    if (b && r.readyUntil) blocks.push({ kind: 'text', text: `${b.title} is waiting at the front desk until ${friendlyDay(r.readyUntil)}.` })
  }
  const acts: Act[] = []
  if (store.finesTotal > 0) acts.push({ kind: 'link', label: 'See my fines', to: '/fines' })
  acts.push({ kind: 'link', label: 'Go to my dashboard', to: '/' })
  blocks.push({ kind: 'actions', actions: acts })
  return { heading, blocks }
}

function finesAnswer(store: Store): Answer {
  if (store.finesTotal === 0) {
    return { heading: 'No fines.\nNice work.', blocks: [{ kind: 'text', text: `Late books cost ₹${fineRules.perDay} a day, so keep an eye on due dates.` }, { kind: 'chips', items: ['When are my books due?'] }] }
  }
  const blocks: Block[] = [{ kind: 'fines' }]
  blocks.push({
    kind: 'text',
    text: store.borrowingBlocked
      ? `Borrowing is paused until you owe less than ₹${fineRules.blockAt}. Fines are paid at the front desk; there’s no payment in the app.`
      : `Fines are paid at the front desk; there’s no payment in the app. Borrowing stops at ₹${fineRules.blockAt}.`,
  })
  blocks.push({ kind: 'actions', actions: [{ kind: 'link', label: 'See fines and penalties', to: '/fines', primary: true }] })
  return { heading: `You owe ₹${store.finesTotal}.`, blocks }
}

export function renewConfirm(store: Store, loanId: string): Answer {
  const loan = store.loans.find((l) => l.id === loanId)
  const b = loan && getBook(loan.bookId)
  if (!loan || !b) return { heading: 'I couldn’t find that loan.', blocks: [] }
  return { heading: `Renew ${b.title}?`, blocks: [{ kind: 'renewConfirm', loanId }], status: 'pending' }
}

function renewAnswer(store: Store, q: string): Answer {
  if (!store.loans.length) return { heading: 'You have no books\nto renew.', blocks: [{ kind: 'chips', items: ['Surprise me'] }] }
  const named = findBookInQuery(q)
  const namedLoan = named && loanFor(store, named.id)
  const renewable = store.loans.filter((l) => daysUntil(l.dueOn) >= 0 && l.renewals < fineRules.maxRenewals)
  if (namedLoan) {
    if (daysUntil(namedLoan.dueOn) < 0)
      return {
        heading: `${named!.title} is late,\nso it can’t be renewed.`,
        blocks: [{ kind: 'text', text: 'Please return it at the front desk. The fine stops growing once it’s back.' }, { kind: 'actions', actions: [{ kind: 'link', label: 'See my fines', to: '/fines' }] }],
      }
    if (namedLoan.renewals >= fineRules.maxRenewals) return { heading: `You’ve renewed ${named!.title}\ntwice already.`, blocks: [{ kind: 'text', text: 'Return it by its due date, then borrow it again if nobody is waiting.' }] }
    return renewConfirm(store, namedLoan.id)
  }
  if (renewable.length === 1) return renewConfirm(store, renewable[0].id)
  if (!renewable.length)
    return {
      heading: 'None of your books\ncan be renewed now.',
      blocks: [{ kind: 'loans' }, { kind: 'text', text: `Late books and books renewed ${numberWord(fineRules.maxRenewals)} times can’t be renewed. Return them at the front desk.` }],
    }
  return { heading: 'Which one should\nI renew?', blocks: [{ kind: 'loans' }] }
}

function reservationsAnswer(store: Store): Answer {
  if (!store.reservations.length)
    return { heading: 'You have nothing\non hold.', blocks: [{ kind: 'text', text: 'Ask me about a book and I can reserve it for you.' }, { kind: 'chips', items: ['Surprise me'] }] }
  return {
    heading: store.readyReservations.length ? `${cap(numberWord(store.readyReservations.length))} ready to pick up.` : 'You’re in the queue.',
    blocks: [
      ...store.reservations.map((r): Block => ({ kind: 'text', text: `${getBook(r.bookId)?.title ?? 'A book'}: ${r.status === 'ready' && r.readyUntil ? `at the front desk until ${friendlyDay(r.readyUntil)}` : `you’re number ${r.queue ?? 2} in the queue`}.` })),
      { kind: 'books', bookIds: store.reservations.map((r) => r.bookId) },
      { kind: 'actions', actions: [{ kind: 'link', label: 'Go to my dashboard', to: '/' }] },
    ],
  }
}

export function reserveConfirm(store: Store, bookId: string): Answer {
  const b = getBook(bookId)
  if (!b) return { heading: 'I couldn’t find that book.', blocks: [] }
  if (loanFor(store, bookId)) return availabilityAnswer(store, b)
  const held = store.reservations.find((r) => r.bookId === bookId)
  if (held) return { heading: held.status === 'ready' ? 'It’s already on hold\nfor you.' : 'You’re already\nin the queue.', blocks: [{ kind: 'book', bookId }] }
  if (store.borrowingBlocked)
    return {
      heading: 'Borrowing is paused\nfor now.',
      blocks: [{ kind: 'text', text: `You owe ₹${store.finesTotal}. Once it’s under ₹${fineRules.blockAt} you can reserve again. Fines are paid at the front desk.` }, { kind: 'actions', actions: [{ kind: 'link', label: 'See my fines', to: '/fines', primary: true }] }],
    }
  return { heading: 'Does this\nlook right?', blocks: [{ kind: 'reserveTicket', bookId }], status: 'pending' }
}

/* ---------- Library info ---------- */

function hoursAnswer(): Answer {
  const s = libraryStatus()
  return {
    heading: `${s.text}.`,
    blocks: [
      { kind: 'rows', rows: [['Monday to Saturday', '8 am to 8 pm'], ['Sunday', 'Closed']] },
      { kind: 'text', text: 'Return books and collect reservations at the front desk while the library is open. E-resources work any time.' },
      { kind: 'chips', items: ['Read from home'] },
    ],
  }
}

function remoteAnswer(store: Store): Answer {
  return {
    heading: 'Sign in once,\nread from anywhere.',
    blocks: [
      { kind: 'text', text: `E-journals, 17 databases and e-books open from home through Knimbus remote access. Sign in with your university ID, ${store.user.id}.` },
      {
        kind: 'links',
        links: [
          { kind: 'link', label: 'E-resources and remote access', to: '/services' },
          { kind: 'link', label: 'Search e-books and articles', to: '/search/advanced' },
          { kind: 'link', label: 'Listen to audiobooks', to: '/listen' },
        ],
      },
    ],
  }
}

function researchAnswer(fullText: boolean): Answer {
  return {
    heading: fullText ? 'Full text, from\n17 databases.' : 'Peer-reviewed papers,\nfrom 17 databases.',
    blocks: [
      { kind: 'text', text: `Use the ${fullText ? 'Full text' : 'Peer reviewed'} filter in article search. Off campus, sign in through Knimbus remote access first.` },
      { kind: 'actions', actions: [{ kind: 'link', label: 'Search articles', to: '/search/advanced', primary: true }, { kind: 'link', label: 'All e-resources', to: '/services' }] },
      { kind: 'chips', items: [fullText ? 'Peer-reviewed papers' : 'Full text', 'Read from home'] },
    ],
  }
}

function pastPapersAnswer(): Answer {
  return {
    heading: 'Past papers are in\nyour Semester Kit.',
    blocks: [
      { kind: 'text', text: 'Pick a course and the kit gathers question papers, course reserves, books and e-resources in one place.' },
      { kind: 'actions', actions: [{ kind: 'link', label: 'Make my exam kit', to: '/kit', primary: true }, { kind: 'link', label: 'All services', to: '/services' }] },
    ],
  }
}

function readingListAnswer(store: Store): Answer {
  const subjects = store.interests.length ? store.interests : ['Psychology']
  const picks = books.filter((b) => b.subjects.some((s) => subjects.includes(s))).slice(0, 3)
  const list = picks.length ? picks : books.slice(0, 3)
  return {
    heading: `${cap(numberWord(list.length))} to start\nyour reading list.`,
    blocks: [
      { kind: 'books', bookIds: list.map((b) => b.id) },
      { kind: 'text', text: 'Save them to your list, then share it with your class or turn it into a Semester Kit.' },
      { kind: 'actions', actions: [{ kind: 'saveAll', label: list.length === 3 ? 'Save all three' : 'Save them', bookIds: list.map((b) => b.id), primary: true }, { kind: 'link', label: 'Make a Semester Kit', to: '/kit' }] },
    ],
  }
}

function classReserveAnswer(): Answer {
  return {
    heading: 'Which books should\ngo on reserve?',
    blocks: [
      { kind: 'text', text: 'Tell me a title and I’ll hold it at the front desk, so your students can read it in the library while the course runs.' },
      { kind: 'chips', items: ['Reserve Operating System Concepts', 'Reserve The Pragmatic Programmer'] },
      { kind: 'actions', actions: [{ kind: 'link', label: 'Make a Semester Kit', to: '/kit' }] },
    ],
  }
}

function facultyAnswer(): Answer {
  return {
    heading: 'Faculty profiles\nlive on IRINS.',
    blocks: [
      { kind: 'text', text: 'Search by name or research area to see publications and how to get in touch.' },
      { kind: 'actions', actions: [{ kind: 'link', label: 'Open research services', to: '/services', primary: true }] },
    ],
  }
}

function audioAnswer(): Answer {
  const list = books.filter((b) => b.hasAudio).slice(0, 3)
  return {
    heading: `${cap(numberWord(books.filter((b) => b.hasAudio).length))} books you\ncan listen to.`,
    blocks: [{ kind: 'books', bookIds: list.map((b) => b.id) }, { kind: 'actions', actions: [{ kind: 'link', label: 'Open Listen', to: '/listen', primary: true }] }],
  }
}

function helloAnswer(store: Store): Answer {
  return {
    heading: `Hi ${store.user.name}.`,
    blocks: [
      { kind: 'text', text: 'Ask me about a book, your due dates, fines, renewals or the library’s hours.' },
      { kind: 'chips', items: suggestionsFor[store.user.role] },
    ],
  }
}

function fallback(q: string, store: Store): Answer {
  const words = contentWords(q).join(' ') || q.trim()
  return {
    heading: 'I couldn’t find that.',
    blocks: [
      { kind: 'text', text: `I don’t have an answer for “${q.trim()}”. A wider search might, or a librarian can help.` },
      {
        kind: 'actions',
        actions: [
          { kind: 'link', label: 'Search the catalogue', to: `/search?q=${encodeURIComponent(words)}`, primary: true },
          { kind: 'href', label: 'Email a librarian', href: `mailto:${LIBRARIAN_EMAIL}?subject=${encodeURIComponent('Question for the library')}&body=${encodeURIComponent(q.trim())}` },
        ],
      },
      { kind: 'chips', items: suggestionsFor[store.user.role] },
    ],
  }
}

/* ---------- The router ---------- */

export function reply(q: string, store: Store): Answer {
  const text = norm(q)

  if (/meaning of (life|it all)|life the universe|answer to (life|everything)|^42$|\b42\b|why are we here/.test(text)) {
    return { heading: 'We also have\nlonger answers.', blocks: [{ kind: 'fortyTwo' }], effect: 'find42' }
  }
  if (/^(hi|hey|hello|namaste|good (morning|afternoon|evening))\b/.test(text) && text.split(' ').length <= 4) return helloAnswer(store)
  if (/^(thanks|thank you|thx|cheers)\b/.test(text)) return { heading: `Happy reading,\n${store.user.name}.`, blocks: [{ kind: 'chips', items: suggestionsFor[store.user.role] }] }
  if (/what can you do|^help\b|how does this work/.test(text)) return helloAnswer(store)

  if (/\bfines?\b|\bowe\b|penalt|\bcharges?\b|\bpay\b|\bdues\b/.test(text)) return finesAnswer(store)
  if (/\brenew|\bextend/.test(text)) return renewAnswer(store, q)
  if (/\bdue\b|my books|borrowed|\bloans?\b|overdue|\blate\b|when.*\breturn|what do i have/.test(text)) return loansAnswer(store)

  if (/reserve for (class|my class|a course)|course reserve|for (my )?class/.test(text)) return classReserveAnswer()
  if (/\b(reserve|hold|put aside|keep aside)\b/.test(text)) {
    const b = findBookInQuery(q) ?? topicSearch(q).results[0]
    if (b) return reserveConfirm(store, b.id)
  }
  if (/my reservations|on hold|pick ?up|\bcollect\b|reservations?/.test(text)) return reservationsAnswer(store)

  if (/\bhours?\b|\bopen\b|\bclose[sd]?\b|timings?|what time/.test(text) && !findBookInQuery(q)) return hoursAnswer()

  if (/past (question )?papers?|question papers?|previous year/.test(text)) return pastPapersAnswer()
  if (/peer.?review/.test(text)) return researchAnswer(false)
  if (/full.?text/.test(text)) return researchAnswer(true)
  if (/from home|remote|off.?campus|e.?resources?|journals?|databases?|online|e.?books?|articles?|knimbus/.test(text)) return remoteAnswer(store)
  if (/find faculty|faculty profiles?|irins|professor|\bexperts?\b|supervisor/.test(text)) return facultyAnswer()
  if (/reading list/.test(text)) return readingListAnswer(store)

  if (/\bexams?\b|\btests?\b|\bstudy|revis|\bquiz|semester kit|\bkit\b/.test(text)) return examAnswer(store, q)
  if (/surprise|random|anything good|recommend|suggest|what should i read/.test(text)) return surpriseAnswer(store)
  if (/\bshort\b|quick read|small book|thin|few pages|bored|easy read|start reading/.test(text)) return shortBookAnswer(store)
  if (/audio ?books?|\blisten/.test(text)) return audioAnswer()

  const named = findBookInQuery(q)
  if (named) return availabilityAnswer(store, named)
  const { words, results } = topicSearch(q)
  if (results.length) return topicAnswer(store, words, results)
  return fallback(q, store)
}

/* ---------- Details for the ticket ---------- */

export function ticketRows(store: Store, bookId: string): [string, string][] {
  const b = getBook(bookId)
  const days = borrowRules[store.user.role].days
  if (b && b.copiesIn === 0) {
    return [
      ['Collect from', 'Front desk'],
      ['Your place', 'Second in the queue'],
      ['Keep for', `${days} days`],
    ]
  }
  return [
    ['Collect from', 'Front desk'],
    ['Collect by', collectBy(addDays(new Date(), fineRules.holdDays))],
    ['Keep for', `${days} days`],
  ]
}

/** "Thursday, 6 pm", or "19 December, 6 pm" when it's more than a week away. */
export function collectBy(date: string | Date): string {
  const n = daysUntil(date)
  const day = n >= 0 && n < 7 ? new Date(date).toLocaleDateString('en-IN', { weekday: 'long' }) : shortDate(date)
  return `${day}, 6 pm`
}
