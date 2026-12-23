import jwt from 'jsonwebtoken'
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest'
import type { DatabaseConnection } from '../src/config/database.js'
import { bearer, createApi, PASSWORD, registerStudent, SECRET, type Api } from './support/api.js'
import { clear, createTestDatabase } from './support/database.js'

let db: DatabaseConnection
let api: Api
beforeAll(async () => {
  db = await createTestDatabase()
  api = createApi(db)
})
beforeEach(() => clear(db))
afterAll(() => db.close())

const amna = { name: 'Amna', email: 'amna@example.edu', password: PASSWORD }

describe('register', () => {
  test('creates a student and signs them in, without returning the hash', async () => {
    const { body } = await api
      .post('/api/auth/register')
      .send({ ...amna, name: '  Amna ', email: ' Amna@Example.EDU ' })
      .expect(201)
    expect(body.user).toEqual({
      id: expect.any(String),
      name: 'Amna',
      email: 'amna@example.edu',
      role: 'student',
      active: true,
      createdAt: expect.any(String),
    })
    const me = await api.get('/api/auth/me').set(bearer(body.token)).expect(200)
    expect(me.body).toEqual(body.user)
  })

  test('ignores a role, id or status sent by the client', async () => {
    const id = '11111111-1111-4111-8111-111111111111'
    const { body } = await api
      .post('/api/auth/register')
      .send({ ...amna, role: 'admin', active: false, id })
      .expect(201)
    expect(body.user).toMatchObject({ role: 'student', active: true })
    expect(body.user.id).not.toBe(id)
    await api.get('/api/admin/overview').set(bearer(body.token)).expect(403)
  })

  test('stores a bcrypt hash, not the password', async () => {
    await api.post('/api/auth/register').send(amna).expect(201)
    const [row] = await db.query<{ password_hash: string }>('select password_hash from duemate.users')
    expect(row!.password_hash).toMatch(/^\$2b\$12\$/)
  })

  test('refuses an email that is already registered, in any case', async () => {
    await api.post('/api/auth/register').send(amna).expect(201)
    const { body } = await api
      .post('/api/auth/register')
      .send({ ...amna, email: 'AMNA@example.edu' })
      .expect(409)
    expect(body).toEqual({ message: 'An account with this email already exists.' })
  })

  test.each([
    [{ name: ' ' }, 'Enter your name.'],
    [{ name: undefined }, 'Enter your name.'],
    [{ name: 'a\0b' }, 'Text contains a character that is not allowed.'],
    [{ email: 'not-an-email' }, 'Enter a valid email address.'],
    [{ email: { $gt: '' } }, 'Enter an email address.'],
    [{ password: 'short12' }, 'Use at least 8 characters for the password.'],
    [{ password: 'é'.repeat(37) }, 'Use a shorter password (72 characters at most).'],
  ])('refuses %j', async (change, message) => {
    const { body } = await api.post('/api/auth/register').send({ ...amna, ...change }).expect(400)
    expect(body).toEqual({ message })
  })
})

describe('login', () => {
  beforeEach(() => registerStudent(api, 'Amna'))

  test('returns a token that expires and holds no role', async () => {
    const { body } = await api
      .post('/api/auth/login')
      .send({ email: 'AMNA@example.edu', password: PASSWORD })
      .expect(200)
    expect(body.user).toMatchObject({ email: amna.email, role: 'student' })
    expect(JSON.stringify(body)).not.toMatch(/hash/i)
    const payload = jwt.decode(body.token) as jwt.JwtPayload
    expect(Object.keys(payload).sort()).toEqual(['exp', 'iat', 'sub'])
    expect(payload.exp! - payload.iat!).toBe(3600)
  })

  test('gives the same answer for a wrong password and an unknown email', async () => {
    const wrong = await api.post('/api/auth/login').send({ ...amna, password: 'wrong password' }).expect(401)
    const unknown = await api.post('/api/auth/login').send({ ...amna, email: 'x@example.edu' }).expect(401)
    expect(wrong.body).toEqual({ message: 'Email or password is incorrect.' })
    expect(unknown.body).toEqual(wrong.body)
  })

  test('refuses injection attempts and empty fields', async () => {
    await api.post('/api/auth/login').send({ email: "' or 1=1 --", password: "' or 1=1 --" }).expect(401)
    await api.post('/api/auth/login').send({ email: { $ne: null }, password: { $ne: null } }).expect(400)
    await api.post('/api/auth/login').send({}).expect(400)
  })

  test('tells a deactivated student so, only after the right password', async () => {
    await db.query('update duemate.users set active = false')
    const { body } = await api.post('/api/auth/login').send(amna).expect(403)
    expect(body.message).toContain('deactivated')
    await api.post('/api/auth/login').send({ ...amna, password: 'wrong password' }).expect(401)
  })
})

describe('protected requests', () => {
  test('need a valid token', async () => {
    const { id } = await registerStudent(api, 'Amna')
    const tokens = {
      expired: jwt.sign({}, SECRET, { subject: id, expiresIn: -1 }),
      forged: jwt.sign({}, 'another-secret-another-secret-123', { subject: id }),
      unsigned: jwt.sign({}, '', { subject: id, algorithm: 'none' }),
      notAnId: jwt.sign({}, SECRET, { subject: '11111111-1111-4111-8111-111111111111' }),
      nonsense: 'nonsense',
    }
    for (const [name, token] of Object.entries(tokens)) {
      const { body } = await api.get('/api/auth/me').set(bearer(token)).expect(401)
      expect(body, name).toEqual({ message: 'Your session has expired. Sign in again.' })
    }
    for (const path of ['/api/auth/me', '/api/tasks', '/api/admin/overview', '/api/admin/students']) {
      const { body } = await api.get(path).expect(401)
      expect(body).toEqual({ message: 'Sign in to continue.' })
    }
  })

  test('read the account from the database every time', async () => {
    const { auth } = await registerStudent(api, 'Amna')
    await api.get('/api/tasks').set(auth).expect(200)
    await db.query('update duemate.users set active = false')
    const { body } = await api.get('/api/tasks').set(auth).expect(403)
    expect(body.message).toContain('deactivated')
    await db.query('delete from duemate.users')
    await api.get('/api/tasks').set(auth).expect(401)
  })
})
