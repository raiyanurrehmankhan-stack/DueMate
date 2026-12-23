import type { ReactNode } from 'react'
import type { Priority, Task } from '../types'
import { isOverdue } from '../utils/tasks'
import { toneFor } from '../utils/tones'

const TONES = {
  high: 'bg-high-tint text-high-text',
  medium: 'bg-medium-tint text-medium-text',
  low: 'bg-low-tint text-low-text',
  neutral: 'bg-brand-tint text-ink',
}

interface BadgeProps {
  tone: keyof typeof TONES
  children: ReactNode
}

const shape = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[13px] font-medium'

export function Badge({ tone, children }: BadgeProps) {
  return <span className={`${shape} whitespace-nowrap ${TONES[tone]}`}>{children}</span>
}

const PRIORITY = {
  High: { tone: 'high', dot: 'bg-high' },
  Medium: { tone: 'medium', dot: 'bg-medium' },
  Low: { tone: 'low', dot: 'bg-low' },
} as const

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { tone, dot } = PRIORITY[priority]
  return (
    <Badge tone={tone}>
      <span className={`size-2 rounded-full ${dot}`} />
      {priority} priority
    </Badge>
  )
}

/** Done, Overdue or Pending. */
export function StatusBadge({ task, today }: { task: Task; today: string }) {
  if (task.status === 'Done') return <Badge tone="low">Done</Badge>
  if (isOverdue(task, today)) return <Badge tone="high">Overdue</Badge>
  return <Badge tone="medium">Pending</Badge>
}

export function SubjectBadge({ subject }: { subject: string }) {
  return (
    <span className={`${shape} min-w-0 wrap-anywhere text-white ${toneFor(subject)}`}>{subject}</span>
  )
}

export function AccountBadge({ active }: { active: boolean }) {
  return (
    <Badge tone={active ? 'low' : 'high'}>
      <span className={`size-2 rounded-full ${active ? 'bg-low' : 'bg-high'}`} />
      {active ? 'Active' : 'Deactivated'}
    </Badge>
  )
}
