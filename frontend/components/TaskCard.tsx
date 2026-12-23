import type { Priority, Task, TaskActions } from '../types'
import { Button } from './Button'
import { DueBadge } from './DueBadge'

const EDGE: Record<Priority, string> = {
  High: 'border-l-high',
  Medium: 'border-l-medium',
  Low: 'border-l-low',
}

interface TaskCardProps {
  task: Task
  today: string
  /** Leave out for a read-only card. */
  actions?: TaskActions
}

export function TaskCard({ task, today, actions }: TaskCardProps) {
  const done = task.status === 'Done'
  const titleClass = `wrap-anywhere text-left text-lg leading-snug font-bold ${done ? 'text-muted line-through' : ''}`

  return (
    <article
      className={`rounded-lg border border-l-6 border-line bg-white p-4 ${EDGE[task.priority]}`}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
        <span className="wrap-anywhere font-semibold text-brand">{task.subject}</span>
        <DueBadge task={task} today={today} />
      </div>
      <h3 className="mt-0.5">
        {actions ? (
          <button
            type="button"
            onClick={() => actions.openDetails(task)}
            className={`${titleClass} rounded-sm hover:underline`}
          >
            {task.title}
          </button>
        ) : (
          <span className={titleClass}>{task.title}</span>
        )}
      </h3>
      {task.description && (
        <p className={`mt-2 wrap-anywhere whitespace-pre-line ${actions ? 'line-clamp-2' : ''}`}>
          {task.description}
        </p>
      )}
      <p className="mt-2 text-[13px]">
        {task.priority} priority, due {task.dueDate}, {task.status.toLowerCase()}
      </p>
      {actions && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Button onClick={() => actions.toggleStatus(task)} aria-label={`Mark ${done ? 'pending' : 'done'}: ${task.title}`}>
            {done ? 'Mark pending' : 'Mark done'}
          </Button>
          <Button onClick={() => actions.openEdit(task)} aria-label={`Edit: ${task.title}`}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => actions.requestDelete(task)} aria-label={`Delete: ${task.title}`}>
            Delete
          </Button>
        </div>
      )}
    </article>
  )
}
