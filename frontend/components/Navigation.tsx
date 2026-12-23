import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Only mark as current on an exact match. */
  end?: boolean
}

/** Sidebar links, for wide screens. */
export function SideNavigation({ items }: { items: NavItem[] }) {
  return (
    <nav aria-label="Main" className="grid gap-1.5">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className="flex min-h-11 items-center gap-3 rounded-lg border border-l-4 border-transparent px-3 font-medium text-white hover:bg-white/10 aria-[current=page]:border-sky aria-[current=page]:bg-white/20 aria-[current=page]:font-semibold"
        >
          <Icon aria-hidden="true" size={21} className="text-[#a8dcfb]" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

/** Links fixed to the bottom of small screens. */
export function BottomNavigation({ items }: { items: NavItem[] }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 flex rounded-t-2xl border-t border-line bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgb(11_42_111/0.08)] lg:hidden"
    >
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className="group flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 rounded-t-2xl text-[13px] text-muted focus-visible:-outline-offset-4 aria-[current=page]:font-semibold aria-[current=page]:text-brand-dark"
        >
          <Icon aria-hidden="true" size={23} />
          {label}
          <span className="size-1 rounded-full bg-brand opacity-0 group-aria-[current=page]:opacity-100" />
        </NavLink>
      ))}
    </nav>
  )
}
