import { useState } from 'react'
import { AddTaskButton } from '../components/AddTaskButton'
import { ErrorState, LoadingState } from '../components/AsyncState'
import { Button } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { FilterBar, FilterPanel } from '../components/FilterBar'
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
      <div className="grid items-start gap-x-5 gap-y-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <FilterPanel query={query} onChange={change} subjects={subjects} />
        <div className="min-w-0">
          <FilterBar query={query} onChange={change} />
          <p role="status" className="my-2 text-[13px] text-muted">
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
              action={<Button onClick={() => change(NO_FILTERS)}>Clear search and filters</Button>}
            >
              Try a different search or fewer filters.
            </EmptyState>
          )}
        </div>
      </div>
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
