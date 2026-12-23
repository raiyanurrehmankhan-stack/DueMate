/** Dates are handled as local-time YYYY-MM-DD strings, which also sort correctly as text. */

export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${String(date.getFullYear()).padStart(4, '0')}-${month}-${day}`
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function isValidISODate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && toISODate(parseISODate(value)) === value
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export function formatLongDate(iso: string): string {
  return parseISODate(iso).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** Weeks of a month, Monday first. Days outside the month are null. `month` is 0 to 11. */
export function monthWeeks(year: number, month: number): (string | null)[][] {
  const leading = (new Date(year, month, 1).getDay() + 6) % 7
  const dayCount = new Date(year, month + 1, 0).getDate()
  const cells: (string | null)[] = Array<null>(leading).fill(null)
  for (let day = 1; day <= dayCount; day++) cells.push(toISODate(new Date(year, month, day)))
  while (cells.length % 7 !== 0) cells.push(null)

  const weeks: (string | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

/** "today", "tomorrow", "yesterday" or a short date such as "26 Dec 2026". */
export function formatDueDate(iso: string, today: string): string {
  if (iso === today) return 'today'
  if (iso === addDays(today, 1)) return 'tomorrow'
  if (iso === addDays(today, -1)) return 'yesterday'
  return parseISODate(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
