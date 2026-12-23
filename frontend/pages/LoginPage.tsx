import { ArrowRight, Backpack, Info, KeyRound } from 'lucide-react'
import { useState } from 'react'
import { Navigate } from 'react-router'
import studyImage from '../assets/study.svg'
import { ErrorState, LoadingState } from '../components/AsyncState'
import { Button } from '../components/Button'
import { fieldClass } from '../components/fieldStyles'
import { Logo } from '../components/Logo'
import { useAsyncData } from '../hooks/useAsyncData'
import { useAuth } from '../hooks/useAuth'
import { usePageTitle } from '../hooks/usePageTitle'
import { studentService } from '../services/studentService'
import { errorMessage } from '../utils/errors'

export function LoginPage() {
  usePageTitle('Sign in')
  const { session, signInAsStudent, signInAsAdmin } = useAuth()
  const { data: students, error, retry } = useAsyncData(studentService.list)
  const [chosenId, setChosenId] = useState('')
  const [busy, setBusy] = useState(false)
  const [signInError, setSignInError] = useState('')

  if (session) return <Navigate to={session.role === 'admin' ? '/admin' : '/'} replace />

  const studentId = chosenId || students?.[0]?.id

  async function signIn(action: () => Promise<void>) {
    setBusy(true)
    setSignInError('')
    try {
      await action()
    } catch (reason) {
      setSignInError(errorMessage(reason))
      setBusy(false)
    }
  }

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
          <h1 className="text-center text-2xl font-bold sm:text-3xl">Welcome to DueMate</h1>
          <p className="mt-1 text-center text-muted">Choose how you want to sign in</p>
          {error !== undefined ? (
            <div className="mt-6">
              <ErrorState message={error} onRetry={retry} />
            </div>
          ) : !students ? (
            <LoadingState />
          ) : (
            <>
              <label htmlFor="demo-student" className="mt-6 mb-1 block font-medium">
                Sample student
              </label>
              <select
                id="demo-student"
                value={studentId}
                onChange={(event) => setChosenId(event.target.value)}
                className={fieldClass}
              >
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name}
                    {student.active ? '' : ' (deactivated)'}
                  </option>
                ))}
              </select>
              <Button
                variant="primary"
                className="mt-3 min-h-13 w-full text-lg"
                disabled={busy || !studentId}
                onClick={() => studentId && signIn(() => signInAsStudent(studentId))}
              >
                <Backpack aria-hidden="true" size={22} />
                <span className="flex-1 text-left">Continue as Student</span>
                <ArrowRight aria-hidden="true" size={20} />
              </Button>
              <p className="my-4 flex items-center gap-3 text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
                or
              </p>
              <Button
                className="min-h-13 w-full border-field! text-lg"
                disabled={busy}
                onClick={() => signIn(signInAsAdmin)}
              >
                <KeyRound aria-hidden="true" size={22} />
                <span className="flex-1 text-left">Continue as Admin</span>
                <ArrowRight aria-hidden="true" size={20} />
              </Button>
              {signInError && (
                <p role="alert" className="mt-3 text-sm text-danger">
                  {signInError}
                </p>
              )}
              <p className="mt-6 flex gap-2.5 rounded-lg bg-brand-tint/60 p-3 text-sm">
                <Info aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-brand-dark" />
                <span>
                  This is a demo sign-in with sample accounts and no password. Real authentication
                  will be added with the backend.
                </span>
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
