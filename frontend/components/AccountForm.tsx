import { ArrowRight } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import type { AccountErrors, AccountInput } from '../utils/accounts'
import { errorMessage } from '../utils/errors'
import { AccountField } from './AccountField'
import { Button } from './Button'

interface AccountFormProps {
  /** Registering also asks for a name. */
  registering?: boolean
  submitLabel: string
  validate: (input: AccountInput) => AccountErrors
  /** Signs the person in. If it fails, the form stays filled in and shows why. */
  onSubmit: (input: AccountInput) => Promise<void>
}

export function AccountForm({ registering = false, submitLabel, validate, onSubmit }: AccountFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<AccountInput>({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<AccountErrors>({})
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')

  /** Props shared by every field. */
  const field = (name: keyof AccountInput) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: ({ target }: { target: HTMLInputElement }) => {
      setValues((current) => ({ ...current, [name]: target.value }))
      setErrors((current) => ({ ...current, [name]: undefined }))
    },
  })

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setFailure('')
    const found = validate(values)
    setErrors(found)
    const firstInvalid = (['name', 'email', 'password'] as const).find((name) => found[name])
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    setBusy(true)
    try {
      await onSubmit(values)
    } catch (reason) {
      setFailure(errorMessage(reason))
      setBusy(false)
    }
  }

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="mt-6 grid gap-4">
      {registering && <AccountField {...field('name')} label="Name" autoComplete="name" maxLength={80} />}
      <AccountField {...field('email')} label="Email" type="email" autoComplete="email" />
      <AccountField
        {...field('password')}
        label="Password"
        type="password"
        autoComplete={registering ? 'new-password' : 'current-password'}
        hint={registering ? 'Use at least 8 characters.' : undefined}
      />
      {failure && (
        <p role="alert" className="text-sm text-danger">
          {failure}
        </p>
      )}
      <Button type="submit" variant="primary" className="min-h-13 w-full text-lg" disabled={busy}>
        {submitLabel}
        <ArrowRight aria-hidden="true" size={20} />
      </Button>
    </form>
  )
}
