import { ArrowLeft, Lock } from 'lucide-react'
import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import { ErrorState, LoadingState } from '../components/AsyncState'
import { Avatar } from '../components/Avatar'
import { AccountBadge, Badge } from '../components/Badge'
import { EmptyState } from '../components/EmptyState'
import { Page } from '../components/Page'
import { TaskList } from '../components/TaskList'
import { useAsyncData } from '../hooks/useAsyncData'
import { usePageTitle } from '../hooks/usePageTitle'
import { studentService } from '../services/studentService'
import { taskService } from '../services/taskService'
import { sortTasks } from '../utils/tasks'

function StudentTasks({ studentId }: { studentId: string }) {
  usePageTitle('Student tasks')
  const load = useCallback(async () => {
    const [student, tasks] = await Promise.all([
      studentService.get(studentId),
      taskService.listForStudent(studentId),
    ])
    return { student, tasks }
  }, [studentId])
  const { data, error, retry } = useAsyncData(load)
  const student = data?.student

  return (
    <Page
      back={
        <Link
          to="/admin/students"
          className="mb-2 inline-flex min-h-10 items-center gap-1.5 rounded-lg font-medium hover:underline lg:text-brand-dark"
        >
          <ArrowLeft aria-hidden="true" size={18} />
          Back to students
        </Link>
      }
      title={
        student ? (
          <span className="flex items-center gap-3">
            <Avatar name={student.name} className="size-12 border-2 border-white/70 text-lg" />
            {student.name}
          </span>
        ) : (
          'Student tasks'
        )
      }
      subtitle={
        student && (
          <span className="mt-2 flex flex-wrap items-center gap-2">
            <span>{student.email}</span>
            <AccountBadge active={student.active} />
            <Badge tone="neutral">
              <Lock aria-hidden="true" size={13} />
              Read-only view
            </Badge>
          </span>
        )
      }
    >
      {error !== undefined ? (
        <ErrorState message={error} onRetry={retry} />
      ) : !data ? (
        <LoadingState label="Loading tasks" />
      ) : !student ? (
        <EmptyState title="Student not found">This student does not exist.</EmptyState>
      ) : (
        <>
          <h2 className="sr-only">Tasks</h2>
          {data.tasks.length > 0 ? (
            <div className="lg:panel lg:p-5">
              <TaskList tasks={sortTasks(data.tasks, 'dueDate')} />
            </div>
          ) : (
            <EmptyState title="This student has no tasks" />
          )}
        </>
      )}
    </Page>
  )
}

export function AdminStudentTasksPage() {
  const { id = '' } = useParams()
  return <StudentTasks key={id} studentId={id} />
}
