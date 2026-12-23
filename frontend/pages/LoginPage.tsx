import { Info } from 'lucide-react'
import { Link } from 'react-router'
import { AccountForm } from '../components/AccountForm'
import { useAuth } from '../hooks/useAuth'
import { usePageTitle } from '../hooks/usePageTitle'
import { AccountLayout } from '../layouts/AccountLayout'
import { validateSignIn } from '../utils/accounts'

export function LoginPage() {
  usePageTitle('Sign in')
  const { notice, signIn } = useAuth()

  return (
    <AccountLayout title="Welcome to DueMate" subtitle="Sign in to continue">
      {notice && (
        <p role="status" className="mt-6 flex gap-2.5 rounded-lg bg-brand-tint/60 p-3 text-sm">
          <Info aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-brand-dark" />
          <span>{notice}</span>
        </p>
      )}
      <AccountForm
        submitLabel="Sign in"
        validate={validateSignIn}
        onSubmit={({ email, password }) => signIn(email, password)}
      />
      <p className="mt-6 text-center text-muted">
        New student?{' '}
        <Link to="/register" className="font-medium text-brand-dark underline">
          Create an account
        </Link>
      </p>
    </AccountLayout>
  )
}
