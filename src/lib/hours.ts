// Sample opening hours: Monday to Saturday, 8 am to 8 pm. Closed on Sunday.
export function libraryStatus(now = new Date()) {
  const day = now.getDay()
  const h = now.getHours() + now.getMinutes() / 60
  const openDay = day !== 0
  const open = openDay && h >= 8 && h < 20
  let text: string
  if (open) text = 'Open now until 8 pm'
  else if (openDay && h < 8) text = 'Closed. Opens at 8 am'
  else if (day === 6 || day === 0) text = day === 0 ? 'Closed today. Opens Monday at 8 am' : 'Closed. Opens Monday at 8 am'
  else text = 'Closed. Opens tomorrow at 8 am'
  return { open, text }
}

const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
export function numberWord(n: number): string {
  return words[n] ?? String(n)
}
