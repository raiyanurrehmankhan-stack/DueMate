import { LogOut } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { BottomNavigation, TopNavigation, type NavItem } from '../components/Navigation'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { errorMessage } from '../utils/errors'

interface LayoutProps {
  userLabel: string
  home: string
  navItems: NavItem[]
  /** Shown at the right of the header. */
  headerEnd?: ReactNode
  /** An extra button in the mobile bottom navigation. */
  bottomAction?: ReactNode
}

export function Layout({ userLabel, home, navItems, headerEnd, bottomAction }: LayoutProps) {
  const { signOut } = useAuth()
  const showToast = useToast()
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)

  // A new page starts at the top, with keyboard focus at its content.
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="mx-auto max-w-[960px] px-4 pb-28 md:pb-12">
      <a
        href="#main"
        className="sr-only rounded-md bg-brand px-3 py-2 text-white focus:not-sr-only focus:absolute focus:top-2 focus:z-30"
      >
        Skip to content
      </a>
      <header className="border-b-3 border-brand pb-4">
        <div className="flex min-h-11 items-center justify-end gap-1 text-[13px] text-muted">
          <span className="min-w-0 truncate">{userLabel}</span>
          <button
            type="button"
            onClick={() => signOut().catch((reason) => showToast(errorMessage(reason), 'error'))}
            className="-mr-2 inline-flex min-h-9 shrink-0 items-center gap-1 rounded-md px-2 text-brand hover:underline"
          >
            <LogOut aria-hidden="true" size={14} />
            Sign out
          </button>
        </div>
        <div className="flex min-h-10 items-center justify-between gap-3">
          <Link to={home} className="rounded-sm text-[2rem] leading-10 font-bold text-brand">
            DueMate
          </Link>
          <TopNavigation items={navItems} />
          {headerEnd}
        </div>
      </header>
      <main id="main" ref={mainRef} tabIndex={-1} className="pt-5">
        <Outlet />
      </main>
      <BottomNavigation items={navItems} action={bottomAction} />
    </div>
  )
}
