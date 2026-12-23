import { useId } from 'react'
import type { SortKey, TaskQuery } from '../types'
import { PRIORITIES } from '../utils/tasks'
import { Button } from './Button'
import { fieldClass } from './fieldStyles'

interface FilterProps {
  query: TaskQuery
  onChange: (changes: Partial<TaskQuery>) => void
}

/** Status buttons and search, shown above the list. */
export function FilterBar({ query, onChange }: FilterProps) {
  return (
    <div role="search" className="grid gap-3.5">
      <div role="group" aria-label="Status" className="flex gap-1.5">
        {(['All', 'Pending', 'Done'] as const).map((status) => (
          <Button
            key={status}
            variant={query.status === status ? 'primary' : 'outline'}
            aria-pressed={query.status === status}
            onClick={() => onChange({ status })}
          >
            {status}
          </Button>
        ))}
      </div>
      <input
        type="search"
        aria-label="Search by title or description"
        placeholder="Search by title or description"
        value={query.search}
        onChange={(event) => onChange({ search: event.target.value })}
        className={`${fieldClass} placeholder:text-muted`}
      />
    </div>
  )
}

const SORTS: Record<SortKey, string> = {
  dueDate: 'Due date',
  priority: 'Priority',
  newest: 'Newest',
}

/** Priority, subject and sort: a side panel on wide screens, one compact row on small ones. */
export function FilterPanel({ query, onChange, subjects }: FilterProps & { subjects: string[] }) {
  const id = useId()
  const labelClass = 'mb-0.5 block font-semibold'

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-2.5 lg:rounded-lg lg:border lg:border-line lg:bg-white lg:p-4"
    >
      <h2 id={`${id}-heading`} className="text-2xl font-bold max-lg:sr-only">
        Filter and sort
      </h2>
      <div className="min-w-0">
        <label htmlFor={`${id}-priority`} className={labelClass}>
          Priority
        </label>
        <select
          id={`${id}-priority`}
          value={query.priority}
          onChange={(event) => onChange({ priority: event.target.value as TaskQuery['priority'] })}
          className={fieldClass}
        >
          <option>All</option>
          {PRIORITIES.map((priority) => (
            <option key={priority}>{priority}</option>
          ))}
        </select>
      </div>
      <div className="min-w-0">
        <label htmlFor={`${id}-subject`} className={labelClass}>
          Subject
        </label>
        <select
          id={`${id}-subject`}
          value={query.subject}
          onChange={(event) => onChange({ subject: event.target.value })}
          className={fieldClass}
        >
          <option value="">All</option>
          {subjects.map((subject) => (
            <option key={subject}>{subject}</option>
          ))}
        </select>
      </div>
      <div className="min-w-0">
        <label htmlFor={`${id}-sort`} className={labelClass}>
          Sort by
        </label>
        <select
          id={`${id}-sort`}
          value={query.sort}
          onChange={(event) => onChange({ sort: event.target.value as SortKey })}
          className={fieldClass}
        >
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </section>
  )
}
