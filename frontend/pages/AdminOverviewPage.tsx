import { CircleAlert, ClipboardCheck, UserCheck, Users } from 'lucide-react'
import { ErrorState, LoadingState } from '../components/AsyncState'
import { Page } from '../components/Page'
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

function OverviewContent() {
  const { data, error, retry } = useAsyncData(loadOverview)
  const today = useToday()

  if (error !== undefined) return <ErrorState message={error} onRetry={retry} />
  if (!data) return <LoadingState label="Loading overview" />

  const active = data.students.filter((student) => student.active).length
  const { overdue } = summarise(data.tasks, today)

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
      <SummaryCard label="Total students" value={data.students.length} hint="All accounts" icon={Users} tone="blue" />
      <SummaryCard label="Active students" value={active} hint="Can sign in" icon={UserCheck} tone="mint" />
      <SummaryCard label="Total tasks" value={data.tasks.length} hint="Across all students" icon={ClipboardCheck} tone="amber" />
      <SummaryCard
        label="Overdue tasks"
        value={overdue}
        hint={overdue > 0 ? 'Past the due date' : 'All caught up'}
        icon={CircleAlert}
        tone="coral"
      />
    </dl>
  )
}

export function AdminOverviewPage() {
  usePageTitle('Overview')
  return (
    <Page title="Overview" subtitle="Students and tasks at a glance">
      <OverviewContent />
    </Page>
  )
}
