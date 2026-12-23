import { createContext, useContext } from 'react'
import type { Task, TaskActions } from '../types'

export interface TasksContextValue {
  /** The signed-in student's tasks. Undefined while loading or after an error. */
  tasks: Task[] | undefined
  error: string | undefined
  retry: () => void
  openAdd: () => void
  actions: TaskActions
}

export const TasksContext = createContext<TasksContextValue | null>(null)

export function useTasks(): TasksContextValue {
  const value = useContext(TasksContext)
  if (!value) throw new Error('useTasks must be used inside TasksProvider')
  return value
}
