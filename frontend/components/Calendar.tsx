import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Priority, Task } from '../types'
import { formatLongDate, monthWeeks, parseISODate } from '../utils/dates'
import { isOverdue, PRIORITIES } from '../utils/tasks'
import { Button } from './Button'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const VISIBLE_PER_DAY = 2

const PRIORITY_STYLE: Record<Priority, { chip: string; dot: string }> = {
  High: { chip: 'bg-high-tint text-high-text', dot: 'bg-high' },
  Medium: { chip: 'bg-medium-tint text-medium-text', dot: 'bg-medium' },
  Low: { chip: 'bg-low-tint text-low-text', dot: 'bg-low' },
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

  function renderDay(date: string, weekend: boolean) {
    const tasks = tasksByDate.get(date) ?? []
    const count = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`
    const hidden = tasks.length - VISIBLE_PER_DAY
    const isToday = date === today
    const day = parseISODate(date)
    const background = isToday ? 'bg-brand-tint/60' : weekend ? 'bg-page/70' : 'bg-white'

    return (
      <div
        className={`flex h-full min-h-14 flex-col rounded-lg border md:min-h-28 md:gap-1 md:p-1.5 ${background} ${date === selected ? 'border-brand ring-1 ring-brand' : 'border-line'}`}
      >
        <button
          type="button"
          onClick={() => onSelect(date)}
          aria-pressed={date === selected}
          aria-current={isToday ? 'date' : undefined}
          aria-label={`${formatLongDate(date)}, ${count}`}
          className="flex w-full flex-1 flex-col items-center gap-0.5 rounded-md pt-1 hover:bg-brand-tint focus-visible:-outline-offset-2 md:flex-none md:items-end md:pt-0"
        >
          <span
            className={`grid size-7 place-items-center rounded-full text-[15px] tabular-nums ${isToday ? 'bg-brand font-bold text-white' : day.getMonth() === month ? 'font-medium' : 'text-muted'}`}
          >
            {day.getDate()}
          </span>
          {tasks.length > 0 && (
            <span className="rounded-full bg-navy px-1.5 text-xs font-semibold text-white md:hidden">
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
                  className={`block w-full rounded-md px-2 py-1 text-left text-[13px] leading-tight hover:brightness-95 ${PRIORITY_STYLE[task.priority].chip}`}
                >
                  <span className={`block truncate font-semibold ${task.status === 'Done' ? 'line-through' : ''}`}>
                    {task.title}
                  </span>
                  <span className="block text-xs">
                    {task.priority}
                    {task.status === 'Done' && ', done'}
                    {isOverdue(task, today) && ', overdue'}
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
                  className="min-h-6 rounded-sm px-1 text-[13px] text-brand-dark underline"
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
    <section aria-label="Month calendar" className="panel overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line p-3 sm:px-5 sm:py-4">
        <div className="flex gap-2">
          <Button onClick={() => onMonthChange(-1)} aria-label="Previous month" className="w-10 px-0!">
            <ChevronLeft aria-hidden="true" size={20} />
          </Button>
          <Button onClick={() => onMonthChange(1)} aria-label="Next month" className="w-10 px-0!">
            <ChevronRight aria-hidden="true" size={20} />
          </Button>
        </div>
        <h2 aria-live="polite" className="text-xl font-bold sm:text-2xl">
          {label}
        </h2>
        <ul aria-label="Priority colours" className="ml-auto flex gap-4 text-sm text-muted max-md:hidden">
          {PRIORITIES.map((priority) => (
            <li key={priority} className="flex items-center gap-1.5">
              <span className={`size-2.5 rounded-full ${PRIORITY_STYLE[priority].dot}`} />
              {priority}
            </li>
          ))}
        </ul>
      </div>
      {/* A fixed height on the table lets each day fill its row. */}
      <table className="h-px w-full table-fixed border-separate border-spacing-1 p-1 md:border-spacing-2 md:p-2">
        <thead>
          <tr>
            {WEEKDAYS.map((day) => (
              <th key={day} scope="col" abbr={day} className="py-1.5 text-sm font-medium text-muted">
                {day.slice(0, 3)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(year, month).map((week) => (
            <tr key={week[0]}>
              {week.map((date, day) => (
                <td key={date} className="h-full p-0 align-top">
                  {renderDay(date, day === 0 || day === 6)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
