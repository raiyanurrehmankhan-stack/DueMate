import express from 'express'
import { createApp } from '../../src/app.js'
import { hashPassword } from '../../src/utils/passwords.js'
import { clear, createTestDatabase } from './database.js'

/**
 * The real API on a throwaway database, for the frontend's browser tests.
 * POST /test/reset replaces all data with the accounts and tasks it is sent.
 */
interface Seed {
  password: string
  users: { id: string; name: string; email: string; role: string; active: boolean }[]
  tasks: {
    id: string
    studentId: string
    title: string
    description: string
    subject: string
    priority: string
    dueDate: string
    status: string
    createdAt: string
  }[]
}

const { PORT, CLIENT_URL, TODAY } = process.env
if (!PORT || !CLIENT_URL || !TODAY) throw new Error('Set PORT, CLIENT_URL and TODAY.')

const db = await createTestDatabase()
const hashes = new Map<string, Promise<string>>()

const app = express()
app.post('/test/reset', express.json({ limit: '1mb' }), async (req, res) => {
  const { password, users, tasks } = req.body as Seed
  if (!hashes.has(password)) hashes.set(password, hashPassword(password))
  const hash = await hashes.get(password)
  await clear(db)
  for (const user of users) {
    await db.query(
      'insert into duemate.users (id, name, email, password_hash, role, active) values ($1, $2, $3, $4, $5, $6)',
      [user.id, user.name, user.email, hash, user.role, user.active],
    )
  }
  for (const task of tasks) {
    await db.query(
      `insert into duemate.tasks (id, student_id, title, description, subject, priority, due_date, status, created_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [task.id, task.studentId, task.title, task.description, task.subject, task.priority, task.dueDate, task.status, task.createdAt],
    )
  }
  res.json({ status: 'ok' })
})
app.use(
  createApp({
    db,
    token: { secret: crypto.randomUUID(), expiresIn: '1h' },
    clientUrl: CLIENT_URL,
    rateLimits: { failedLogins: 1000, registrations: 1000 },
    today: () => TODAY,
  }),
)
app.listen(Number(PORT), '127.0.0.1', () => console.log('ready'))
