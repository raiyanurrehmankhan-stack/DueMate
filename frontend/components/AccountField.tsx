import type { ComponentProps } from 'react'
import { fieldClass } from './fieldStyles'

interface AccountFieldProps extends Omit<ComponentProps<'input'>, 'id' | 'name' | 'className'> {
  name: string
  label: string
  hint?: string
  error?: string
}

/** A labelled text field for the sign-in and registration forms. */
export function AccountField({ name, label, hint, error, ...input }: AccountFieldProps) {
  const note = error ?? hint
  return (
    <div>
      <label htmlFor={name} className="mb-1 block font-medium">
        {label}
      </label>
      <input
        {...input}
        id={name}
        name={name}
        required
        className={fieldClass}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${name}-note` : undefined}
      />
      {note && (
        <p id={`${name}-note`} className={`mt-1 text-[13px] ${error ? 'text-danger' : 'text-muted'}`}>
          {note}
        </p>
      )}
    </div>
  )
}
