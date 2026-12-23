import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest'
import { readServerEnv } from '../src/config/env.js'
import type { DatabaseConnection } from '../src/config/database.js'
import { todayInKarachi } from '../src/utils/dates.js'
import { CLIENT_URL, createApi, registerStudent, type Api } from './support/api.js'
import { createTestDatabase } from './support/database.js'

let db: DatabaseConnection
let api: Api
beforeAll(async () => {
  db = await createTestDatabase()
  api = createApi(db)
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})
afterAll(() => db.close())

test('health reports whether the database answers', async () => {
  expect((await api.get('/api/health').expect(200)).body).toEqual({ status: 'ok' })

  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const broken = createApi({ ...db, query: () => Promise.reject(new Error('secret detail')) })
  const { body } = await broken.get('/api/health').expect(500)
  expect(body).toEqual({ message: 'Something went wrong. Please try again.' })
  expect(log).toHaveBeenCalled()
})

test('unknown addresses and bad bodies get JSON errors', async () => {
  expect((await api.get('/api/nothing').expect(404)).body).toEqual({ message: 'This address does not exist.' })
  await api.get('/').expect(404)
  const { auth } = await registerStudent(api, 'Amna')
  await api.get('/api/tasks/%E0%A4%A').set(auth).expect(400)
  const send = (body: string) =>
    api.post('/api/tasks').set(auth).set('Content-Type', 'application/json').send(body).expect(400)
  expect((await send('{"title":')).body).toEqual({ message: 'The request is not valid JSON.' })
  expect((await send('[]')).body).toEqual({ message: 'Send a JSON object.' })
  expect((await send(JSON.stringify({ title: 'x'.repeat(30_000) }))).body).toEqual({
    message: 'The request is too large.',
  })
})

test('security headers are set and only the frontend is allowed by CORS', async () => {
  const { headers } = await api.get('/api/health').set('Origin', 'https://evil.example')
  expect(headers['access-control-allow-origin']).toBe(CLIENT_URL)
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['cache-control']).toBe('no-store')
  expect(headers).not.toHaveProperty('x-powered-by')
})

test('failed sign-ins and registrations are limited', async () => {
  const limited = createApi(db, { rateLimits: { failedLogins: 2, registrations: 1 } })
  const wrong = { email: 'x@example.edu', password: 'wrong password' }
  await limited.post('/api/auth/login').send(wrong).expect(401)
  await limited.post('/api/auth/login').send(wrong).expect(401)
  const { body } = await limited.post('/api/auth/login').send(wrong).expect(429)
  expect(body).toEqual({ message: 'Too many sign-in attempts. Try again in 15 minutes.' })

  await limited.post('/api/auth/register').send({}).expect(400)
  await limited.post('/api/auth/register').send({}).expect(429)
})

test('the date is the one in Pakistan', () => {
  expect(todayInKarachi(new Date('2026-12-23T18:59:59Z'))).toBe('2026-12-23')
  expect(todayInKarachi(new Date('2026-12-23T19:00:00Z'))).toBe('2026-12-24')
})

test('settings have defaults, and problems are named without showing values', () => {
  vi.stubEnv('DATABASE_URL', 'postgresql://user:password@localhost/duemate')
  vi.stubEnv('JWT_SECRET', 'x'.repeat(32))
  vi.stubEnv('CLIENT_URL', 'https://duemate.example/')
  vi.stubEnv('PORT', '')
  for (const name of ['JWT_EXPIRES_IN', 'TRUST_PROXY_HOPS', 'DATABASE_CA_CERT']) vi.stubEnv(name, undefined)
  expect(readServerEnv()).toMatchObject({
    CLIENT_URL: 'https://duemate.example',
    PORT: 4000,
    JWT_EXPIRES_IN: '1d',
    TRUST_PROXY_HOPS: 0,
  })

  vi.stubEnv('JWT_SECRET', 'too-short')
  vi.stubEnv('CLIENT_URL', undefined)
  expect(readServerEnv).toThrow(/JWT_SECRET: must be at least 32 characters\n {2}CLIENT_URL: is missing/)
  expect(readServerEnv).not.toThrow(/too-short/)
})
