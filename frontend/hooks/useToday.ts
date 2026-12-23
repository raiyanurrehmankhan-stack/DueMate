import { useEffect, useState } from 'react'
import { toISODate } from '../utils/dates'

/** Today's local date, kept right if the page stays open past midnight. */
export function useToday(): string {
  const [today, setToday] = useState(() => toISODate(new Date()))

  useEffect(() => {
    const update = () => setToday(toISODate(new Date()))
    const timer = setInterval(update, 30_000)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return today
}
