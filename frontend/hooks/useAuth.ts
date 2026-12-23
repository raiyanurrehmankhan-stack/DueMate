import { createContext, useContext } from 'react'
import type { Session } from '../types'

export interface AuthContextValue {
  session: Session | null
  /** Why the user was signed out, if it was not their choice. */
  notice: string
  signIn: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
