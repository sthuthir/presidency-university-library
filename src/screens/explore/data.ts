// Sample content for Explore, Rabbit Holes and Easter eggs. Everything here is demo data.

export type ExploreTab = 'for-you' | 'print' | 'digital' | 'journals'

export const tabs: { id: ExploreTab; label: string }[] = [
  { id: 'for-you', label: 'For you' },
  { id: 'print', label: 'Print' },
  { id: 'digital', label: 'Digital' },
  { id: 'journals', label: 'Journals' },
]

/** The big swipeable shelf at the top of each tab. */
export const heroShelves: Record<Exclude<ExploreTab, 'journals'>, { title: string; ids: string[]; note: 'copies' | 'digital' }> = {
  'for-you': {
    title: 'Because you pulled out Why We Sleep',
    ids: ['tell-tale-brain', 'selfish-gene', 'entangled-life', 'cosmos', 'klara'],
    note: 'copies',
  },
  print: {
    title: 'On the shelves right now',
    ids: ['sapiens', 'design-everyday-things', 'dune', 'discovery-of-india', 'pragmatic-programmer'],
    note: 'copies',
  },
  digital: {
    title: 'Read or listen from anywhere',
    ids: ['why-we-sleep', 'gitanjali', 'cosmos', 'wings-of-fire', 'ignited-minds'],
    note: 'digital',
  },
}

export const journals: { name: string; access: string }[] = [
  { name: 'Economic and Political Weekly', access: 'Print and online' },
  { name: 'Nature', access: 'Online, from home' },
  { name: 'Indian Journal of Psychology', access: 'Print, first floor' },
  { name: 'IEEE Spectrum', access: 'Online, from home' },
  { name: 'The Lancet', access: 'Online, from home' },
]

export const faceOffs: [string, string][] = [
  ['dune', 'cosmos'],
  ['klara', 'selfish-gene'],
  ['sapiens', 'discovery-of-india'],
  ['gitanjali', 'entangled-life'],
]

/* ---------- Rabbit Holes ---------- */

export type StopAction =
  | { kind: 'read'; label: string; body: string[] }
  | { kind: 'listen'; label: string; to: string }
  | { kind: 'reserve'; label: string; bookId: string }
  | { kind: 'link'; label: string; to: string }

export type Stop = { title: string; detail: string; action: StopAction }

export type Trail = { id: string; question: string; stops: Stop[] }

