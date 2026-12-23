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

/**
 * The weeks needed to show a month, Sunday first. The first and last weeks are filled
 * with days from the neighbouring months. `month` is 0 to 11.
 */
export function monthWeeks(year: number, month: number): string[][] {
  const leading = new Date(year, month, 1).getDay()
  const dayCount = new Date(year, month + 1, 0).getDate()
  const weekCount = Math.ceil((leading + dayCount) / 7)
  return Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, day) =>
      toISODate(new Date(year, month, 1 - leading + week * 7 + day)),
    ),
  )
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
