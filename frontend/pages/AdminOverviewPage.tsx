import { ErrorState, LoadingState } from '../components/AsyncState'
import { SummaryCard } from '../components/SummaryCard'
import { useAsyncData } from '../hooks/useAsyncData'
import { usePageTitle } from '../hooks/usePageTitle'
import { useToday } from '../hooks/useToday'
import { studentService } from '../services/studentService'
import { taskService } from '../services/taskService'
import { summarise } from '../utils/tasks'

const loadOverview = async () => {
  const [students, tasks] = await Promise.all([studentService.list(), taskService.listAll()])
  return { students, tasks }
}

export function AdminOverviewPage() {
  usePageTitle('Overview')
  const { data, error, retry } = useAsyncData(loadOverview)
  const today = useToday()

  if (error !== undefined) return <ErrorState message={error} onRetry={retry} />
  if (!data) return <LoadingState label="Loading overview" />

  return (
    <>
      <h1 className="text-2xl font-bold">Overview</h1>
      <dl className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard label="Total students" value={data.students.length} />
        <SummaryCard
          label="Active students"
          value={data.students.filter((student) => student.active).length}
        />
        <SummaryCard label="Total tasks" value={data.tasks.length} />
        <SummaryCard label="Overdue tasks" value={summarise(data.tasks, today).overdue} warn />
      </dl>
    </>
  )
}
