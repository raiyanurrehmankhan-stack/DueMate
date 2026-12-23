import { Trash2 } from 'lucide-react'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useAsyncData } from '../hooks/useAsyncData'
import { TasksContext, type TasksContextValue } from '../hooks/useTasks'
import { useToast } from '../hooks/useToast'
import { taskService } from '../services/taskService'
import type { Task, TaskActions, TaskInput } from '../types'
import { errorMessage } from '../utils/errors'
import { recoverLostFocus } from '../utils/focus'
import { listSubjects } from '../utils/tasks'
import { ConfirmDialog } from './ConfirmDialog'
import { TaskDetails } from './TaskDetails'
import { TaskForm } from './TaskForm'

type OpenDialog = { kind: 'add' } | { kind: 'details' | 'edit' | 'delete'; taskId: string }

/** Holds one student's tasks and the task dialogs, so every page shares the same data. */
export function TasksProvider({ studentId, children }: { studentId: string; children: ReactNode }) {
  const load = useCallback(() => taskService.listForStudent(studentId), [studentId])
  const { data: tasks, error, retry, refresh, updateData } = useAsyncData(load)
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const showToast = useToast()
  const closeDialog = useCallback(() => setDialog(null), [])

  const actions = useMemo<TaskActions>(
    () => ({
      openDetails: (task) => setDialog({ kind: 'details', taskId: task.id }),
      openEdit: (task) => setDialog({ kind: 'edit', taskId: task.id }),
      requestDelete: (task) => setDialog({ kind: 'delete', taskId: task.id }),
      // Shown straight away, then saved. A failed save puts the stored state back.
      toggleStatus: async (task) => {
        const status = task.status === 'Done' ? 'Pending' : 'Done'
        updateData((all) => all.map((item) => (item.id === task.id ? { ...item, status } : item)))
        recoverLostFocus()
        try {
          await taskService.setStatus(studentId, task.id, status)
          showToast(`"${task.title}" marked ${status.toLowerCase()}.`)
        } catch (reason) {
          refresh()
          showToast(errorMessage(reason), 'error')
        }
      },
    }),
    [studentId, refresh, showToast, updateData],
  )

  const value = useMemo<TasksContextValue>(
    () => ({ tasks, error, retry, actions, openAdd: () => setDialog({ kind: 'add' }) }),
    [tasks, error, retry, actions],
  )

  async function addTask(input: TaskInput) {
    const created = await taskService.create(studentId, input)
    updateData((all) => [...all, created])
    closeDialog()
    showToast(`"${created.title}" added.`)
  }

  async function saveTask(task: Task, input: TaskInput) {
    const saved = await taskService.update(studentId, task.id, input)
    updateData((all) => all.map((item) => (item.id === saved.id ? saved : item)))
    closeDialog()
    showToast(`"${saved.title}" saved.`)
  }

  async function deleteTask(task: Task) {
    await taskService.remove(studentId, task.id)
    updateData((all) => all.filter((item) => item.id !== task.id))
    closeDialog()
    showToast(`"${task.title}" deleted.`)
  }

  const subjects = listSubjects(tasks ?? [])
  const selected =
    dialog && dialog.kind !== 'add' ? tasks?.find((task) => task.id === dialog.taskId) : undefined

  return (
    <TasksContext value={value}>
      {children}
      {dialog?.kind === 'add' && (
        <TaskForm subjects={subjects} onSave={addTask} onClose={closeDialog} />
      )}
      {dialog?.kind === 'details' && selected && (
        <TaskDetails task={selected} actions={actions} onClose={closeDialog} />
      )}
      {dialog?.kind === 'edit' && selected && (
        <TaskForm
          key={selected.id}
          task={selected}
          subjects={subjects}
          onSave={(input) => saveTask(selected, input)}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === 'delete' && selected && (
        <ConfirmDialog
          icon={Trash2}
          title="Delete this task?"
          message={`"${selected.title}" will be permanently removed from your list. This cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={() => deleteTask(selected)}
          onClose={closeDialog}
        />
      )}
    </TasksContext>
  )
}
