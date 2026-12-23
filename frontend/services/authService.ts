import type { Session } from '../types'
import { readValue, removeValue, ServiceError, simulateRequest, writeValue } from './storage'
import { studentService } from './studentService'

/**
 * DEMO SIGN-IN. There is no password and no real security here: the chosen role is simply
 * remembered in this browser. All sign-in logic lives in this file, so real authentication
 * can replace these functions without touching the pages.
 */

const KEY = 'session'
type StoredSession = { role: 'admin' } | { role: 'student'; studentId: string }

export const authService = {
  /** Looks the student up each time, so a deactivated account is noticed. */
  async getSession(): Promise<Session | null> {
    const stored = readValue<StoredSession>(KEY)
    if (stored?.role === 'admin') return { role: 'admin' }
    if (stored?.role !== 'student') return null
    const student = await studentService.get(stored.studentId)
    return student && { role: 'student', student }
  },

  async signInAsStudent(studentId: string): Promise<Session> {
    const student = await studentService.get(studentId)
    if (!student) throw new ServiceError('This student no longer exists.')
    writeValue(KEY, { role: 'student', studentId } satisfies StoredSession)
    return { role: 'student', student }
  },

  async signInAsAdmin(): Promise<Session> {
    await simulateRequest()
    writeValue(KEY, { role: 'admin' } satisfies StoredSession)
    return { role: 'admin' }
  },

  async signOut(): Promise<void> {
    removeValue(KEY)
  },
}
