import type { Status, Task, TaskInput } from '../types'
import { validateTask } from '../utils/tasks'
import { request, ServiceError } from './api'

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

const path = (taskId: string) => `/tasks/${encodeURIComponent(taskId)}`

/** The signed-in student's own tasks. The server decides whose they are from the token. */
export const taskService = {
  list: () => request<Task[]>('/tasks'),

  async create(input: TaskInput): Promise<Task> {
    return request<Task>('/tasks', 'POST', clean(input))
  },

  async update(taskId: string, input: TaskInput): Promise<Task> {
    return request<Task>(path(taskId), 'PUT', clean(input))
  },

  setStatus: (taskId: string, status: Status) => request<Task>(path(taskId), 'PUT', { status }),

  async remove(taskId: string): Promise<void> {
    try {
      await request(path(taskId), 'DELETE')
    } catch (error) {
      // Already deleted, for example in another tab.
      if (!(error instanceof ServiceError && error.status === 404)) throw error
    }
  },
}
