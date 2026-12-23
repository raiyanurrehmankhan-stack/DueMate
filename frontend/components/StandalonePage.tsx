import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Logo } from './Logo'

interface StandalonePageProps {
  icon: LucideIcon
  title: string
  children: ReactNode
  action: ReactNode
}

/** A single message on the brand gradient, for pages without navigation. */
export function StandalonePage({ icon: Icon, title, children, action }: StandalonePageProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-sidebar px-4 py-8">
      <p className="mb-6 flex items-center gap-3 text-3xl font-bold text-white">
        <Logo className="size-12" />
        DueMate
      </p>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-float sm:p-8">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-tint text-brand-dark">
          <Icon aria-hidden="true" size={30} />
        </span>
        <h1 className="mt-4 text-2xl font-bold">{title}</h1>
        <p className="mt-2 mb-6 text-muted">{children}</p>
        {action}
      </div>
    </main>
  )
}
