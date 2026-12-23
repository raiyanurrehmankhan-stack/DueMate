import { useState } from 'react'
import { Link } from 'react-router'
import { ErrorState, LoadingState } from '../components/AsyncState'
import { Button } from '../components/Button'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { fieldClass } from '../components/fieldStyles'
import { Page } from '../components/Page'
import { useAsyncData } from '../hooks/useAsyncData'
import { usePageTitle } from '../hooks/usePageTitle'
import { useToast } from '../hooks/useToast'
import { studentService } from '../services/studentService'
import type { Student } from '../types'

function StudentsContent() {
  const { data: students, error, retry, updateData } = useAsyncData(studentService.list)
  const [search, setSearch] = useState('')
  const [changing, setChanging] = useState<Student | null>(null)
  const showToast = useToast()

  if (error !== undefined) return <ErrorState message={error} onRetry={retry} />
  if (!students) return <LoadingState label="Loading students" />

  const term = search.trim().toLowerCase()
  const results = students.filter(
    ({ name, email }) => name.toLowerCase().includes(term) || email.toLowerCase().includes(term),
  )

  async function changeActive(student: Student) {
    const saved = await studentService.setActive(student.id, !student.active)
    updateData((all) => all.map((item) => (item.id === saved.id ? saved : item)))
    setChanging(null)
    showToast(`${saved.name}'s account ${saved.active ? 'activated' : 'deactivated'}.`)
  }

  return (
    <>
      <input
        type="search"
        aria-label="Search by name or email"
        placeholder="Search by name or email"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className={`${fieldClass} placeholder:text-muted`}
      />
      <p role="status" className="my-2 text-[13px] text-muted">
        Showing {results.length} of {students.length} students
      </p>
      {results.length === 0 ? (
        <EmptyState
          title={students.length === 0 ? 'No students yet' : 'No matching students'}
          action={students.length > 0 && <Button onClick={() => setSearch('')}>Clear search</Button>}
        />
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {results.map((student) => (
            <li key={student.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
              <div className="min-w-0 flex-1 basis-56">
                <h2 className="text-lg leading-snug font-bold wrap-anywhere">{student.name}</h2>
                <p className="wrap-anywhere text-muted">{student.email}</p>
              </div>
              <p className={`w-24 ${student.active ? '' : 'font-semibold text-danger'}`}>
                {student.active ? 'Active' : 'Deactivated'}
              </p>
              <div className="flex gap-1.5 md:w-60 md:justify-end">
                <Link
                  to={`/admin/students/${student.id}`}
                  aria-label={`View tasks for ${student.name}`}
                  className="inline-flex min-h-10 items-center rounded-md border border-brand px-3 text-brand hover:bg-page md:min-h-9"
                >
                  View tasks
                </Link>
                <Button
                  variant={student.active ? 'danger' : 'outline'}
                  aria-label={`${student.active ? 'Deactivate' : 'Activate'} ${student.name}`}
                  onClick={() => setChanging(student)}
                >
                  {student.active ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {changing && (
        <ConfirmDialog
          message={
            changing.active
              ? `Deactivate ${changing.name}'s account? They will not be able to use DueMate until it is activated again.`
              : `Activate ${changing.name}'s account?`
          }
          onConfirm={() => changeActive(changing)}
          onClose={() => setChanging(null)}
        />
      )}
    </>
  )
}

export function AdminStudentsPage() {
  usePageTitle('Students')
  return (
    <Page title="Students" subtitle="Find students, view their tasks and manage account access">
      <StudentsContent />
    </Page>
  )
}
