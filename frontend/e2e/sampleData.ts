import type { Account, Priority, Status, Task } from '../types'
import { addDays, toISODate } from '../utils/dates'

/** The accounts and tasks every browser test starts with. Due dates are relative to `now`. */

export const PASSWORD = 'correct horse battery'
const userId = (name: string) => `00000000-0000-4000-8000-00000000000${name.at(-1)}`

export const USERS: Account[] = [
  { id: userId('admin-0'), name: 'Admin', email: 'admin@example.edu', role: 'admin', active: true },
  { id: userId('student-1'), name: 'Ayesha Khan', email: 'ayesha.khan@example.edu', role: 'student', active: true },
  { id: userId('student-2'), name: 'Daniel Osei', email: 'daniel.osei@example.edu', role: 'student', active: true },
  { id: userId('student-3'), name: 'Mei Lin', email: 'mei.lin@example.edu', role: 'student', active: true },
  { id: userId('student-4'), name: 'Tomás Rivera', email: 'tomas.rivera@example.edu', role: 'student', active: false },
]

type SampleRow = [
  studentId: string,
  title: string,
  description: string,
  subject: string,
  priority: Priority,
  dueInDays: number,
  status: Status,
]

const ROWS: SampleRow[] = [
  ['student-1', 'Finish web lab report', 'Add screenshots and API table', 'Web Engineering', 'High', 0, 'Pending'],
  ['student-1', 'Revise database notes', 'Chapters 4 to 6', 'Databases', 'Medium', 3, 'Pending'],
  ['student-1', 'Return library book', 'Software engineering text', 'Software Engineering', 'Low', 7, 'Pending'],
  ['student-1', 'Submit assignment', 'Upload to the portal', 'Web Engineering', 'Medium', -3, 'Done'],
  ['student-1', 'Email project group about roles', '', 'Software Engineering', 'Medium', -1, 'Pending'],
  ['student-1', 'Draft ER diagram', 'Student, course and enrolment tables', 'Databases', 'High', 12, 'Pending'],
  ['student-2', 'Solve problem sheet 5', 'Questions 1 to 8', 'Linear Algebra', 'High', -2, 'Pending'],
  ['student-2', 'Read chapter on eigenvalues', '', 'Linear Algebra', 'Low', 4, 'Pending'],
  ['student-2', 'Physics lab write-up', 'Include the error analysis', 'Physics', 'Medium', 0, 'Done'],
  ['student-3', 'Outline history essay', 'Two pages, with sources', 'Modern History', 'Medium', 2, 'Pending'],
  ['student-3', 'Practise presentation', 'Keep it under ten minutes', 'Communication Skills', 'High', 1, 'Pending'],
  ['student-4', 'Register for spring modules', '', 'Advising', 'High', -5, 'Pending'],
]

export function createSampleTasks(now: Date): Omit<Task, 'updatedAt'>[] {
  const today = toISODate(now)
  return ROWS.map(([studentId, title, description, subject, priority, dueInDays, status], index) => ({
    id: crypto.randomUUID(),
    studentId: userId(studentId),
    title,
    description,
    subject,
    priority,
    dueDate: addDays(today, dueInDays),
    status,
    // Spaced an hour apart, so "newest" has a definite order.
    createdAt: new Date(now.getTime() - (index + 1) * 3_600_000).toISOString(),
  }))
}
