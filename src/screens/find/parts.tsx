import type { CSSProperties } from 'react'
import { addDays, shortDate, today } from '../../data/store'
import type { Book } from '../../data/books'
import { PillButton, Screen, TopBar } from '../../components/ui'

/** A short heading and line for each book, used on Book details. Falls back to the blurb. */
const taglines: Record<string, { heading: string; sub?: string }> = {
  'why-we-sleep': { heading: 'Why sleep matters more than you think', sub: 'What happens when we skip it and how to sleep better.' },
  'tell-tale-brain': { heading: 'What makes us human', sub: 'Strange cases from a neurologist’s clinic.' },
  klara: { heading: 'What love asks of us', sub: 'An artificial friend watches the world from a shop window.' },
  dune: { heading: 'A desert planet and the spice everyone wants', sub: 'A powerful family fights to survive on Arrakis.' },
  cosmos: { heading: 'Our place in the universe', sub: 'A tour of the stars, from atoms to galaxies.' },
  'entangled-life': { heading: 'The hidden world of fungi', sub: 'How they make our worlds, change our minds and shape our futures.' },
  'design-everyday-things': { heading: 'Why some things are a joy to use', sub: 'And why others make us feel stupid.' },
  'selfish-gene': { heading: 'Evolution from the gene’s point of view', sub: 'Why living things behave the way they do.' },
  sapiens: { heading: 'A brief history of humankind', sub: 'From foragers to the present.' },
  'monk-ferrari': { heading: 'Trading a hectic career for wisdom', sub: 'A fable about living with purpose.' },
  'computer-networks': { heading: 'How computers talk to each other', sub: 'From the cables underneath to the apps on top.' },
  'computer-networking': { heading: 'How the internet works, from the top down', sub: 'Start with the apps you use and work down to the wires.' },
  'data-communications': { heading: 'How data gets from here to there', sub: 'The standard course book for data communications.' },
  'operating-systems': { heading: 'What happens inside an operating system', sub: 'Processes, memory, files and more.' },
  'pragmatic-programmer': { heading: 'Writing software that lasts', sub: 'Practical advice from two working programmers.' },
  'ignited-minds': { heading: 'Unleashing the power within India', sub: 'Kalam asks young Indians to dream big.' },
  'discovery-of-india': { heading: 'A history of India and its ideas', sub: 'Written in prison during the freedom struggle.' },
  gitanjali: { heading: 'Song offerings', sub: 'The poems that won the Nobel Prize in Literature.' },
  'wings-of-fire': { heading: 'From Rameswaram to rockets', sub: 'Kalam’s own story, from a boy by the sea to a rocket scientist.' },
}

export function tagline(book: Book) {
  return taglines[book.id] ?? { heading: book.blurb }
}

function hash(s: string) {
  let h = 0
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

/** Sample return date for books with no copies in. */
export function backOn(book: Book): string {
  return shortDate(addDays(today(), 2 + (hash(book.id) % 8)))
}

export function availability(book: Book): { inNow: boolean; text: string } {
  if (book.copiesIn > 0) return { inNow: true, text: `${book.copiesIn} ${book.copiesIn === 1 ? 'copy' : 'copies'} in` }
  return { inNow: false, text: `Back on ${backOn(book)}` }
}

/** "Second floor" → "2", "Ground floor" → "G". */
export function floorShort(floor: string): string {
  const f = floor.toLowerCase()
  if (f.startsWith('ground')) return 'G'
  if (f.startsWith('first')) return '1'
  if (f.startsWith('second')) return '2'
  if (f.startsWith('third')) return '3'
  return floor.replace(/\D+/g, '') || floor
}

export function numberIn(s: string): string {
  return s.replace(/\D+/g, '') || s
}

/** Small round availability marker: filled orange when in, outlined navy when out. */
export function Dot({ on, style }: { on: boolean; style?: CSSProperties }) {
  return (
    <span
      aria-hidden
      style={{
        width: 10,
        height: 10,
        borderRadius: 5,
        flexShrink: 0,
        background: on ? 'var(--color-orange)' : 'transparent',
        boxShadow: on ? undefined : 'inset 0 0 0 1.5px var(--color-navy)',
        ...style,
      }}
    />
  )
}

/** Phosphor bookmark, filled when saved and outlined when not. */
export function BookmarkGlyph({ filled, color = '#fff', size = 24 }: { filled: boolean; color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" aria-hidden>
      <path
        fill={color}
        d={
          filled
            ? 'M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Z'
            : 'M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,177.57-51.77-32.35a8,8,0,0,0-8.48,0L72,209.57V48H184Z'
        }
      />
    </svg>
  )
}

/** Friendly page for a book id we don't know. */
export function BookNotFound() {
  return (
    <Screen bg="navy">
      <TopBar />
      <div style={{ padding: '40px 24px 56px', display: 'flex', flexDirection: 'column', gap: 20, flex: 1 }}>
        <h1 className="t-title">We couldn’t find that book</h1>
        <p className="t-lead" style={{ color: 'var(--color-sky)' }}>
          The link may be old, or the book may have left the catalogue. Try searching for it instead.
        </p>
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <PillButton tone="white" to="/search">
            Search the catalogue
          </PillButton>
          <PillButton tone="outline-white" to="/chat?q=Help%20me%20find%20a%20book" arrow={false}>
            Ask the library
          </PillButton>
        </div>
      </div>
    </Screen>
  )
}
