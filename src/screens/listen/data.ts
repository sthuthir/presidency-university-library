// Sample audio for the Listen tab. There are no real audio files: the player simulates playback.
// Read-along lines are public-domain text (Gitanjali) or short introductions written for this demo.

export type Audio = {
  id: string
  title: string
  author: string
  /** Catalogue book this audio belongs to, if any. */
  bookId?: string
  unit: 'poem' | 'chapter' | 'part'
  number: number
  /** Length in seconds. */
  duration: number
  /** Where a new listener starts (seconds). */
  start: number
  lines: string[]
}

export const audios: Audio[] = [
  {
    id: 'gitanjali',
    title: 'Gitanjali',
    author: 'Rabindranath Tagore',
    bookId: 'gitanjali',
    unit: 'poem',
    number: 35,
    duration: 52,
    start: 14,
    lines: [
      'Where the mind is without fear and the head is held high;',
      'Where knowledge is free;',
      'Where the world has not been broken up into fragments by narrow domestic walls;',
      'Where words come out from the depth of truth;',
      'Where tireless striving stretches its arms towards perfection;',
      'Where the clear stream of reason has not lost its way into the dreary desert sand of dead habit;',
      'Where the mind is led forward by thee into ever-widening thought and action;',
      'Into that heaven of freedom, my Father, let my country awake.',
    ],
  },
  {
    id: 'why-we-sleep',
    title: 'Why We Sleep',
    author: 'Matthew Walker',
    bookId: 'why-we-sleep',
    unit: 'chapter',
    number: 1,
    duration: 240,
    start: 0,
    lines: [
      'Think about the last night you slept badly.',
      'The next day, everything felt a little harder: remembering, focusing, even being kind.',
      'This book asks a simple question with a surprising answer: why do we sleep at all?',
      'Every animal studied so far sleeps in some way.',
      'And every system in the body seems to work better after a good night.',
    ],
  },
  {
    id: 'sapiens',
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    bookId: 'sapiens',
    unit: 'chapter',
    number: 1,
    duration: 260,
    start: 0,
    lines: [
      'A long time ago, several kinds of humans shared the planet.',
      'Only one of them is left: us.',
      'This book follows how we went from small bands of foragers to cities, money and empires.',
      'Its big idea is that we cooperate through shared stories.',
      'Gods, nations and companies all live in our imagination, and they work.',
    ],
  },
  {
    id: 'cosmos',
    title: 'Cosmos',
    author: 'Carl Sagan',
    bookId: 'cosmos',
    unit: 'chapter',
    number: 1,
    duration: 230,
    start: 0,
    lines: [
      'Imagine standing on a beach, looking out at a dark ocean of stars.',
      'This book is a voyage across that ocean.',
      'It moves from atoms to galaxies, and from ancient libraries to space probes.',
      'Along the way it asks how we came to know any of it.',
      'And what that knowledge says about us.',
    ],
  },
  {
    id: 'discovery-of-india',
    title: 'The Discovery of India',
    author: 'Jawaharlal Nehru',
    bookId: 'discovery-of-india',
    unit: 'chapter',
    number: 1,
    duration: 280,
    start: 0,
    lines: [
      'This book was written in a prison cell, over five months.',
      'Without a library, its author wrote from memory.',
      'It travels from the Indus valley to the freedom struggle.',
      'It is a history, and also a search for what holds a country together.',
      'Listen for the questions as much as the answers.',
    ],
  },
  {
    id: 'dune',
    title: 'Dune',
    author: 'Frank Herbert',
    bookId: 'dune',
    unit: 'chapter',
    number: 1,
    duration: 250,
    start: 0,
    lines: [
      'A young man and his family move to a desert planet.',
      'Water is precious there, and a spice is worth more than anything.',
      'Everyone wants control of it.',
      'What follows is a story of power, ecology and belief.',
      'Many readers call it the greatest science fiction novel ever written.',
    ],
  },
  {
    id: 'wings-of-fire',
    title: 'Wings of Fire',
    author: 'A. P. J. Abdul Kalam',
    bookId: 'wings-of-fire',
    unit: 'chapter',
    number: 1,
    duration: 220,
    start: 0,
    lines: [
      'A boy grows up in Rameswaram, selling newspapers before school.',
      'He watches birds and wonders how they fly.',
      'Years later he helps build India’s rockets and missiles.',
      'This is his story, told in his own warm, plain voice.',
      'It is about teachers, failures and starting again.',
    ],
  },
  {
    id: 'ignited-minds',
    title: 'Ignited Minds',
    author: 'A. P. J. Abdul Kalam',
    bookId: 'ignited-minds',
    unit: 'chapter',
    number: 1,
    duration: 210,
    start: 0,
    lines: [
      'This book is written for young people.',
      'It asks what each of us could do for the country.',
      'It is full of meetings with students, scientists and teachers.',
      'The message is simple: dream, then work hard on the dream.',
      'It is short enough to finish in an evening.',
    ],
  },
  {
    id: 'tell-tale-brain',
    title: 'The Tell-Tale Brain',
    author: 'V. S. Ramachandran',
    bookId: 'tell-tale-brain',
    unit: 'chapter',
    number: 1,
    duration: 240,
    start: 0,
    lines: [
      'A patient feels pain in an arm that is no longer there.',
      'Another sees numbers in colour.',
      'A neurologist uses cases like these to ask how the brain makes us who we are.',
      'Each strange story opens a door onto ordinary minds.',
      'Including yours.',
    ],
  },
  {
    id: 'stories-stick',
    title: 'Why stories stick',
    author: 'Presidency University Library',
    unit: 'part',
    number: 1,
    duration: 300,
    start: 0,
    lines: [
      'Try to remember a list of ten words. Now try to remember a story.',
      'The story wins, almost every time.',
      'Stories give facts a shape: a beginning, a problem, an ending.',
      'They also make us feel something, and feelings help memory.',
      'Next time you revise, try turning your notes into a story.',
    ],
  },
  {
    id: 'sleep-lab',
    title: 'A night in a sleep lab',
    author: 'Presidency University Library',
    unit: 'part',
    number: 1,
    duration: 720,
    start: 0,
    lines: [
      'It is nine at night, and wires are being taped to a volunteer’s head.',
      'Each wire listens to a different signal: brain waves, eye movements, muscles.',
      'Lights go out. The first hour is quiet, deep sleep.',
      'Then the eyes start to dart from side to side. A dream has begun.',
      'In the morning, the volunteer remembers a train, a lake and an exam.',
    ],
  },
  {
    id: 'internet-began',
    title: 'How the internet began',
    author: 'Presidency University Library',
    unit: 'part',
    number: 1,
    duration: 1200,
    start: 0,
    lines: [
      'In 1969, two computers tried to talk to each other for the first time.',
      'The first message was meant to be “login”. It crashed after two letters.',
      'Over the next twenty years, small networks joined into one big one.',
      'Then the web arrived, and anyone could publish a page.',
      'Today, the same ideas carry everything from lectures to this recording.',
    ],
  },
]

