import { createContext, useContext } from 'react'
import type { Session } from '../types'

export interface AuthContextValue {
  session: Session | null
  signInAsStudent: (studentId: string) => Promise<void>
  signInAsAdmin: () => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
