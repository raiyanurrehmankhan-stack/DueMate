import { z } from 'zod'
import { HttpError } from '../utils/httpError.js'

/** Returns the checked value, or throws a 400 with the first problem's message. */
export function validate<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  const result = schema.safeParse(value ?? {})
  if (result.success) return result.data
  const [issue] = result.error.issues
  // A problem with no path is about the whole body, such as a list where an object belongs.
  const message = issue?.path.length || issue?.code === 'custom' ? issue.message : 'Send a JSON object.'
  throw new HttpError(400, message)
}

/** Anything that is not a valid id cannot match a record, so it is a 404 like any other. */
export function validateId(value: unknown, notFoundMessage: string): string {
  const result = z.guid().safeParse(value)
  if (!result.success) throw new HttpError(404, notFoundMessage)
  return result.data
}
