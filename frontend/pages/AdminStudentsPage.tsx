import { SearchX, UserCheck, Users, UserX } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ErrorState, LoadingState } from '../components/AsyncState'
import { Avatar } from '../components/Avatar'
import { AccountBadge } from '../components/Badge'
import { Button } from '../components/Button'
import { buttonClass } from '../components/buttonStyles'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Page } from '../components/Page'
import { SearchField } from '../components/SearchField'
import { useAsyncData } from '../hooks/useAsyncData'
import { usePageTitle } from '../hooks/usePageTitle'
import { useToast } from '../hooks/useToast'
import { studentService } from '../services/studentService'
import type { Student } from '../types'

/** Lines rows up as a table on wide screens. On small ones each student is a stacked card. */
const ROW_COLUMNS =
  'xl:grid xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1.5fr)_8rem_15rem] xl:items-center xl:gap-4'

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
      <div className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 sm:p-5">
          <div className="w-full sm:max-w-sm">
            <SearchField label="Search by name or email" value={search} onChange={setSearch} />
          </div>
          <p role="status" className="text-sm text-muted">
            Showing {results.length} of {students.length} students
          </p>
        </div>
        {results.length === 0 ? (
          <div className="border-t border-line p-4">
            <EmptyState
              title={students.length === 0 ? 'No students yet' : 'No matching students'}
              icon={students.length === 0 ? Users : SearchX}
              action={students.length > 0 && <Button onClick={() => setSearch('')}>Clear search</Button>}
            />
          </div>
        ) : (
          <>
            {/* Column titles repeat what each row already says, so they are visual only. */}
            <div
              aria-hidden="true"
              className={`hidden border-t border-line bg-page/70 px-5 py-3 text-sm font-semibold ${ROW_COLUMNS}`}
            >
              <span>Student</span>
              <span>Email</span>
              <span>Status</span>
              <span className="text-right">Actions</span>
            </div>
            <ul>
              {results.map((student) => (
                <li
                  key={student.id}
                  className={`flex flex-col gap-2 border-t border-line p-4 sm:px-5 ${ROW_COLUMNS}`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={student.name} />
                    <h2 className="min-w-0 font-semibold wrap-anywhere">{student.name}</h2>
                  </div>
                  <p className="min-w-0 wrap-anywhere text-muted xl:text-ink">{student.email}</p>
                  <p>
                    <AccountBadge active={student.active} />
                  </p>
                  <div className="flex gap-2 max-xl:mt-1 xl:justify-end">
                    <Link
                      to={`/admin/students/${student.id}`}
                      aria-label={`View tasks for ${student.name}`}
                      className={buttonClass('tinted')}
                    >
                      View tasks
                    </Link>
                    <Button
                      variant={student.active ? 'danger' : 'positive'}
                      aria-label={`${student.active ? 'Deactivate' : 'Activate'} ${student.name}`}
                      onClick={() => setChanging(student)}
                    >
                      {student.active ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      {changing && (
        <ConfirmDialog
          icon={changing.active ? UserX : UserCheck}
          title={changing.active ? 'Deactivate this account?' : 'Activate this account?'}
          message={
            changing.active
              ? `${changing.name} will not be able to use DueMate until the account is activated again. Their tasks are kept.`
              : `${changing.name} will be able to use DueMate again.`
          }
          confirmLabel={changing.active ? 'Deactivate' : 'Activate'}
          positive={!changing.active}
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
