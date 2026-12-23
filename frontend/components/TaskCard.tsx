import { Calendar, Check, Pencil, Trash2 } from 'lucide-react'
import type { Priority, Task, TaskActions } from '../types'
import { formatDueDate } from '../utils/dates'
import { isDueToday } from '../utils/tasks'
import { PriorityBadge, StatusBadge, SubjectBadge } from './Badge'

const EDGE: Record<Priority, string> = {
  High: 'border-l-high',
  Medium: 'border-l-medium',
  Low: 'border-l-low',
}

const iconButton =
  'grid size-10 place-items-center rounded-lg text-muted hover:bg-page'

interface TaskCardProps {
  task: Task
  today: string
  /** Leave out for a read-only card. */
  actions?: TaskActions
  /** Leaves out the edit and delete buttons, which stay available from the task's details. */
  compact?: boolean
}

export function TaskCard({ task, today, actions, compact = false }: TaskCardProps) {
  const done = task.status === 'Done'
  const titleClass = `wrap-anywhere text-left text-[17px] leading-snug font-semibold ${done ? 'text-muted line-through' : ''}`

  return (
    <article
      className={`flex items-center gap-1 rounded-xl border border-l-6 border-line bg-white p-3 shadow-card sm:p-4 ${EDGE[task.priority]}`}
    >
      {actions && (
        <button
          type="button"
          onClick={() => actions.toggleStatus(task)}
          aria-label={`Mark ${done ? 'pending' : 'done'}: ${task.title}`}
          title={done ? 'Mark pending' : 'Mark done'}
          className={`group grid size-10 shrink-0 place-items-center rounded-lg ${compact ? 'order-last -mr-2' : '-ml-2'}`}
        >
          <span
            className={`grid size-6 place-items-center rounded-md border-2 ${done ? 'border-low-text bg-low-text text-white' : 'border-field bg-white text-transparent group-hover:border-brand group-hover:text-brand'}`}
          >
            <Check aria-hidden="true" size={16} strokeWidth={3} />
          </span>
        </button>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <SubjectBadge subject={task.subject} />
          <PriorityBadge priority={task.priority} />
        </div>
        <h3 className="mt-1.5">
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
          <p
            className={`mt-0.5 wrap-anywhere whitespace-pre-line text-muted ${actions ? 'line-clamp-2' : ''}`}
          >
            {task.description}
          </p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted">
          <span
            className={`inline-flex items-center gap-1.5 ${isDueToday(task, today) ? 'font-semibold text-brand-dark' : ''}`}
          >
            <Calendar aria-hidden="true" size={16} />
            Due {formatDueDate(task.dueDate, today)}
          </span>
          <StatusBadge task={task} today={today} />
        </div>
      </div>
      {actions && !compact && (
        <div className="-mr-2 flex shrink-0 max-sm:flex-col">
          <button
            type="button"
            onClick={() => actions.openEdit(task)}
            aria-label={`Edit: ${task.title}`}
            title="Edit"
            className={`${iconButton} hover:text-brand-dark`}
          >
            <Pencil aria-hidden="true" size={19} />
          </button>
          <button
            type="button"
            onClick={() => actions.requestDelete(task)}
            aria-label={`Delete: ${task.title}`}
            title="Delete"
            className={`${iconButton} hover:text-danger`}
          >
            <Trash2 aria-hidden="true" size={19} />
          </button>
        </div>
      )}
    </article>
  )
}
