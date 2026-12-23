import { CalendarDays, ClipboardCheck, House } from 'lucide-react'
import { FloatingAddTaskButton } from '../components/AddTaskButton'
import type { NavItem } from '../components/Navigation'
import { TasksProvider } from '../components/TasksProvider'
import { useAuth } from '../hooks/useAuth'
import { AccountDeactivatedPage } from '../pages/AccountDeactivatedPage'
import { Layout } from './Layout'

const NAV: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: House, end: true },
  { to: '/tasks', label: 'Tasks', icon: ClipboardCheck },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
]

export function StudentLayout() {
  const { session } = useAuth()
  if (session?.role !== 'student') return null
  const { student } = session
  if (!student.active) return <AccountDeactivatedPage />
  return (
    <TasksProvider key={student.id} studentId={student.id}>
      <Layout
        userName={student.name}
        userDetail="Student"
        tagline="Student task tracker"
        home="/"
        navItems={NAV}
        floatingAction={<FloatingAddTaskButton />}
      />
    </TasksProvider>
  )
}
