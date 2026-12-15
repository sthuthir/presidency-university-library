// Sample data for Semester Kit (N1) and Talking Shelves (N5). Everything here is made up for the demo.
import { useCallback } from 'react'
import { addDays, iso, today, useStore } from '../../data/store'

/* ---------- Semester Kit ---------- */

export type MatchKind = 'book' | 'papers' | 'digital' | 'reserves' | 'extra'
export type MatchItem = { id: string; label: string; kind: MatchKind; on: boolean }
export type Paper = { id: string; month: string; year: number }

/** A book the kit needs that isn't in the main catalogue. */
export type LocalBook = { id: string; title: string; author: string; copiesIn: number; where: string }

export type Course = {
  id: string
  name: string
  /** How far away the exam is when the kit is made. */
  examInDays: number
  /** Catalogue book id, or a LocalBook id. */
  readFirst: string
  papers: Paper[]
  reserves: string[]
  digital: { title: string; subtitle: string; question: string }
  extra: { title: string; subtitle: string }
  matches: MatchItem[]
}

const numberWords = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']

function papers(...list: [string, number][]): Paper[] {
  return list.map(([month, year]) => ({ id: `${month}-${year}`.toLowerCase(), month, year }))
}

function matches(book: string, paperCount: number, extra: string, digital: string): MatchItem[] {
  const n = numberWords[paperCount] ?? String(paperCount)
  return [
    { id: 'book', label: book, kind: 'book', on: true },
    { id: 'papers', label: `${n[0].toUpperCase()}${n.slice(1)} past question papers`, kind: 'papers', on: true },
    // The weakest match starts unticked, so students can see what was left out and bring it back.
    { id: 'extra', label: extra, kind: 'extra', on: false },
    { id: 'digital', label: digital, kind: 'digital', on: true },
    { id: 'reserves', label: 'Course reserve books', kind: 'reserves', on: true },
  ]
}

export const localBooks: LocalBook[] = [
  {
    id: 'database-system-concepts',
    title: 'Database System Concepts',
    author: 'Silberschatz, Korth and Sudarshan',
    copiesIn: 2,
    where: 'Second floor, Rack 13, Shelf 4',
  },
]

export function getLocalBook(id: string): LocalBook | undefined {
  return localBooks.find((b) => b.id === id)
}

const cnPapers = papers(['May', 2026], ['Dec', 2025], ['May', 2025], ['Dec', 2024], ['May', 2024], ['Dec', 2023])

export const courses: Course[] = [
  {
    id: 'computer-networks',
    name: 'Computer Networks',
    examInDays: 4,
    readFirst: 'computer-networks',
    papers: cnPapers,
    reserves: ['data-communications', 'computer-networking'],
    digital: { title: 'Network protocols', subtitle: 'Open the e-book', question: 'Open the network protocols e-book' },
    extra: { title: 'Highway Engineering', subtitle: 'You added this one' },
    matches: matches('Computer Networks', cnPapers.length, 'Highway Engineering', 'Network protocols e-book'),
  },
  {
    id: 'databases',
    name: 'Databases',
    examInDays: 9,
    readFirst: 'database-system-concepts',
    papers: papers(['May', 2026], ['Dec', 2025], ['May', 2025], ['Dec', 2024]),
    reserves: ['pragmatic-programmer'],
    digital: { title: 'SQL practice sets', subtitle: 'Open the worksheets', question: 'Find SQL practice sets for my Databases course' },
    extra: { title: 'Database Marketing', subtitle: 'You added this one' },
    matches: matches('Database System Concepts', 4, 'Database Marketing', 'SQL practice sets'),
  },
  {
    id: 'operating-systems',
    name: 'Operating Systems',
    examInDays: 6,
    readFirst: 'operating-systems',
    papers: papers(['May', 2026], ['Dec', 2025], ['May', 2025], ['Dec', 2024], ['May', 2024]),
    reserves: ['operating-systems', 'pragmatic-programmer'],
    digital: { title: 'Linux kernel notes', subtitle: 'Open the e-book', question: 'Open the Linux kernel notes e-book' },
    extra: { title: 'Operations Research', subtitle: 'You added this one' },
    matches: matches('Operating System Concepts', 5, 'Operations Research', 'Linux kernel notes e-book'),
  },
  {
    id: 'cognitive-psychology',
    name: 'Cognitive Psychology',
    examInDays: 12,
    readFirst: 'tell-tale-brain',
    papers: papers(['May', 2026], ['Dec', 2025], ['May', 2025], ['Dec', 2024], ['May', 2024], ['Dec', 2023]),
    reserves: ['why-we-sleep', 'tell-tale-brain'],
    digital: { title: 'Memory and attention', subtitle: 'Open the journal articles', question: 'Find journal articles on memory and attention' },
    extra: { title: 'Cognitive Radio Networks', subtitle: 'You added this one' },
    matches: matches('The Tell-Tale Brain', 6, 'Cognitive Radio Networks', 'Memory and attention articles'),
  },
]

/** The course in the design. Photographed syllabuses also land here in the demo. */
export const sampleCourse = courses[0]

export function getCourse(id: string | null | undefined): Course {
  return courses.find((c) => c.id === id) ?? sampleCourse
}

export function courseCountWord(n: number): string {
  return numberWords[n] ?? String(n)
}

export type Kit = {
  id: string
  courseId: string
  createdOn: string
  examDate: string
  /** Ids of the ticked MatchItems. */
  items: string[]
  /** Past papers marked as done. */
  done: string[]
  reminder: boolean
}

