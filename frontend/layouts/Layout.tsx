import { LogOut } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { Avatar } from '../components/Avatar'
import { Logo } from '../components/Logo'
import { BottomNavigation, SideNavigation, type NavItem } from '../components/Navigation'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { errorMessage } from '../utils/errors'

interface LayoutProps {
  userName: string
  userDetail: string
  /** Shown under the DueMate name. */
  tagline: string
  home: string
  navItems: NavItem[]
  /** A button that floats above the bottom navigation on small screens. */
  floatingAction?: ReactNode
}

/** A sidebar on wide screens. A top bar and bottom navigation on small ones. */
export function Layout({ userName, userDetail, tagline, home, navItems, floatingAction }: LayoutProps) {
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

  const brand = (
    <Link to={home} className="flex min-w-0 items-center gap-3 rounded-lg">
      <Logo className="size-10 lg:size-11" />
      <span className="min-w-0">
        <span className="block text-xl leading-tight font-bold lg:text-2xl">DueMate</span>
        <span className="block text-[13px] text-white/85">{tagline}</span>
      </span>
    </Link>
  )
  const handleSignOut = () =>
    signOut().catch((reason: unknown) => showToast(errorMessage(reason), 'error'))

  return (
    <div className="lg:grid lg:grid-cols-[268px_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only rounded-lg bg-white px-3 py-2 font-semibold text-brand-dark focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30"
      >
        Skip to content
      </a>

      <aside className="on-dark sticky top-0 flex h-dvh flex-col overflow-y-auto bg-sidebar px-4 py-7 text-white max-lg:hidden">
        <div className="border-b border-white/20 px-1 pb-6">{brand}</div>
        <div className="flex-1 py-5">
          <SideNavigation items={navItems} />
        </div>
        <div className="border-t border-white/20 pt-5">
          <div className="flex items-center gap-3 rounded-xl border border-white/25 bg-navy/25 p-3">
            <Avatar name={userName} className="size-10 border border-white/60 text-sm" />
            <div className="min-w-0">
              <p className="wrap-anywhere leading-snug font-semibold">{userName}</p>
              <p className="wrap-anywhere text-[13px] leading-snug text-white/90">{userDetail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-3 flex min-h-11 w-full items-center gap-3 rounded-lg px-3 font-medium hover:bg-white/10"
          >
            <LogOut aria-hidden="true" size={21} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="on-dark flex items-center justify-between gap-3 bg-hero px-4 pt-4 pb-2 text-white lg:hidden">
          {brand}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-navy/40 px-3 text-sm font-medium hover:bg-navy/60"
            >
              <LogOut aria-hidden="true" size={16} />
              Sign out
            </button>
            <span role="img" aria-label={`Signed in as ${userName}`} className="max-[359px]:hidden">
              <Avatar name={userName} className="size-10 border-2 border-white/70 text-sm" />
            </span>
          </div>
        </div>
        <main
          id="main"
          ref={mainRef}
          tabIndex={-1}
          className="mx-auto max-w-[1240px] pb-40 lg:px-8 lg:pt-8 lg:pb-12"
        >
          <Outlet />
        </main>
      </div>

      {floatingAction}
      <BottomNavigation items={navItems} />
    </div>
  )
}
