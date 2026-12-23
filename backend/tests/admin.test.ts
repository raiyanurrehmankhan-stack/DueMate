import { afterAll, beforeAll, expect, test } from 'vitest'
import type { DatabaseConnection } from '../src/config/database.js'
import { createAdmin, createApi, PASSWORD, registerStudent, TASK, type Api } from './support/api.js'
import { createTestDatabase } from './support/database.js'

let db: DatabaseConnection
let api: Api
let admin: Awaited<ReturnType<typeof createAdmin>>
let amna: Awaited<ReturnType<typeof registerStudent>>
let bilal: typeof amna

beforeAll(async () => {
  db = await createTestDatabase()
  api = createApi(db)
  admin = await createAdmin(db, api)
  amna = await registerStudent(api, 'Amna')
  bilal = await registerStudent(api, 'Bilal')
  // Today is 23 December: only the first of these is overdue.
  await api.post('/api/tasks').set(amna.auth).send({ ...TASK, dueDate: '2026-12-22' }).expect(201)
  await api.post('/api/tasks').set(amna.auth).send({ ...TASK, dueDate: '2026-12-23' }).expect(201)
  await api.post('/api/tasks').set(amna.auth).send({ ...TASK, dueDate: '2026-12-01', status: 'Done' }).expect(201)
})
afterAll(() => db.close())

test('students cannot use any admin route', async () => {
  for (const path of ['/overview', '/students', `/students/${bilal.id}/tasks`]) {
    const { body } = await api.get(`/api/admin${path}`).set(amna.auth).expect(403)
    expect(body).toEqual({ message: 'You do not have permission to do this.' })
  }
  await api.patch(`/api/admin/students/${bilal.id}/status`).set(amna.auth).send({ active: false }).expect(403)
})

test('overview counts students and tasks', async () => {
  const { body } = await api.get('/api/admin/overview').set(admin.auth).expect(200)
  expect(body).toEqual({ totalStudents: 2, activeStudents: 2, totalTasks: 3, overdueTasks: 1 })
})

test('students can be listed and searched by name or email', async () => {
  const search = async (query: string) =>
    (await api.get('/api/admin/students').query(query).set(admin.auth).expect(200)).body
  const all = await search('')
  expect(all.map((student: { name: string }) => student.name)).toEqual(['Amna', 'Bilal'])
  expect(JSON.stringify(all)).not.toMatch(/hash/i)
  expect(await search('search=AMN')).toHaveLength(1)
  expect(await search('search=bilal@example')).toHaveLength(1)
  // Wildcards are ordinary text, and the admin is not a student.
  expect(await search('search=%25')).toHaveLength(0)
  expect(await search('search=admin')).toHaveLength(0)
  await api.get('/api/admin/students?search=a&search=b').set(admin.auth).expect(400)
})

test("a student's tasks can be viewed", async () => {
  const { body } = await api.get(`/api/admin/students/${amna.id}/tasks`).set(admin.auth).expect(200)
  expect(body.student).toMatchObject({ id: amna.id, name: 'Amna' })
  expect(body.tasks).toHaveLength(3)
  for (const id of [admin.id, 'nobody', '11111111-1111-4111-8111-111111111111']) {
    const missing = await api.get(`/api/admin/students/${id}/tasks`).set(admin.auth).expect(404)
    expect(missing.body).toEqual({ message: 'This student does not exist.' })
  }
})

test('deactivating a student blocks them at once, and activating restores them', async () => {
  const path = `/api/admin/students/${bilal.id}/status`
  const off = await api.patch(path).set(admin.auth).send({ active: false }).expect(200)
  expect(off.body).toMatchObject({ id: bilal.id, active: false })
  await api.get('/api/tasks').set(bilal.auth).expect(403)
  await api.post('/api/auth/login').send({ email: bilal.email, password: PASSWORD }).expect(403)
  const { body } = await api.get('/api/admin/overview').set(admin.auth).expect(200)
  expect(body).toMatchObject({ totalStudents: 2, activeStudents: 1 })

  await api.patch(path).set(admin.auth).send({ active: true }).expect(200)
  await api.get('/api/tasks').set(bilal.auth).expect(200)
})

test('status changes are checked, and never apply to an admin', async () => {
  const path = (id: string) => `/api/admin/students/${id}/status`
  for (const active of ['false', 0, null, undefined]) {
    await api.patch(path(bilal.id)).set(admin.auth).send({ active }).expect(400)
  }
  await api.patch(path(admin.id)).set(admin.auth).send({ active: false }).expect(404)
  await api.get('/api/auth/me').set(admin.auth).expect(200)
})