export function newKit(course: Course, items: string[]): Kit {
  return {
    id: `${course.id}-${Date.now().toString(36)}`,
    courseId: course.id,
    createdOn: iso(today()),
    examDate: iso(addDays(today(), course.examInDays)),
    items,
    done: [],
    reminder: false,
  }
}

/** The kit from the design, used when a kit id isn't found so the route always works. */
export function sampleKit(id = 'sample'): Kit {
  return {
    id,
    courseId: sampleCourse.id,
    createdOn: iso(today()),
    examDate: iso(addDays(today(), sampleCourse.examInDays)),
    items: sampleCourse.matches.filter((m) => m.on).map((m) => m.id),
    done: [],
    reminder: false,
  }
}

/** Saved kits live in the store's `extra.kits`. */
export function useKits() {
  const { extra, setExtra } = useStore()
  const kits = (Array.isArray(extra.kits) ? extra.kits : []) as Kit[]
  const saveKit = useCallback(
    (kit: Kit) => {
      const exists = kits.some((k) => k.id === kit.id)
      setExtra('kits', exists ? kits.map((k) => (k.id === kit.id ? kit : k)) : [...kits, kit])
    },
    [kits, setExtra],
  )
  return { kits, saveKit }
}

/* ---------- Talking Shelves ---------- */

export type ShelfReply = {
  text: string
  books?: string[]
  links?: { label: string; to: string }[]
}

export type Shelf = {
  code: string
  name: string
  rack: string
  title: string
  books: string[]
  suggestions: string[]
  /** Scripted answers, keyed by the suggestion text. */
  answers: Record<string, ShelfReply>
  /** Words that point a typed question at one of the scripted answers. */
  keywords: [RegExp, string][]
}

export const shelves: Shelf[] = [
  {
    code: 'computing',
    name: 'computing',
    rack: 'Rack 12',
    title: 'I’m the computing shelf. Ask away.',
    books: ['operating-systems', 'pragmatic-programmer', 'computer-networking', 'data-communications'],
    suggestions: ['Where do I start?', 'Down a rabbit hole', 'What goes out most?', 'Where are you?'],
    answers: {
      'Where do I start?': {
        text: 'Start with Computer Networking by Kurose and Ross. It begins with the apps you already use and works down to the cables, so it makes sense from page one.',
        books: ['computer-networking'],
      },
      'Down a rabbit hole': {
        text: 'Here’s a trail for one evening each: how one processor runs many programs, how machines talk to each other, then how to write code that lasts.',
        books: ['operating-systems', 'data-communications', 'pragmatic-programmer'],
      },
      'What goes out most?': {
        text: 'The Pragmatic Programmer. There’s one copy in right now, so take it while it’s here.',
        books: ['pragmatic-programmer'],
      },
      'Where are you?': {
        text: 'Second floor, Racks 12 and 13. Networking is on the left, operating systems on the right.',
        links: [{ label: 'Take me there', to: '/book/computer-networking/shelf' }],
      },
    },
    keywords: [
      [/start|begin|beginner|first|new to/i, 'Where do I start?'],
      [/rabbit|curious|surprise|random|trail/i, 'Down a rabbit hole'],
      [/popular|most|borrowed|best/i, 'What goes out most?'],
      [/where|floor|find you|location|rack/i, 'Where are you?'],
    ],
  },
  {
    code: 'psychology',
    name: 'psychology',
    rack: 'Rack 14',
    title: 'I’m the psychology shelf. Ask away.',
    books: ['why-we-sleep', 'tell-tale-brain', 'selfish-gene', 'design-everyday-things'],
    suggestions: ['Where do I start?', 'Down a rabbit hole', 'What goes out most?', 'Where are you?'],
    answers: {
      'Where do I start?': {
        text: 'Start with The Tell-Tale Brain. Each chapter is a strange case from a neurologist’s clinic, and each one teaches you something about how minds work.',
        books: ['tell-tale-brain'],
      },
      'Down a rabbit hole': {
        text: 'Try this one: why do we dream? It starts on my shelf with Why We Sleep and wanders off from there.',
        books: ['why-we-sleep'],
        links: [{ label: 'Why do we dream?', to: '/rabbit-hole/dreams' }],
      },
      'What goes out most?': {
        text: 'Why We Sleep. Two of its three copies are in today.',
        books: ['why-we-sleep'],
      },
      'Where are you?': {
        text: 'First floor, Rack 14, just past the reading tables.',
        links: [{ label: 'Take me there', to: '/book/why-we-sleep/shelf' }],
      },
    },
    keywords: [
      [/start|begin|beginner|first|new to/i, 'Where do I start?'],
      [/rabbit|curious|surprise|random|trail|dream/i, 'Down a rabbit hole'],
      [/popular|most|borrowed|best/i, 'What goes out most?'],
      [/where|floor|find you|location|rack/i, 'Where are you?'],
    ],
  },
]

/** Any unknown code opens the shelf from the design. */
export function getShelf(code: string | undefined): Shelf {
  const c = (code ?? '').toLowerCase()
  return shelves.find((s) => s.code === c || c.startsWith(s.code.slice(0, 4))) ?? shelves[0]
}

/** Codes printed outside the library (classrooms, the canteen) open a Rabbit Hole instead. */
export const rabbitHoleCodes: Record<string, string> = {
  canteen: '/rabbit-hole/dreams',
  classroom: '/rabbit-hole/dreams',
}
