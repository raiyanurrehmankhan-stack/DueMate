import { ClipboardCheck, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  icon?: LucideIcon
  children?: ReactNode
  action?: ReactNode
}

export function EmptyState({ title, icon: Icon = ClipboardCheck, children, action }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-line bg-white px-4 py-8 text-center">
      <span className="mx-auto mb-3 grid size-14 place-items-center rounded-full bg-brand-tint text-brand-dark">
        <Icon aria-hidden="true" size={26} />
      </span>
      <p className="text-lg font-bold">{title}</p>
      {children && <p className="mt-1 text-muted">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
