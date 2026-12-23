import type { ReactNode } from 'react'
import { useToday } from '../hooks/useToday'
import type { Task, TaskActions } from '../types'
import { formatLongDate } from '../utils/dates'
import { Button } from './Button'
import { DueBadge } from './DueBadge'
import { Modal } from './Modal'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-2 py-2">
      <dt className="font-semibold">{label}</dt>
      <dd className="min-w-0 wrap-anywhere whitespace-pre-line">{children}</dd>
    </div>
  )
}

interface TaskDetailsProps {
  task: Task
  actions: TaskActions
  onClose: () => void
}

export function TaskDetails({ task, actions, onClose }: TaskDetailsProps) {
  const today = useToday()
  const created = new Date(task.createdAt).toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return (
    <Modal title={task.title} onClose={onClose}>
      <dl className="mt-3 divide-y divide-line border-y border-line">
        <Row label="Description">
          {task.description || <span className="text-muted">No description</span>}
        </Row>
        <Row label="Subject">{task.subject}</Row>
        <Row label="Priority">{task.priority}</Row>
        <Row label="Due date">
          {formatLongDate(task.dueDate)} <DueBadge task={task} today={today} />
        </Row>
        <Row label="Status">
          <span role="status">{task.status}</span>
        </Row>
        <Row label="Created">{created}</Row>
      </dl>
      <div className="mt-4 flex flex-wrap gap-1.5">
        <Button onClick={() => actions.toggleStatus(task)}>
          {task.status === 'Done' ? 'Mark pending' : 'Mark done'}
        </Button>
        <Button onClick={() => actions.openEdit(task)}>Edit</Button>
        <Button variant="danger" onClick={() => actions.requestDelete(task)}>
          Delete
        </Button>
      </div>
    </Modal>
  )
}
