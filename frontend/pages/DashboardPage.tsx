import { CalendarClock, CircleAlert, CircleCheck, Clock, type LucideIcon } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Link } from 'react-router'
import { AddTaskButton } from '../components/AddTaskButton'
import { ErrorState, LoadingState } from '../components/AsyncState'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { Page } from '../components/Page'
import { SummaryCard } from '../components/SummaryCard'
import { TaskList } from '../components/TaskList'
import { useAuth } from '../hooks/useAuth'
import { usePageTitle } from '../hooks/usePageTitle'
import { useTasks } from '../hooks/useTasks'
import { useToday } from '../hooks/useToday'
import type { Task } from '../types'
import { formatLongDate } from '../utils/dates'
import { isDueToday, isUpcoming, sortTasks, summarise } from '../utils/tasks'

interface TaskPanelProps {
  title: string
  tasks: Task[]
  /** Follows the number in the badge beside the title. */
  countNote: string
  emptyTitle: string
  emptyIcon: LucideIcon
  headerEnd?: ReactNode
}

function TaskPanel({ title, tasks, countNote, emptyTitle, emptyIcon, headerEnd }: TaskPanelProps) {
  const id = useId()
  const { actions } = useTasks()
  return (
    <section
      aria-labelledby={id}
      className="min-w-0 lg:rounded-2xl lg:border lg:border-line lg:bg-white lg:p-5 lg:shadow-card"
    >
      <div className="mb-3 flex min-h-10 items-center gap-2.5">
        <h2 id={id} className="text-xl font-bold">
          {title}
        </h2>
        <Badge tone="neutral">
          {tasks.length} {countNote}
        </Badge>
        <div className="ml-auto">{headerEnd}</div>
      </div>
      {tasks.length > 0 ? (
        <TaskList tasks={tasks} actions={actions} compact />
      ) : (
        <EmptyState title={emptyTitle} icon={emptyIcon} />
      )}
    </section>
  )
}

function DashboardContent({ tasks, today }: { tasks: Task[]; today: string }) {
  const { openAdd } = useTasks()
  const counts = summarise(tasks, today)
  const sorted = sortTasks(tasks, 'dueDate')

  return (
    <>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        <SummaryCard label="Pending" value={counts.pending} hint="Still to do" icon={Clock} tone="blue" />
        <SummaryCard label="Completed" value={counts.completed} hint="Marked done" icon={CircleCheck} tone="mint" />
        <SummaryCard
          label="Overdue"
          value={counts.overdue}
          hint={counts.overdue > 0 ? 'Past the due date' : 'All caught up'}
          icon={CircleAlert}
          tone="coral"
        />
        <SummaryCard
          label="Due today"
          value={counts.dueToday}
          hint={counts.dueToday > 0 ? 'Finish today' : 'Nothing due'}
          icon={CalendarClock}
          tone="amber"
        />
      </dl>
      <div className="mt-6">
        {tasks.length === 0 ? (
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
        ) : (
          <div className="grid items-start gap-5 md:grid-cols-2">
            <TaskPanel
              title="Today"
              tasks={sorted.filter((task) => isDueToday(task, today))}
              countNote="due"
              emptyTitle="Nothing due today"
              emptyIcon={CircleCheck}
            />
            <TaskPanel
              title="Upcoming"
              tasks={sorted.filter((task) => isUpcoming(task, today))}
              countNote="in 7 days"
              emptyTitle="Nothing due in the next 7 days"
              emptyIcon={CalendarClock}
              headerEnd={
                <Link
                  to="/tasks"
                  className="inline-flex min-h-10 items-center rounded-lg font-medium whitespace-nowrap text-brand-dark hover:underline"
                >
                  View all
                </Link>
              }
            />
          </div>
        )}
      </div>
    </>
  )
}

export function DashboardPage() {
  usePageTitle('Dashboard')
  const { session } = useAuth()
  const { tasks, error, retry } = useTasks()
  const today = useToday()
  const firstName = session?.role === 'student' ? session.student.name.split(' ')[0] : ''

  return (
    <Page
      banner
      title={
        <>
          Welcome back, {firstName}! <span aria-hidden="true">👋</span>
        </>
      }
      subtitle={formatLongDate(today)}
      action={<AddTaskButton onBanner />}
    >
      {error !== undefined ? (
        <ErrorState message={error} onRetry={retry} />
      ) : !tasks ? (
        <LoadingState label="Loading your tasks" />
      ) : (
        <DashboardContent tasks={tasks} today={today} />
      )}
    </Page>
  )
}
