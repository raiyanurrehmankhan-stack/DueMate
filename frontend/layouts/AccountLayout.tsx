import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import studyImage from '../assets/study.svg'
import { Logo } from '../components/Logo'
import { useAuth } from '../hooks/useAuth'

interface AccountLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
}

/** The frame for signing in and registering. Sends people who are signed in to their home page. */
export function AccountLayout({ title, subtitle, children }: AccountLayoutProps) {
  const { session } = useAuth()
  if (session) return <Navigate to={session.role === 'admin' ? '/admin' : '/'} replace />

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-2">
      <div className="relative flex flex-col items-center justify-center overflow-hidden bg-sidebar px-6 py-8 text-center text-white">
        <div aria-hidden="true" className="absolute -top-24 -right-24 size-80 rounded-full bg-sky/40 max-lg:hidden" />
        <div aria-hidden="true" className="absolute -bottom-32 -left-24 size-96 rounded-full bg-white/10 max-lg:hidden" />
        <div className="relative">
          <Logo className="mx-auto size-14 lg:size-16" />
          <p className="mt-2 text-3xl font-bold lg:text-4xl">DueMate</p>
          <p className="mt-1">Student task tracker</p>
          <div className="max-lg:hidden">
            <img src={studyImage} alt="" width={480} height={320} className="mx-auto my-8 h-auto w-full max-w-md" />
            <p className="text-3xl leading-tight font-bold xl:text-4xl">
              Plan your tasks.
              <br />
              Achieve your goals.
            </p>
            <p className="mt-3">Assignments, study tasks and deadlines in one place.</p>
          </div>
        </div>
      </div>
      <main className="flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
          <h1 className="text-center text-2xl font-bold sm:text-3xl">{title}</h1>
          <p className="mt-1 text-center text-muted">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  )
}
