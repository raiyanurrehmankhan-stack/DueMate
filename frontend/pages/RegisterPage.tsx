import { Link } from 'react-router'
import { AccountForm } from '../components/AccountForm'
import { useAuth } from '../hooks/useAuth'
import { usePageTitle } from '../hooks/usePageTitle'
import { AccountLayout } from '../layouts/AccountLayout'
import { validateRegistration } from '../utils/accounts'

export function RegisterPage() {
  usePageTitle('Create an account')
  const { register } = useAuth()

  return (
    <AccountLayout title="Create your account" subtitle="For students">
      <AccountForm
        registering
        submitLabel="Create account"
        validate={validateRegistration}
        onSubmit={({ name, email, password }) => register(name, email, password)}
      />
      <p className="mt-6 text-center text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-brand-dark underline">
          Sign in
        </Link>
      </p>
    </AccountLayout>
  )
}
