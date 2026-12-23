import type { Overview, Student, Task } from '../types'
import { request, ServiceError } from './api'

const path = (id: string) => `/admin/students/${encodeURIComponent(id)}`

/** For admins only. */
export const studentService = {
  overview: () => request<Overview>('/admin/overview'),

  list: () => request<Student[]>('/admin/students'),

  /** One student and their tasks, or null if there is no such student. */
  async getWithTasks(id: string): Promise<{ student: Student; tasks: Task[] } | null> {
    try {
      return await request<{ student: Student; tasks: Task[] }>(`${path(id)}/tasks`)
    } catch (error) {
      if (error instanceof ServiceError && error.status === 404) return null
      throw error
    }
  },

  setActive: (id: string, active: boolean) =>
    request<Student>(`${path(id)}/status`, 'PATCH', { active }),
}
