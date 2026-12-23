import type { Status, Task, TaskInput } from '../types'
import { validateTask } from '../utils/tasks'
import { createSampleTasks } from './sampleData'
import { readCollection, ServiceError, simulateRequest, writeValue } from './storage'

const KEY = 'tasks'
const readAll = () => readCollection(KEY, createSampleTasks)

function clean(input: TaskInput): TaskInput {
  const [firstError] = Object.values(validateTask(input))
  if (firstError) throw new ServiceError(firstError)
  return {
    title: input.title.trim(),
    description: input.description.trim(),
    subject: input.subject.trim(),
    priority: input.priority,
    dueDate: input.dueDate,
    status: input.status,
  }
}

/** Changes one task, and only if it belongs to the given student. */
function patch(studentId: string, taskId: string, changes: Partial<TaskInput>): Task {
  const tasks = readAll()
  const index = tasks.findIndex((task) => task.id === taskId && task.studentId === studentId)
  if (index === -1) throw new ServiceError('This task no longer exists.')
  tasks[index] = { ...tasks[index], ...changes }
  writeValue(KEY, tasks)
  return tasks[index]
}

export const taskService = {
  /** Admin only: every student's tasks. */
  async listAll(): Promise<Task[]> {
    await simulateRequest()
    return readAll()
  },

  async listForStudent(studentId: string): Promise<Task[]> {
    await simulateRequest()
    return readAll().filter((task) => task.studentId === studentId)
  },

  async create(studentId: string, input: TaskInput): Promise<Task> {
    await simulateRequest()
    const task: Task = {
      ...clean(input),
      id: `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
      studentId,
      createdAt: new Date().toISOString(),
    }
    writeValue(KEY, [...readAll(), task])
    return task
  },

  async update(studentId: string, taskId: string, input: TaskInput): Promise<Task> {
    await simulateRequest()
    return patch(studentId, taskId, clean(input))
  },

  async setStatus(studentId: string, taskId: string, status: Status): Promise<Task> {
    await simulateRequest()
    return patch(studentId, taskId, { status })
  },

  async remove(studentId: string, taskId: string): Promise<void> {
    await simulateRequest()
    writeValue(
      KEY,
      readAll().filter((task) => !(task.id === taskId && task.studentId === studentId)),
    )
  },
}
