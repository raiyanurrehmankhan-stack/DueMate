export type Priority = 'Low' | 'Medium' | 'High'
export type Status = 'Pending' | 'Done'

export interface Task {
  id: string
  studentId: string
  title: string
  description: string
  subject: string
  priority: Priority
  /** Calendar date in local time, YYYY-MM-DD. */
  dueDate: string
  status: Status
  /** ISO 8601 timestamp. */
  createdAt: string
}

/** The fields a student can edit. */
export type TaskInput = Pick<
  Task,
  'title' | 'description' | 'subject' | 'priority' | 'dueDate' | 'status'
>

export interface Student {
  id: string
  name: string
  email: string
  active: boolean
}

export type Session = { role: 'student'; student: Student } | { role: 'admin' }
export type Role = Session['role']

export type SortKey = 'dueDate' | 'priority' | 'newest'

export interface TaskQuery {
  search: string
  status: Status | 'All'
  priority: Priority | 'All'
  /** A subject name, or an empty string for every subject. */
  subject: string
  sort: SortKey
}

export interface TaskActions {
  openDetails: (task: Task) => void
  openEdit: (task: Task) => void
  requestDelete: (task: Task) => void
  toggleStatus: (task: Task) => void
}
