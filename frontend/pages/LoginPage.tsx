import { useState } from 'react'
import { Navigate } from 'react-router'
import { ErrorState, LoadingState } from '../components/AsyncState'
import { Button } from '../components/Button'
import { fieldClass } from '../components/fieldStyles'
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
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-8">
      <h1 className="text-[2rem] leading-10 font-bold text-brand">DueMate</h1>
      <p className="mt-1 mb-4">Assignments, study tasks and deadlines in one place.</p>
      {error !== undefined ? (
        <ErrorState message={error} onRetry={retry} />
      ) : !students ? (
        <LoadingState />
      ) : (
        <div className="rounded-lg border border-line bg-white p-4">
          <h2 className="text-2xl font-bold">Sign in</h2>
          <p className="mt-1 text-muted">
            This is a demo sign-in with sample accounts and no password. Real authentication will
            be added with the backend.
          </p>
          <label htmlFor="demo-student" className="mt-4 mb-0.5 block font-semibold">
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
            className="mt-3 w-full"
            disabled={busy || !studentId}
            onClick={() => studentId && signIn(() => signInAsStudent(studentId))}
          >
            Continue as Student
          </Button>
          <div className="mt-4 border-t border-line pt-4">
            <Button className="w-full" disabled={busy} onClick={() => signIn(signInAsAdmin)}>
              Continue as Admin
            </Button>
          </div>
          {signInError && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {signInError}
            </p>
          )}
        </div>
      )}
    </main>
  )
}
