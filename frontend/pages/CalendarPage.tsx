import { CalendarCheck } from 'lucide-react'
import { useState } from 'react'
import { AddTaskButton } from '../components/AddTaskButton'
import { ErrorState, LoadingState } from '../components/AsyncState'
import { Calendar } from '../components/Calendar'
import { EmptyState } from '../components/EmptyState'
import { Page } from '../components/Page'
import { TaskList } from '../components/TaskList'
import { usePageTitle } from '../hooks/usePageTitle'
import { useTasks } from '../hooks/useTasks'
import { useToday } from '../hooks/useToday'
import type { Task } from '../types'
import { formatLongDate, parseISODate, toISODate } from '../utils/dates'
import { sortTasks } from '../utils/tasks'

function CalendarContent() {
  const { tasks, error, retry, actions } = useTasks()
  const today = useToday()
  // The visible month is always the month of the selected day.
  const [selected, setSelected] = useState(today)

  if (error !== undefined) return <ErrorState message={error} onRetry={retry} />
  if (!tasks) return <LoadingState label="Loading your tasks" />

  const tasksByDate = new Map<string, Task[]>()
  for (const task of sortTasks(tasks, 'priority')) {
    tasksByDate.set(task.dueDate, [...(tasksByDate.get(task.dueDate) ?? []), task])
  }

  const shown = parseISODate(selected)
  const selectedTasks = tasksByDate.get(selected) ?? []

  function changeMonth(offset: -1 | 1) {
    const first = toISODate(new Date(shown.getFullYear(), shown.getMonth() + offset, 1))
    setSelected(first.slice(0, 7) === today.slice(0, 7) ? today : first)
  }

  return (
    <>
      <Calendar
        year={shown.getFullYear()}
        month={shown.getMonth()}
        today={today}
        selected={selected}
        tasksByDate={tasksByDate}
        onMonthChange={changeMonth}
        onSelect={setSelected}
        onOpenTask={actions.openDetails}
      />
      <section aria-labelledby="day-heading" className="mt-6">
        <h2 id="day-heading" aria-live="polite" className="mb-2 text-xl font-bold">
          {formatLongDate(selected)}
        </h2>
        {selectedTasks.length > 0 ? (
          <TaskList tasks={selectedTasks} actions={actions} />
        ) : (
          <EmptyState title="Nothing due on this day" icon={CalendarCheck} />
        )}
      </section>
    </>
  )
}

export function CalendarPage() {
  usePageTitle('Calendar')
  return (
    <Page title="Calendar" subtitle="See your deadlines by month" action={<AddTaskButton />}>
      <CalendarContent />
    </Page>
  )
}
