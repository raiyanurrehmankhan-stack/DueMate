import { UserX } from 'lucide-react'
import { Button } from '../components/Button'
import { StandalonePage } from '../components/StandalonePage'
import { useAuth } from '../hooks/useAuth'
import { usePageTitle } from '../hooks/usePageTitle'
import { useToast } from '../hooks/useToast'
import { errorMessage } from '../utils/errors'

export function AccountDeactivatedPage() {
  usePageTitle('Account deactivated')
  const { signOut } = useAuth()
  const showToast = useToast()

  return (
    <StandalonePage
      icon={UserX}
      title="Account deactivated"
      action={
        <Button onClick={() => signOut().catch((reason) => showToast(errorMessage(reason), 'error'))}>
          Sign out
        </Button>
      }
    >
      An administrator has deactivated this account. Your tasks are kept. Contact your administrator
      to have it activated again.
    </StandalonePage>
  )
}
