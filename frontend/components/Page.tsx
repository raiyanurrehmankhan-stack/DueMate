import type { ReactNode } from 'react'

interface PageProps {
  /** A link shown above the title. */
  back?: ReactNode
  title: ReactNode
  subtitle?: ReactNode
  /** Shown at the right of the header on wide screens. */
  action?: ReactNode
  /** Wide screens show the header as a gradient banner. Small screens always do. */
  banner?: boolean
  children: ReactNode
}

/** The heading and content area shared by every signed-in page. */
export function Page({ back, title, subtitle, action, banner = false, children }: PageProps) {
  return (
    <>
      <header
        className={`relative overflow-hidden px-4 pt-3 pb-6 text-white max-lg:bg-hero lg:flex lg:items-center lg:justify-between lg:gap-6 ${
          banner ? 'on-dark lg:rounded-2xl lg:bg-banner lg:px-8 lg:py-9 lg:shadow-card' : 'lg:p-0 lg:text-ink'
        }`}
      >
        {banner && (
          <div aria-hidden="true" className="absolute inset-0 max-lg:hidden">
            <div className="absolute -top-28 right-52 h-96 w-28 rotate-[30deg] bg-white/10" />
            <div className="absolute -top-28 right-4 h-96 w-28 rotate-[30deg] bg-white/10" />
          </div>
        )}
        <div className="relative min-w-0">
          {back}
          <h1 className="text-2xl leading-tight font-bold wrap-anywhere lg:text-[1.75rem]">{title}</h1>
          {subtitle && (
            <p className={`mt-1 wrap-anywhere ${banner ? '' : 'lg:text-muted'}`}>{subtitle}</p>
          )}
        </div>
        {action && <div className="relative">{action}</div>}
      </header>
      <div className="px-4 pt-5 lg:px-0 lg:pt-6">{children}</div>
    </>
  )
}
