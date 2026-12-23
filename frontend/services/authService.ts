import type { Account, Session } from '../types'
import { clearToken, hasToken, publicPost, request, saveToken, ServiceError } from './api'

interface SignedIn {
  token: string
  user: Account
}

const toSession = (user: Account): Session =>
  user.role === 'admin' ? { role: 'admin', admin: user } : { role: 'student', student: user }

async function signInWith(path: string, details: object): Promise<Session> {
  const { token, user } = await publicPost<SignedIn>(path, details)
  saveToken(token)
  return toSession(user)
}

export const authService = {
  /** Asks the server who is signed in, so an expired or deactivated account is noticed. */
  async getSession(): Promise<Session | null> {
    if (!hasToken()) return null
    try {
      return toSession(await request<Account>('/auth/me'))
    } catch (error) {
      if (error instanceof ServiceError && error.status === 401) return null
      if (error instanceof ServiceError && error.status === 403) return { role: 'deactivated' }
      throw error
    }
  },

  signIn: (email: string, password: string) => signInWith('/auth/login', { email, password }),

  /** Creates a student account and signs it in. */
  register: (name: string, email: string, password: string) =>
    signInWith('/auth/register', { name, email, password }),

  async signOut(): Promise<void> {
    clearToken()
  },
}
