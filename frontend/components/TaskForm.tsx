import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { Priority, Status, Task, TaskInput } from '../types'
import { errorMessage } from '../utils/errors'
import { PRIORITIES, TITLE_MAX, validateTask, type TaskErrors } from '../utils/tasks'
import { Button } from './Button'
import { fieldClass } from './fieldStyles'
import { Modal } from './Modal'

const BLANK: TaskInput = {
  title: '',
  description: '',
  subject: '',
  priority: 'Medium',
  dueDate: '',
  status: 'Pending',
}

interface FieldProps {
  id: string
  label: string
  optional?: boolean
  error?: string
  children: ReactNode
}

function Field({ id, label, optional, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-0.5 block font-semibold">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

interface TaskFormProps {
  /** The task to edit. Leave out to add a new one. */
  task?: Task
  /** Offered as suggestions while typing. */
  subjects: string[]
  /** Saves the task. If it fails, the form stays open and shows why. */
  onSave: (input: TaskInput) => Promise<void>
  onClose: () => void
}

export function TaskForm({ task, subjects, onSave, onClose }: TaskFormProps) {
  const id = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<TaskInput>(task ?? BLANK)
  const [errors, setErrors] = useState<TaskErrors>({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  function change<K extends keyof TaskInput>(name: K, value: TaskInput[K]) {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  /** Props shared by every control. */
  const control = (name: keyof TaskInput) => ({
    id: `${id}-${name}`,
    name,
    value: values[name],
    className: fieldClass,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${id}-${name}-error` : undefined,
  })

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const found = validateTask(values)
    setErrors(found)
    const order: (keyof TaskInput)[] = ['title', 'subject', 'dueDate']
    const firstInvalid = order.find((name) => found[name])
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    setSaving(true)
    setSaveError('')
    try {
      await onSave(values)
    } catch (reason) {
      setSaveError(errorMessage(reason))
      setSaving(false)
    }
  }

  return (
    <Modal title={task ? 'Edit task' : 'Add task'} onClose={onClose}>
      <form ref={formRef} noValidate onSubmit={submit} className="mt-3 grid gap-2.5">
        <Field id={`${id}-title`} label="Title" error={errors.title}>
          <input
            {...control('title')}
            autoFocus
            required
            maxLength={TITLE_MAX}
            autoComplete="off"
            onChange={(event) => change('title', event.target.value)}
          />
        </Field>
        <Field id={`${id}-description`} label="Description" optional>
          <textarea
            {...control('description')}
            rows={3}
            onChange={(event) => change('description', event.target.value)}
          />
        </Field>
        <Field id={`${id}-subject`} label="Subject or course" error={errors.subject}>
          <input
            {...control('subject')}
            required
            maxLength={60}
            autoComplete="off"
            list={`${id}-subjects`}
            onChange={(event) => change('subject', event.target.value)}
          />
          <datalist id={`${id}-subjects`}>
            {subjects.map((subject) => (
              <option key={subject} value={subject} />
            ))}
          </datalist>
        </Field>
        <Field id={`${id}-dueDate`} label="Due date" error={errors.dueDate}>
          <input
            {...control('dueDate')}
            type="date"
            required
            max="9999-12-31"
            onChange={(event) => change('dueDate', event.target.value)}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id={`${id}-priority`} label="Priority">
            <select
              {...control('priority')}
              onChange={(event) => change('priority', event.target.value as Priority)}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority}>{priority}</option>
              ))}
            </select>
          </Field>
          <Field id={`${id}-status`} label="Status">
            <select
              {...control('status')}
              onChange={(event) => change('status', event.target.value as Status)}
            >
              <option>Pending</option>
              <option>Done</option>
            </select>
          </Field>
        </div>
        {saveError && (
          <p role="alert" className="text-sm text-danger">
            {saveError}
          </p>
        )}
        <div className="mt-1 flex gap-1.5">
          <Button type="submit" variant="primary" disabled={saving}>
            {task ? 'Save changes' : 'Add task'}
          </Button>
          <Button onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </Modal>
  )
}
