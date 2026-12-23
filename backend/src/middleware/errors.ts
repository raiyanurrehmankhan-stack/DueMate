import type { ErrorRequestHandler, RequestHandler } from 'express'
import { HttpError } from '../utils/httpError.js'

export const notFound: RequestHandler = () => {
  throw new HttpError(404, 'This address does not exist.')
}

/** Express's own body errors carry a type, such as "entity.parse.failed". */
function bodyErrorMessage(error: unknown): string | null {
  const type = typeof error === 'object' && error !== null && 'type' in error ? String(error.type) : ''
  if (type === 'entity.too.large') return 'The request is too large.'
  return /^(entity|encoding|charset|request)\./.test(type) ? 'The request is not valid JSON.' : null
}

// Express recognises an error handler by its four parameters.
export const handleErrors: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error)
  if (error instanceof HttpError) {
    res.status(error.status).json({ message: error.message })
    return
  }
  const message = bodyErrorMessage(error) ?? (error instanceof URIError ? 'The address is not valid.' : null)
  if (message) {
    res.status(400).json({ message })
    return
  }
  console.error(error)
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
}
