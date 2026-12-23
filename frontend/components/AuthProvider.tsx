import { useMemo, type ReactNode } from 'react'
import { AuthContext, type AuthContextValue } from '../hooks/useAuth'
import { useAsyncData } from '../hooks/useAsyncData'
import { authService } from '../services/authService'
import { ErrorState, LoadingState } from './AsyncState'

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, error, loading, retry, setData } = useAsyncData(authService.getSession)

  const value = useMemo<AuthContextValue>(
    () => ({
      session: session ?? null,
      signInAsStudent: async (studentId) => setData(await authService.signInAsStudent(studentId)),
      signInAsAdmin: async () => setData(await authService.signInAsAdmin()),
      signOut: async () => {
        await authService.signOut()
        setData(null)
      },
    }),
    [session, setData],
  )

  if (loading) return <LoadingState label="Loading DueMate" />
  if (error !== undefined) {
    return (
      <div className="mx-auto max-w-lg p-4">
        <ErrorState message={error} onRetry={retry} />
      </div>
    )
  }
  return <AuthContext value={value}>{children}</AuthContext>
}
