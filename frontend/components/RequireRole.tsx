import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { AccountDeactivatedPage } from '../pages/AccountDeactivatedPage'
import type { Role } from '../types'

/** Sends signed-out visitors to sign in, and people with another role to their own home page. */
export function RequireRole({ role }: { role: Role }) {
  const { session } = useAuth()
  if (!session) return <Navigate to="/login" replace />
  if (session.role === 'deactivated') return <AccountDeactivatedPage />
  if (session.role !== role) return <Navigate to={session.role === 'admin' ? '/admin' : '/'} replace />
  return <Outlet />
}