export const trails: Trail[] = [
  {
    id: 'dreams',
    question: 'Why do\nwe dream?',
    stops: [
      {
        title: 'What happens\nwhen you fall asleep',
        detail: 'A five-minute article',
        action: {
          kind: 'read',
          label: 'Read it',
          body: [
            'Within minutes, your heart slows and your muscles loosen. Then the brain starts a cycle it repeats four or five times a night: light sleep, deep sleep and dreaming sleep.',
            'Dreams come mostly in that last stage, called REM sleep. Your eyes dart under the lids, the body stays still and the parts of the brain that handle feelings and memory become very busy.',
          ],
        },
      },
      { title: 'A night in\na sleep lab', detail: 'A 12-minute listen', action: { kind: 'listen', label: 'Listen', to: '/listen/sleep-lab' } },
      { title: 'Why We Sleep', detail: 'A book to borrow today', action: { kind: 'reserve', label: 'Reserve it', bookId: 'why-we-sleep' } },
      { title: 'On Dreams', detail: 'An e-book to open now', action: { kind: 'link', label: 'Open it', to: '/search?q=On%20Dreams' } },
      { title: 'The Tell-Tale Brain', detail: 'On the first floor', action: { kind: 'link', label: 'Take me to the shelf', to: '/book/tell-tale-brain/shelf' } },
    ],
  },
  {
    id: 'philosophy',
    question: 'What is the\nmeaning of life?',
    stops: [
      {
        title: 'Why people\nkeep asking',
        detail: 'A three-minute article',
        action: {
          kind: 'read',
          label: 'Read it',
          body: [
            'Every culture has asked it. Some answers look outward, to gods, nature or the stars. Others look inward, to duty, love or simply paying attention.',
            'Philosophers still disagree, which may be the point. The question is less a riddle to solve than a way of deciding how to live.',
          ],
        },
      },
      { title: 'Gitanjali', detail: 'Tagore’s answer, in song', action: { kind: 'listen', label: 'Listen', to: '/listen/gitanjali' } },
      { title: 'Sapiens', detail: 'How humans invented meaning', action: { kind: 'reserve', label: 'Reserve it', bookId: 'sapiens' } },
      { title: 'The Selfish Gene', detail: 'A biologist’s view', action: { kind: 'link', label: 'See the book', to: '/book/selfish-gene' } },
      { title: 'Cosmos', detail: 'On the first floor', action: { kind: 'link', label: 'Take me to the shelf', to: '/book/cosmos/shelf' } },
    ],
  },
  {
    id: 'hidden-cities',
    question: 'What hides\nbehind a wall?',
    stops: [
      {
        title: 'Rooms that\nwere never built',
        detail: 'A four-minute article',
        action: {
          kind: 'read',
          label: 'Read it',
          body: [
            'Old libraries were full of hidden doors, often disguised as shelves of fake books. Some led to reading rooms, some to staircases, and a few to nowhere at all.',
            'Cities have them too: sealed stations, buried rivers and streets built over streets.',
          ],
        },
      },
      { title: 'Sapiens', detail: 'A book to borrow today', action: { kind: 'reserve', label: 'Reserve it', bookId: 'sapiens' } },
      { title: 'The Discovery\nof India', detail: 'A book about lost cities', action: { kind: 'link', label: 'See the book', to: '/book/discovery-of-india' } },
      { title: 'Dune', detail: 'A city under the sand', action: { kind: 'link', label: 'See the book', to: '/book/dune' } },
      { title: 'Klara and the Sun', detail: 'On the ground floor', action: { kind: 'link', label: 'Take me to the shelf', to: '/book/klara/shelf' } },
    ],
  },
  {
    id: 'night-shelf',
    question: 'What keeps\nus up at night?',
    stops: [
      { title: 'A night in\na sleep lab', detail: 'A 12-minute listen', action: { kind: 'listen', label: 'Listen', to: '/listen/sleep-lab' } },
      { title: 'Cosmos', detail: 'A book for looking up', action: { kind: 'link', label: 'See the book', to: '/book/cosmos' } },
      { title: 'Gitanjali', detail: 'A poem to fall asleep to', action: { kind: 'listen', label: 'Listen', to: '/listen/gitanjali' } },
      { title: 'Klara and the Sun', detail: 'A book to borrow today', action: { kind: 'reserve', label: 'Reserve it', bookId: 'klara' } },
      { title: 'Why We Sleep', detail: 'For when you should be asleep', action: { kind: 'link', label: 'See the book', to: '/book/why-we-sleep' } },
    ],
  },
  {
    id: 'shelf-zero',
    question: 'Where does\na library begin?',
    stops: [
      {
        title: 'The first\nlibraries',
        detail: 'A three-minute article',
        action: {
          kind: 'read',
          label: 'Read it',
          body: [
            'The oldest libraries kept clay tablets, not books. Each tablet had a short label at the end, a little like a call number.',
            'Shelf Zero is a nod to them: the shelf that comes before all the others.',
          ],
        },
      },
      { title: 'Sapiens', detail: 'How we started writing things down', action: { kind: 'link', label: 'See the book', to: '/book/sapiens' } },
      { title: 'Gitanjali', detail: 'A 2-minute listen', action: { kind: 'listen', label: 'Listen', to: '/listen/gitanjali' } },
      { title: 'The Selfish Gene', detail: 'A book to borrow today', action: { kind: 'reserve', label: 'Reserve it', bookId: 'selfish-gene' } },
      { title: 'Wings of Fire', detail: 'On the ground floor', action: { kind: 'link', label: 'Take me to the shelf', to: '/book/wings-of-fire/shelf' } },
    ],
  },
]

export function getTrail(id: string | undefined): Trail {
  return trails.find((t) => t.id === id) ?? trails[0]
}

/** Library opening hours: 8 am to 8 pm. */
export function libraryClosed(d = new Date()): boolean {
  const h = d.getHours()
  return h < 8 || h >= 20
}
