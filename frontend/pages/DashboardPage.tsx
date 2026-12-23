import { ErrorState, LoadingState } from '../components/AsyncState'
import { Button } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { SummaryCard } from '../components/SummaryCard'
import { TaskList } from '../components/TaskList'
import { usePageTitle } from '../hooks/usePageTitle'
import { useTasks } from '../hooks/useTasks'
import { useToday } from '../hooks/useToday'
import { formatLongDate } from '../utils/dates'
import { isDueToday, isUpcoming, sortTasks, summarise } from '../utils/tasks'

export function DashboardPage() {
  usePageTitle('Dashboard')
  const { tasks, error, retry, actions, openAdd } = useTasks()
  const today = useToday()

  if (error !== undefined) return <ErrorState message={error} onRetry={retry} />
  if (!tasks) return <LoadingState label="Loading your tasks" />

  const counts = summarise(tasks, today)
  const sorted = sortTasks(tasks, 'dueDate')
  const dueToday = sorted.filter((task) => isDueToday(task, today))
  const upcoming = sorted.filter((task) => isUpcoming(task, today))

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted">{formatLongDate(today)}</p>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard label="Pending" value={counts.pending} />
        <SummaryCard label="Due today" value={counts.dueToday} />
        <SummaryCard label="Overdue" value={counts.overdue} warn />
        <SummaryCard label="Completed" value={counts.completed} />
      </dl>
      {tasks.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            title="No tasks yet"
            action={
              <Button variant="primary" onClick={openAdd}>
                Add your first task
              </Button>
            }
          >
            Add an assignment, study task or deadline to get started.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-x-5 gap-y-6 md:grid-cols-2">
          <section aria-labelledby="today-heading" className="min-w-0">
            <h2 id="today-heading" className="mb-2 text-xl font-bold">
              Today
            </h2>
            {dueToday.length > 0 ? (
              <TaskList tasks={dueToday} actions={actions} />
            ) : (
              <EmptyState title="Nothing due today" />
            )}
          </section>
          <section aria-labelledby="upcoming-heading" className="min-w-0">
            <h2 id="upcoming-heading" className="mb-2 text-xl font-bold">
              Upcoming <span className="text-base font-normal text-muted">next 7 days</span>
            </h2>
            {upcoming.length > 0 ? (
              <TaskList tasks={upcoming} actions={actions} />
            ) : (
              <EmptyState title="Nothing due in the next 7 days" />
            )}
          </section>
        </div>
      )}
    </>
  )
}
