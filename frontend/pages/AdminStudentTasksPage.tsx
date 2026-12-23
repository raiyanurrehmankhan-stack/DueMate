import { ArrowLeft } from 'lucide-react'
import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import { ErrorState, LoadingState } from '../components/AsyncState'
import { EmptyState } from '../components/EmptyState'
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

  if (error !== undefined) return <ErrorState message={error} onRetry={retry} />
  if (!data) return <LoadingState label="Loading tasks" />

  const { student, tasks } = data
  if (!student) {
    return <EmptyState title="Student not found">This student does not exist.</EmptyState>
  }

  return (
    <>
      <h1 className="text-2xl font-bold wrap-anywhere">{student.name}</h1>
      <p className="mb-4 text-muted wrap-anywhere">
        {student.email}, {student.active ? 'active' : 'deactivated'}. Tasks are read-only.
      </p>
      <h2 className="sr-only">Tasks</h2>
      {tasks.length > 0 ? (
        <TaskList tasks={sortTasks(tasks, 'dueDate')} />
      ) : (
        <EmptyState title="This student has no tasks" />
      )}
    </>
  )
}

export function AdminStudentTasksPage() {
  const { id = '' } = useParams()
  return (
    <>
      <Link
        to="/admin/students"
        className="mb-2 -ml-1 inline-flex min-h-9 items-center gap-1 rounded-md px-1 text-brand hover:underline"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        All students
      </Link>
      <StudentTasks key={id} studentId={id} />
    </>
  )
}
