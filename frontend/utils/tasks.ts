import type { Priority, Task, TaskInput, TaskQuery } from '../types'
import { addDays, isValidISODate } from './dates'

export const PRIORITIES: Priority[] = ['High', 'Medium', 'Low']
export const TITLE_MAX = 120

const PRIORITY_RANK: Record<Priority, number> = { High: 0, Medium: 1, Low: 2 }

export const isPending = (task: Task) => task.status === 'Pending'
export const isOverdue = (task: Task, today: string) => isPending(task) && task.dueDate < today
export const isDueToday = (task: Task, today: string) => isPending(task) && task.dueDate === today

/** Pending and due in the seven days after today. */
export const isUpcoming = (task: Task, today: string) =>
  isPending(task) && task.dueDate > today && task.dueDate <= addDays(today, 7)

export function summarise(tasks: Task[], today: string) {
  return {
    pending: tasks.filter(isPending).length,
    completed: tasks.filter((task) => !isPending(task)).length,
    overdue: tasks.filter((task) => isOverdue(task, today)).length,
    dueToday: tasks.filter((task) => isDueToday(task, today)).length,
  }
}

const byNewest = (a: Task, b: Task) => b.createdAt.localeCompare(a.createdAt)
const byDueDate = (a: Task, b: Task) => a.dueDate.localeCompare(b.dueDate)
const byPriority = (a: Task, b: Task) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
const pendingFirst = (a: Task, b: Task) => Number(isPending(b)) - Number(isPending(a))

/** Due date and priority order keep finished tasks at the end, so open work stays on top. */
export function sortTasks(tasks: Task[], sort: TaskQuery['sort']): Task[] {
  const compare = {
    dueDate: (a: Task, b: Task) =>
      pendingFirst(a, b) || byDueDate(a, b) || byPriority(a, b) || byNewest(a, b),
    priority: (a: Task, b: Task) =>
      pendingFirst(a, b) || byPriority(a, b) || byDueDate(a, b) || byNewest(a, b),
    newest: byNewest,
  }[sort]
  return [...tasks].sort(compare)
}

const sameText = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

export function queryTasks(tasks: Task[], query: TaskQuery): Task[] {
  const search = query.search.trim().toLowerCase()
  const matches = tasks.filter(
    (task) =>
      (query.status === 'All' || task.status === query.status) &&
      (query.priority === 'All' || task.priority === query.priority) &&
      (query.subject === '' || sameText(task.subject, query.subject)) &&
      (search === '' ||
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search)),
  )
  return sortTasks(matches, query.sort)
}

/** Subjects in use, alphabetical, treating "Maths" and "maths" as one. */
export function listSubjects(tasks: Task[]): string[] {
  const seen = new Map<string, string>()
  for (const { subject } of tasks) {
    const key = subject.toLowerCase()
    if (!seen.has(key)) seen.set(key, subject)
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b))
}

export type TaskErrors = Partial<Record<keyof TaskInput, string>>

export function validateTask(input: TaskInput): TaskErrors {
  const errors: TaskErrors = {}
  const title = input.title.trim()
  if (!title) errors.title = 'Enter a title.'
  else if (title.length > TITLE_MAX) errors.title = `Use ${TITLE_MAX} characters or fewer.`
  if (!input.subject.trim()) errors.subject = 'Enter a subject or course.'
  if (!isValidISODate(input.dueDate)) errors.dueDate = 'Choose a valid due date.'
  return errors
}
