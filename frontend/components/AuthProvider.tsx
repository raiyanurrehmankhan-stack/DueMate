import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { AuthContext, type AuthContextValue } from '../hooks/useAuth'
import { useAsyncData } from '../hooks/useAsyncData'
import { onAccessLost } from '../services/api'
import { authService } from '../services/authService'
import { ErrorState, LoadingState } from './AsyncState'

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, error, loading, retry, setData } = useAsyncData(authService.getSession)
  const [notice, setNotice] = useState('')

  useEffect(
    () =>
      onAccessLost((reason) => {
        if (reason === 'deactivated') return setData({ role: 'deactivated' })
        setNotice('Your session has expired. Sign in again.')
        setData(null)
      }),
    [setData],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      session: session ?? null,
      notice,
      signIn: async (email, password) => {
        setData(await authService.signIn(email, password))
        setNotice('')
      },
      register: async (name, email, password) => {
        setData(await authService.register(name, email, password))
        setNotice('')
      },
      signOut: async () => {
        await authService.signOut()
        setNotice('')
        setData(null)
      },
    }),
    [session, notice, setData],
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
