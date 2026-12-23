import { ChevronDown } from 'lucide-react'
import { useId } from 'react'
import type { TaskQuery } from '../types'
import { PRIORITIES } from '../utils/tasks'
import { SearchField } from './SearchField'

interface FilterSelectProps<T extends string> {
  label: string
  /** Left padding that clears the label, which sits inside the box. */
  inset: string
  value: T
  options: [value: T, text: string][]
  onChange: (value: T) => void
}

/** A dropdown that reads "Label: choice". The select fills the box, so all of it can be clicked. */
function FilterSelect<T extends string>(props: FilterSelectProps<T>) {
  const { label, inset, value, options, onChange } = props
  const id = useId()
  return (
    <div className="relative min-w-0">
      <label
        htmlFor={id}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted after:content-[':']"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        // The options come from the list above, so the value is always a T.
        onChange={(event) => onChange(event.target.value as T)}
        className={`min-h-10 w-full appearance-none rounded-lg border border-field bg-white py-2 pr-8 font-semibold text-ellipsis ${inset}`}
      >
        {options.map(([optionValue, text]) => (
          <option key={optionValue} value={optionValue}>
            {text}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        size={17}
        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted"
      />
    </div>
  )
}

interface FilterBarProps {
  query: TaskQuery
  onChange: (changes: Partial<TaskQuery>) => void
  subjects: string[]
}

export function FilterBar({ query, onChange, subjects }: FilterBarProps) {
  return (
    <div role="search" className="panel grid gap-3 p-3 sm:p-4">
      <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(0,1fr))]">
        <div className="col-span-full xl:col-span-1">
          <SearchField
            label="Search by title or description"
            value={query.search}
            onChange={(search) => onChange({ search })}
          />
        </div>
        <FilterSelect
          label="Status"
          inset="pl-[4.3rem]"
          value={query.status}
          options={[
            ['All', 'All'],
            ['Pending', 'Pending'],
            ['Done', 'Done'],
          ]}
          onChange={(status) => onChange({ status })}
        />
        <FilterSelect
          label="Priority"
          inset="pl-[4.8rem]"
          value={query.priority}
          options={[['All', 'All'], ...PRIORITIES.map((name): [typeof name, string] => [name, name])]}
          onChange={(priority) => onChange({ priority })}
        />
        <FilterSelect
          label="Subject"
          inset="pl-[4.9rem]"
          value={query.subject}
          options={[['', 'All'], ...subjects.map((name): [string, string] => [name, name])]}
          onChange={(subject) => onChange({ subject })}
        />
        <FilterSelect
          label="Sort"
          inset="pl-[3.4rem]"
          value={query.sort}
          options={[
            ['dueDate', 'Due date'],
            ['priority', 'Priority'],
            ['newest', 'Newest'],
          ]}
          onChange={(sort) => onChange({ sort })}
        />
      </div>
      {subjects.length > 1 && (
        <div role="group" aria-label="Quick subject filters" className="flex flex-wrap gap-2 max-lg:hidden">
          {subjects.map((subject) => {
            const pressed = query.subject === subject
            return (
              <button
                key={subject}
                type="button"
                aria-pressed={pressed}
                onClick={() => onChange({ subject: pressed ? '' : subject })}
                className={`min-h-8 rounded-full border px-3 text-sm wrap-anywhere ${pressed ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-field hover:bg-page'}`}
              >
                {subject}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
