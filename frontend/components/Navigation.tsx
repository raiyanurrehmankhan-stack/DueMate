import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Only mark as current on an exact match. */
  end?: boolean
}

export function TopNavigation({ items }: { items: NavItem[] }) {
  return (
    <nav aria-label="Main" className="hidden gap-1 md:flex">
      {items.map(({ to, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className="flex min-h-9 items-center rounded-md px-3 text-ink hover:bg-line/60 aria-[current=page]:font-semibold aria-[current=page]:text-brand aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-6"
        >
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

export const bottomItemClass =
  'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs text-muted focus-visible:-outline-offset-2 aria-[current=page]:font-semibold aria-[current=page]:text-brand'

export function BottomNavigation({ items, action }: { items: NavItem[]; action?: ReactNode }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={bottomItemClass}>
          <Icon aria-hidden="true" size={22} />
          {label}
        </NavLink>
      ))}
      {action}
    </nav>
  )
}
