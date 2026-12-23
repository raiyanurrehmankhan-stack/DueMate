import { CalendarDays, Check, Pencil, Trash2, Undo2 } from 'lucide-react'
import { useToday } from '../hooks/useToday'
import type { Task, TaskActions } from '../types'
import { formatLongDate } from '../utils/dates'
import { isDueToday } from '../utils/tasks'
import { Badge, PriorityBadge, StatusBadge, SubjectBadge } from './Badge'
import { Button } from './Button'
import { Modal } from './Modal'

interface TaskDetailsProps {
  task: Task
  actions: TaskActions
  onClose: () => void
}

export function TaskDetails({ task, actions, onClose }: TaskDetailsProps) {
  const today = useToday()
  const done = task.status === 'Done'
  const ToggleIcon = done ? Undo2 : Check
  const created = new Date(task.createdAt).toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return (
    <Modal
      title={task.title}
      accent={task.priority}
      onClose={onClose}
      footer={
        <>
          <Button variant="danger" onClick={() => actions.requestDelete(task)} className="mr-auto">
            <Trash2 aria-hidden="true" size={18} className="max-sm:hidden" />
            Delete
          </Button>
          <Button onClick={() => actions.openEdit(task)}>
            <Pencil aria-hidden="true" size={17} className="max-sm:hidden" />
            Edit
          </Button>
          <Button variant="primary" onClick={() => actions.toggleStatus(task)}>
            <ToggleIcon aria-hidden="true" size={18} className="max-sm:hidden" />
            {done ? 'Mark pending' : 'Mark done'}
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <SubjectBadge subject={task.subject} />
        <PriorityBadge priority={task.priority} />
        <span role="status">
          <StatusBadge task={task} today={today} />
        </span>
      </div>
      <p className="mt-5 flex flex-wrap items-center gap-2">
        <CalendarDays aria-hidden="true" size={20} className="text-muted" />
        Due {formatLongDate(task.dueDate)}
        {isDueToday(task, today) && <Badge tone="neutral">Due today</Badge>}
      </p>
      <h3 className="mt-5 font-semibold">Description</h3>
      <p className="mt-1 wrap-anywhere whitespace-pre-line text-muted">
        {task.description || 'No description'}
      </p>
      <p className="mt-5 text-[13px] text-muted">Created {created}</p>
    </Modal>
  )
}
