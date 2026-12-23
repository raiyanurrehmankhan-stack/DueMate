import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Priority, Task } from '../types'
import { formatLongDate, monthWeeks, parseISODate } from '../utils/dates'
import { isOverdue } from '../utils/tasks'
import { Button } from './Button'

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const VISIBLE_PER_DAY = 2

const EDGE: Record<Priority, string> = {
  High: 'border-high',
  Medium: 'border-medium',
  Low: 'border-low',
}

interface CalendarProps {
  year: number
  /** 0 to 11 */
  month: number
  today: string
  selected: string
  tasksByDate: Map<string, Task[]>
  onMonthChange: (offset: -1 | 1) => void
  onSelect: (date: string) => void
  onOpenTask: (task: Task) => void
}

export function Calendar(props: CalendarProps) {
  const { year, month, today, selected, tasksByDate, onMonthChange, onSelect, onOpenTask } = props
  const label = new Date(year, month, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

  function renderDay(date: string) {
    const tasks = tasksByDate.get(date) ?? []
    const count = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`
    const hidden = tasks.length - VISIBLE_PER_DAY
    const isToday = date === today

    return (
      <div className="flex h-full min-h-14 flex-col md:min-h-28 md:gap-1 md:p-1">
        <button
          type="button"
          onClick={() => onSelect(date)}
          aria-pressed={date === selected}
          aria-current={isToday ? 'date' : undefined}
          aria-label={`${formatLongDate(date)}, ${count}`}
          className="flex w-full flex-1 flex-col items-center gap-0.5 rounded-md pt-1 hover:bg-page focus-visible:-outline-offset-2 md:flex-none md:items-start md:p-0.5"
        >
          <span
            className={`grid size-7 place-items-center rounded-full tabular-nums ${isToday ? 'bg-brand font-bold text-white' : ''}`}
          >
            {parseISODate(date).getDate()}
          </span>
          {tasks.length > 0 && (
            <span className="rounded bg-ink px-1.5 text-xs font-semibold text-white md:hidden">
              {tasks.length}
            </span>
          )}
        </button>
        {tasks.length > 0 && (
          <ul className="hidden gap-1 md:grid">
            {tasks.slice(0, VISIBLE_PER_DAY).map((task) => (
              <li key={task.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => onOpenTask(task)}
                  title={task.title}
                  className={`block w-full rounded-sm border-l-4 bg-page px-1.5 py-0.5 text-left text-[13px] leading-tight hover:bg-line ${EDGE[task.priority]}`}
                >
                  <span className={`block truncate font-semibold ${task.status === 'Done' ? 'text-muted line-through' : ''}`}>
                    {task.title}
                  </span>
                  <span className="block text-xs">
                    {task.priority}
                    {task.status === 'Done' && ', done'}
                    {isOverdue(task, today) && <span className="font-semibold text-danger">, overdue</span>}
                  </span>
                </button>
              </li>
            ))}
            {hidden > 0 && (
              <li>
                <button
                  type="button"
                  onClick={() => onSelect(date)}
                  aria-label={`Show all ${count} on ${formatLongDate(date)}`}
                  className="rounded-sm px-1 text-[13px] text-brand underline"
                >
                  {hidden} more
                </button>
              </li>
            )}
          </ul>
        )}
      </div>
    )
  }

  return (
    <section aria-label="Month calendar">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 aria-live="polite" className="text-2xl font-bold">
          {label}
        </h2>
        <div className="flex gap-1.5">
          <Button onClick={() => onMonthChange(-1)} aria-label="Previous month">
            <ChevronLeft aria-hidden="true" size={18} />
            <span className="max-sm:hidden">Previous</span>
          </Button>
          <Button onClick={() => onMonthChange(1)} aria-label="Next month">
            <span className="max-sm:hidden">Next</span>
            <ChevronRight aria-hidden="true" size={18} />
          </Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border border-line bg-white">
        {/* Fixed height on the table lets each cell's contents fill the row. */}
        <table className="h-px w-full table-fixed border-collapse">
          <thead>
            <tr>
              {WEEKDAYS.map((day) => (
                <th key={day} scope="col" abbr={day} className="py-2 text-[13px] font-semibold">
                  {day.slice(0, 3)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthWeeks(year, month).map((week, index) => (
              <tr key={index}>
                {week.map((date, day) => (
                  <td
                    key={day}
                    className={`h-full border-t border-line p-0 align-top not-first:border-l ${date ? '' : 'bg-page/60'} ${date && date === selected ? 'shadow-[inset_0_0_0_2px_var(--color-brand)]' : ''}`}
                  >
                    {date && renderDay(date)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