export function getAudio(id: string | undefined): Audio | undefined {
  return audios.find((a) => a.id === id)
}

/** Start time (seconds) of each read-along line, weighted by its length. */
export function lineStarts(a: Audio): number[] {
  const total = a.lines.reduce((s, l) => s + l.length, 0)
  let acc = 0
  return a.lines.map((l) => {
    const t = (acc / total) * a.duration
    acc += l.length
    return t
  })
}

export function activeLine(a: Audio, t: number): number {
  const starts = lineStarts(a)
  let i = 0
  for (let k = 0; k < starts.length; k++) if (t >= starts[k]) i = k
  return i
}

export function clock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Bars for the waveform: tall or short, in a fixed pseudo-random pattern. */
export const waveBars: { x: number; tall: boolean }[] = (() => {
  const out: { x: number; tall: boolean }[] = []
  let x = 0
  let seed = 7
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }
  while (x <= 388) {
    out.push({ x, tall: rnd() < 0.3 })
    x += 2 + Math.round(rnd() * 6)
  }
  return out
})()

export const shortListens = [
  { id: 'stories-stick', minutes: 5, colour: '#EE7D23' },
  { id: 'sleep-lab', minutes: 12, colour: '#2F78BD' },
  { id: 'internet-began', minutes: 20, colour: '#0D3050' },
]

export const forYou = ['discovery-of-india', 'sapiens', 'cosmos', 'why-we-sleep', 'dune', 'wings-of-fire', 'tell-tale-brain', 'ignited-minds']
