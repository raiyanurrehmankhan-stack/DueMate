export interface AccountInput {
  name: string
  email: string
  password: string
}

export type AccountErrors = Partial<Record<keyof AccountInput, string>>

/** Quick checks before sending. The server checks everything again. */
export function validateRegistration({ name, email, password }: AccountInput): AccountErrors {
  const errors: AccountErrors = {}
  if (!name.trim()) errors.name = 'Enter your name.'
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Enter a valid email address.'
  if (password.length < 8) errors.password = 'Use at least 8 characters.'
  return errors
}

export function validateSignIn({ email, password }: AccountInput): AccountErrors {
  const errors: AccountErrors = {}
  if (!email.trim()) errors.email = 'Enter your email address.'
  if (!password) errors.password = 'Enter your password.'
  return errors
}
