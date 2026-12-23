import type { Task } from '../types'
import { isDueToday, isOverdue } from '../utils/tasks'

/** "Overdue" or "Due today" for pending tasks, otherwise nothing. */
export function DueBadge({ task, today }: { task: Task; today: string }) {
  if (isOverdue(task, today)) {
    return <span className="rounded bg-danger px-1.5 py-0.5 text-[13px] font-semibold text-white">Overdue</span>
  }
  if (isDueToday(task, today)) {
    return <span className="rounded bg-brand px-1.5 py-0.5 text-[13px] font-semibold text-white">Due today</span>
  }
  return null
}
