import { Button } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { useAuth } from '../hooks/useAuth'
import { usePageTitle } from '../hooks/usePageTitle'
import { useToast } from '../hooks/useToast'
import { errorMessage } from '../utils/errors'

export function AccountDeactivatedPage() {
  usePageTitle('Account deactivated')
  const { signOut } = useAuth()
  const showToast = useToast()

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-8">
      <h1 className="mb-4 text-[2rem] leading-10 font-bold text-brand">DueMate</h1>
      <EmptyState
        title="Account deactivated"
        action={
          <Button onClick={() => signOut().catch((reason) => showToast(errorMessage(reason), 'error'))}>
            Sign out
          </Button>
        }
      >
        An administrator has deactivated this account. Your tasks are kept. Contact your
        administrator to have it activated again.
      </EmptyState>
    </main>
  )
}
