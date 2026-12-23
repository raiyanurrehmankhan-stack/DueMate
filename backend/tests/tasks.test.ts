import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest'
import type { DatabaseConnection } from '../src/config/database.js'
import { createAdmin, createApi, registerStudent, TASK, type Api } from './support/api.js'
import { clear, createTestDatabase } from './support/database.js'

let db: DatabaseConnection
let api: Api
let amna: Awaited<ReturnType<typeof registerStudent>>
let bilal: typeof amna
beforeAll(async () => {
  db = await createTestDatabase()
  api = createApi(db)
})
beforeEach(async () => {
  await clear(db)
  ;[amna, bilal] = await Promise.all([registerStudent(api, 'Amna'), registerStudent(api, 'Bilal')])
})
afterAll(() => db.close())

const add = async (who: typeof amna, task: object = {}) =>
  (await api.post('/api/tasks').set(who.auth).send({ ...TASK, ...task }).expect(201)).body

describe('own tasks', () => {
  test('a new task gets the defaults and the signed-in owner', async () => {
    const task = await add(amna, { title: '  Lab report ', studentId: bilal.id, id: 'x' })
    expect(task).toEqual({
      ...TASK,
      id: expect.stringMatching(/^[0-9a-f-]{36}$/),
      studentId: amna.id,
      description: '',
      priority: 'Medium',
      status: 'Pending',
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    })
    expect((await api.get(`/api/tasks/${task.id}`).set(amna.auth).expect(200)).body).toEqual(task)
  })

  test('are listed by due date, only for their owner', async () => {
    await add(amna, { title: 'Later', dueDate: '2027-01-01' })
    await add(amna, { title: 'Sooner', dueDate: '2026-12-01' })
    await add(bilal, { title: 'Not hers' })
    const { body } = await api.get('/api/tasks').set(amna.auth).expect(200)
    expect(body.map((task: { title: string }) => task.title)).toEqual(['Sooner', 'Later'])
  })

  test('can be edited in full or by status alone', async () => {
    const task = await add(amna, { description: 'Old' })
    const changes = {
      title: 'New',
      description: '',
      subject: 'Physics',
      priority: 'High',
      dueDate: '2028-02-29',
      status: 'Pending',
    }
    const edited = await api.put(`/api/tasks/${task.id}`).set(amna.auth).send(changes).expect(200)
    expect(edited.body).toMatchObject({ ...changes, id: task.id, createdAt: task.createdAt })
    expect(edited.body.updatedAt > task.updatedAt).toBe(true)

    const done = await api.put(`/api/tasks/${task.id}`).set(amna.auth).send({ status: 'Done' }).expect(200)
    expect(done.body).toMatchObject({ ...changes, status: 'Done' })
  })

  test('cannot be handed to another student', async () => {
    const task = await add(amna)
    const { body } = await api
      .put(`/api/tasks/${task.id}`)
      .set(amna.auth)
      .send({ title: 'Mine', studentId: bilal.id })
      .expect(200)
    expect(body.studentId).toBe(amna.id)
  })

  test('can be deleted once', async () => {
    const task = await add(amna)
    await api.delete(`/api/tasks/${task.id}`).set(amna.auth).expect(200)
    await api.get(`/api/tasks/${task.id}`).set(amna.auth).expect(404)
    await api.delete(`/api/tasks/${task.id}`).set(amna.auth).expect(404)
  })

  test('store text exactly, including SQL', async () => {
    const title = `'); drop table duemate.tasks; --`
    expect((await add(amna, { title })).title).toBe(title)
    expect((await api.get('/api/tasks').set(amna.auth).expect(200)).body).toHaveLength(1)
  })
})

test("another student's task looks like one that does not exist", async () => {
  const task = await add(amna)
  const missing = { message: 'This task does not exist.' }
  for (const id of [task.id, '11111111-1111-4111-8111-111111111111', 'not-an-id', "1'or'1"]) {
    const path = `/api/tasks/${encodeURIComponent(id)}`
    expect((await api.get(path).set(bilal.auth).expect(404)).body).toEqual(missing)
    expect((await api.put(path).set(bilal.auth).send({ status: 'Done' }).expect(404)).body).toEqual(missing)
    expect((await api.delete(path).set(bilal.auth).expect(404)).body).toEqual(missing)
  }
  expect((await api.get(`/api/tasks/${task.id}`).set(amna.auth).expect(200)).body).toEqual(task)
})

test('admins cannot use the student task routes', async () => {
  const task = await add(amna)
  const admin = await createAdmin(db, api)
  await api.get('/api/tasks').set(admin.auth).expect(403)
  await api.post('/api/tasks').set(admin.auth).send(TASK).expect(403)
  await api.put(`/api/tasks/${task.id}`).set(admin.auth).send({ status: 'Done' }).expect(403)
  await api.delete(`/api/tasks/${task.id}`).set(admin.auth).expect(403)
})

describe('validation', () => {
  test.each([
    [{ title: ' ' }, 'Enter a title.'],
    [{ title: 'x'.repeat(121) }, 'Use 120 characters or fewer for the title.'],
    [{ title: { $gt: '' } }, 'Enter a title.'],
    [{ description: 'x'.repeat(2001) }, 'Use 2000 characters or fewer for the description.'],
    [{ subject: '' }, 'Enter a subject or course.'],
    [{ priority: 'Urgent' }, 'Priority must be Low, Medium or High.'],
    [{ status: 'done' }, 'Status must be Pending or Done.'],
    [{ dueDate: '2026-02-30' }, 'Choose a valid due date.'],
    [{ dueDate: '23/12/2026' }, 'Choose a valid due date.'],
    [{ dueDate: 20261223 }, 'Choose a valid due date.'],
  ])('refuses %j when adding and editing', async (change, message) => {
    const added = await api.post('/api/tasks').set(amna.auth).send({ ...TASK, ...change }).expect(400)
    expect(added.body).toEqual({ message })
    const task = await add(amna)
    const edited = await api.put(`/api/tasks/${task.id}`).set(amna.auth).send(change).expect(400)
    expect(edited.body).toEqual({ message })
  })

  test('needs the required fields, and something to change', async () => {
    for (const field of ['title', 'subject', 'dueDate']) {
      await api.post('/api/tasks').set(amna.auth).send({ ...TASK, [field]: undefined }).expect(400)
    }
    const task = await add(amna)
    const { body } = await api.put(`/api/tasks/${task.id}`).set(amna.auth).send({}).expect(400)
    expect(body).toEqual({ message: 'Send at least one field to change.' })
  })
})
