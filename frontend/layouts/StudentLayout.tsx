import { CalendarDays, LayoutDashboard, ListChecks, Plus } from 'lucide-react'
import { Button } from '../components/Button'
import { bottomItemClass, type NavItem } from '../components/Navigation'
import { TasksProvider } from '../components/TasksProvider'
import { useAuth } from '../hooks/useAuth'
import { useTasks } from '../hooks/useTasks'
import { AccountDeactivatedPage } from '../pages/AccountDeactivatedPage'
import type { Student } from '../types'
import { isPending } from '../utils/tasks'
import { Layout } from './Layout'

const NAV: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/tasks', label: 'Tasks', icon: ListChecks },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
]

function StudentShell({ student }: { student: Student }) {
  const { tasks, openAdd } = useTasks()
  const pending = tasks?.filter(isPending).length

  return (
    <Layout
      userLabel={student.name}
      home="/"
      navItems={NAV}
      headerEnd={
        <div className="flex items-center gap-4">
          {pending !== undefined && (
            <p className="whitespace-nowrap">
              <strong className="text-[1.6rem] tabular-nums">{pending}</strong> pending{' '}
              {pending === 1 ? 'task' : 'tasks'}
            </p>
          )}
          <Button variant="primary" onClick={openAdd} className="max-md:hidden">
            Add task
          </Button>
        </div>
      }
      bottomAction={
        <button type="button" onClick={openAdd} className={bottomItemClass}>
          <Plus aria-hidden="true" size={22} className="rounded-md bg-brand text-white" />
          Add task
        </button>
      }
    />
  )
}

export function StudentLayout() {
  const { session } = useAuth()
  if (session?.role !== 'student') return null
  if (!session.student.active) return <AccountDeactivatedPage />
  return (
    <TasksProvider key={session.student.id} studentId={session.student.id}>
      <StudentShell student={session.student} />
    </TasksProvider>
  )
}
