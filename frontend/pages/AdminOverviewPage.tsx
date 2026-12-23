import { CircleAlert, ClipboardCheck, UserCheck, Users } from 'lucide-react'
import { ErrorState, LoadingState } from '../components/AsyncState'
import { Page } from '../components/Page'
import { SummaryCard } from '../components/SummaryCard'
import { useAsyncData } from '../hooks/useAsyncData'
import { usePageTitle } from '../hooks/usePageTitle'
import { studentService } from '../services/studentService'

function OverviewContent() {
  const { data, error, retry } = useAsyncData(studentService.overview)

  if (error !== undefined) return <ErrorState message={error} onRetry={retry} />
  if (!data) return <LoadingState label="Loading overview" />

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
      <SummaryCard label="Total students" value={data.totalStudents} hint="All accounts" icon={Users} tone="blue" />
      <SummaryCard label="Active students" value={data.activeStudents} hint="Can sign in" icon={UserCheck} tone="mint" />
      <SummaryCard label="Total tasks" value={data.totalTasks} hint="Across all students" icon={ClipboardCheck} tone="amber" />
      <SummaryCard
        label="Overdue tasks"
        value={data.overdueTasks}
        hint={data.overdueTasks > 0 ? 'Past the due date' : 'All caught up'}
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
