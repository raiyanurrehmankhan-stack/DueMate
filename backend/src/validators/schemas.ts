import { z } from 'zod'
import { isRealDate } from '../utils/dates.js'

// Unknown fields, such as a role or studentId sent by the client, are dropped by z.object.

/** Trimmed text. Postgres cannot store the null character, so refuse it here. */
const text = (message: string) =>
  z
    .string(message)
    .trim()
    .refine((value) => !value.includes('\0'), 'Text contains a character that is not allowed.')

const email = text('Enter an email address.')
  .toLowerCase()
  .max(254, 'Enter a valid email address.')
  .pipe(z.email('Enter a valid email address.'))

/** bcrypt ignores everything after 72 bytes, so longer passwords are refused, not cut short. */
const newPassword = z
  .string('Enter a password.')
  .min(8, 'Use at least 8 characters for the password.')
  .refine((value) => Buffer.byteLength(value) <= 72, 'Use a shorter password (72 characters at most).')

export const registerSchema = z.object({
  name: text('Enter your name.').min(1, 'Enter your name.').max(80, 'Use 80 characters or fewer for the name.'),
  email,
  password: newPassword,
})

export const adminSeedSchema = z.object({ email, password: newPassword })

export const loginSchema = z.object({
  email: text('Enter your email address.').toLowerCase().min(1, 'Enter your email address.').max(254, 'Enter a valid email address.'),
  password: z.string('Enter your password.').min(1, 'Enter your password.').max(1000, 'Email or password is incorrect.'),
})

const taskFields = z.object({
  title: text('Enter a title.').min(1, 'Enter a title.').max(120, 'Use 120 characters or fewer for the title.'),
  description: text('Description must be text.').max(2000, 'Use 2000 characters or fewer for the description.'),
  subject: text('Enter a subject or course.')
    .min(1, 'Enter a subject or course.')
    .max(60, 'Use 60 characters or fewer for the subject.'),
  priority: z.enum(['Low', 'Medium', 'High'], 'Priority must be Low, Medium or High.'),
  dueDate: z.string('Choose a valid due date.').refine(isRealDate, 'Choose a valid due date.'),
  status: z.enum(['Pending', 'Done'], 'Status must be Pending or Done.'),
})

export const createTaskSchema = taskFields.extend({
  description: taskFields.shape.description.default(''),
  priority: taskFields.shape.priority.default('Medium'),
  status: taskFields.shape.status.default('Pending'),
})

/** Any of the fields, so marking a task done can send its status alone. */
export const updateTaskSchema = taskFields
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Send at least one field to change.')

export const studentStatusSchema = z.object({ active: z.boolean('Active must be true or false.') })

export const studentSearchSchema = z.object({
  search: text('Search must be text.').max(100, 'Use 100 characters or fewer to search.').default(''),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type CreateTaskInput = z.infer<typeof createTaskSchema>
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>
