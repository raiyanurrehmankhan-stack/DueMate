import { useToday } from '../hooks/useToday'
import type { Task, TaskActions } from '../types'
import { TaskCard } from './TaskCard'

interface TaskListProps {
  tasks: Task[]
  /** Leave out for a read-only list. */
  actions?: TaskActions
  /** See TaskCard. */
  compact?: boolean
}

export function TaskList({ tasks, actions, compact }: TaskListProps) {
  const today = useToday()
  return (
    <ul className="grid gap-3">
      {tasks.map((task) => (
        <li key={task.id} className="min-w-0">
          <TaskCard task={task} today={today} actions={actions} compact={compact} />
        </li>
      ))}
    </ul>
  )
}
