import type { Request, RequestHandler } from 'express'
import type { Database } from '../config/database.js'
import { userModel, type Role, type User } from '../models/user.js'
import { DEACTIVATED_MESSAGE } from '../services/authService.js'
import { HttpError } from '../utils/httpError.js'
import { readToken } from '../utils/tokens.js'

declare module 'express-serve-static-core' {
  interface Request {
    user?: User
  }
}

/** The signed-in user. Only for routes behind `authenticate`. */
export function currentUser(req: Request): User {
  if (!req.user) throw new Error('This route is missing the authenticate middleware.')
  return req.user
}

/** Loads the user from the database on every request, so changes to an account apply at once. */
export function authenticate(db: Database, secret: string): RequestHandler {
  return async (req, _res, next) => {
    const token = /^Bearer (\S+)$/i.exec(req.get('authorization') ?? '')?.[1]
    if (!token) throw new HttpError(401, 'Sign in to continue.')
    const userId = readToken(token, secret)
    const user = userId && (await userModel.findById(db, userId))
    if (!user) throw new HttpError(401, 'Your session has expired. Sign in again.')
    if (!user.active) throw new HttpError(403, DEACTIVATED_MESSAGE)
    req.user = user
    next()
  }
}

export function requireRole(role: Role): RequestHandler {
  return (req, _res, next) => {
    if (currentUser(req).role !== role) {
      throw new HttpError(403, 'You do not have permission to do this.')
    }
    next()
  }
}
