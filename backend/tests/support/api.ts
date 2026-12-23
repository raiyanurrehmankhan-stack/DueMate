import supertest from 'supertest'
import { createApp, type AppOptions } from '../../src/app.js'
import type { DatabaseConnection } from '../../src/config/database.js'
import { userModel } from '../../src/models/user.js'
import { hashPassword } from '../../src/utils/passwords.js'

export const SECRET = 'a-secret-that-is-only-used-by-the-tests'
export const CLIENT_URL = 'http://localhost:5173'
export const PASSWORD = 'correct horse'
export const TODAY = '2026-12-23'

export function createApi(db: DatabaseConnection, options: Partial<AppOptions> = {}) {
  return supertest(
    createApp({
      db,
      token: { secret: SECRET, expiresIn: '1h' },
      clientUrl: CLIENT_URL,
      rateLimits: { failedLogins: 1000, registrations: 1000 },
      today: () => TODAY,
      ...options,
    }),
  )
}

export type Api = ReturnType<typeof createApi>

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` })

export async function registerStudent(api: Api, name: string) {
  const email = `${name.toLowerCase()}@example.edu`
  const { body } = await api.post('/api/auth/register').send({ name, email, password: PASSWORD }).expect(201)
  return { id: body.user.id as string, email, auth: bearer(body.token) }
}

export async function createAdmin(db: DatabaseConnection, api: Api) {
  const email = 'admin@example.edu'
  const passwordHash = await hashPassword(PASSWORD)
  const admin = await userModel.create(db, { name: 'Admin', email, passwordHash, role: 'admin' })
  const { body } = await api.post('/api/auth/login').send({ email, password: PASSWORD }).expect(200)
  return { id: admin!.id, email, auth: bearer(body.token) }
}

export const TASK = { title: 'Lab report', subject: 'Web Engineering', dueDate: '2026-12-24' }
