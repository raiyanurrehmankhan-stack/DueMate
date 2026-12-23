import { SearchX } from 'lucide-react'
import { useState } from 'react'
import { AddTaskButton } from '../components/AddTaskButton'
import { ErrorState, LoadingState } from '../components/AsyncState'
import { Button } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { FilterBar } from '../components/FilterBar'
import { Page } from '../components/Page'
import { TaskList } from '../components/TaskList'
import { usePageTitle } from '../hooks/usePageTitle'
import { useTasks } from '../hooks/useTasks'
import type { TaskQuery } from '../types'
import { listSubjects, queryTasks } from '../utils/tasks'

const NO_FILTERS = { search: '', status: 'All', priority: 'All', subject: '' } as const

function TasksContent() {
  const { tasks, error, retry, actions, openAdd } = useTasks()
  const [chosen, setChosen] = useState<TaskQuery>({ ...NO_FILTERS, sort: 'dueDate' })
  const change = (changes: Partial<TaskQuery>) => setChosen((current) => ({ ...current, ...changes }))

  if (error !== undefined) return <ErrorState message={error} onRetry={retry} />
  if (!tasks) return <LoadingState label="Loading your tasks" />

  const subjects = listSubjects(tasks)
  // The chosen subject can disappear when its last task is edited or deleted.
  const query = { ...chosen, subject: subjects.includes(chosen.subject) ? chosen.subject : '' }
  const results = queryTasks(tasks, query)

  return (
    <>
      <FilterBar query={query} onChange={change} subjects={subjects} />
      <p role="status" className="my-3 text-sm text-muted">
        Showing {results.length} of {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
      </p>
      {results.length > 0 ? (
        <TaskList tasks={results} actions={actions} />
      ) : tasks.length === 0 ? (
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
        <EmptyState
          title="No matching tasks"
          icon={SearchX}
          action={<Button onClick={() => change(NO_FILTERS)}>Clear search and filters</Button>}
        >
          Try a different search or fewer filters.
        </EmptyState>
      )}
    </>
  )
}

export function TasksPage() {
  usePageTitle('Tasks')
  return (
    <Page title="Tasks" subtitle="Search, filter and track your work" action={<AddTaskButton />}>
      <TasksContent />
    </Page>
  )
}
