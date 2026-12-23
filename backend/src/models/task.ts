import type { Database } from '../config/database.js'
import type { CreateTaskInput, UpdateTaskInput } from '../validators/schemas.js'

export interface Task {
  id: string
  studentId: string
  title: string
  description: string
  subject: string
  priority: 'Low' | 'Medium' | 'High'
  /** YYYY-MM-DD */
  dueDate: string
  status: 'Pending' | 'Done'
  createdAt: Date
  updatedAt: Date
}

// The date is read as text, because a JavaScript Date would shift it between time zones.
const COLUMNS = `id, student_id as "studentId", title, description, subject, priority,
  to_char(due_date, 'YYYY-MM-DD') as "dueDate", status,
  created_at as "createdAt", updated_at as "updatedAt"`

/** Every query that names a task also names its student, so ownership cannot be skipped. */
export const taskModel = {
  listForStudent(db: Database, studentId: string): Promise<Task[]> {
    return db.query<Task>(
      `select ${COLUMNS} from duemate.tasks where student_id = $1 order by due_date, created_at`,
      [studentId],
    )
  },

  async find(db: Database, studentId: string, id: string): Promise<Task | null> {
    const [task] = await db.query<Task>(
      `select ${COLUMNS} from duemate.tasks where id = $1 and student_id = $2`,
      [id, studentId],
    )
    return task ?? null
  },

  async create(db: Database, studentId: string, input: CreateTaskInput): Promise<Task> {
    const [task] = await db.query<Task>(
      `insert into duemate.tasks (student_id, title, description, subject, priority, due_date, status)
       values ($1, $2, $3, $4, $5, $6, $7)
       returning ${COLUMNS}`,
      [studentId, input.title, input.description, input.subject, input.priority, input.dueDate, input.status],
    )
    if (!task) throw new Error('The new task was not returned.')
    return task
  },

  /** Fields that are left out keep their current value. */
  async update(db: Database, studentId: string, id: string, input: UpdateTaskInput): Promise<Task | null> {
    const [task] = await db.query<Task>(
      `update duemate.tasks set
         title = coalesce($3, title),
         description = coalesce($4, description),
         subject = coalesce($5, subject),
         priority = coalesce($6, priority),
         due_date = coalesce($7::date, due_date),
         status = coalesce($8, status),
         updated_at = now()
       where id = $1 and student_id = $2
       returning ${COLUMNS}`,
      [
        id,
        studentId,
        input.title ?? null,
        input.description ?? null,
        input.subject ?? null,
        input.priority ?? null,
        input.dueDate ?? null,
        input.status ?? null,
      ],
    )
    return task ?? null
  },

  /** Returns whether there was a task to remove. */
  async remove(db: Database, studentId: string, id: string): Promise<boolean> {
    const removed = await db.query(
      'delete from duemate.tasks where id = $1 and student_id = $2 returning id',
      [id, studentId],
    )
    return removed.length > 0
  },
}
