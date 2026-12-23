import { ArrowLeft } from 'lucide-react'
import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import { ErrorState, LoadingState } from '../components/AsyncState'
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
      title={student?.name ?? 'Student tasks'}
      subtitle={
        student && `${student.email}, ${student.active ? 'active' : 'deactivated'}. Tasks are read-only.`
      }
    >
      <Link
        to="/admin/students"
        className="-mt-2 mb-2 inline-flex min-h-10 items-center gap-1.5 rounded-lg font-medium text-brand-dark hover:underline"
      >
        <ArrowLeft aria-hidden="true" size={18} />
        Back to students
      </Link>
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
            <TaskList tasks={sortTasks(data.tasks, 'dueDate')} />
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
