import { Search } from 'lucide-react'
import { fieldClass } from './fieldStyles'

interface SearchFieldProps {
  /** Used as both the placeholder and the accessible name. */
  label: string
  value: string
  onChange: (value: string) => void
}

export function SearchField({ label, value, onChange }: SearchFieldProps) {
  return (
    <div className="relative">
      <Search
        aria-hidden="true"
        size={19}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${fieldClass} pl-10! text-ellipsis placeholder:text-muted`}
      />
    </div>
  )
}
