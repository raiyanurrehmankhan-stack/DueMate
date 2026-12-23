import type { Database } from '../config/database.js'
import { userModel, type User } from '../models/user.js'
import { HttpError } from '../utils/httpError.js'
import { checkPassword, hashPassword } from '../utils/passwords.js'
import type { LoginInput, RegisterInput } from '../validators/schemas.js'

export const DEACTIVATED_MESSAGE =
  'This account has been deactivated. Contact your administrator to have it activated again.'

export const authService = {
  /** Always creates a student, whatever the request asked for. */
  async register(db: Database, { name, email, password }: RegisterInput): Promise<User> {
    const passwordHash = await hashPassword(password)
    const user = await userModel.create(db, { name, email, passwordHash, role: 'student' })
    if (!user) throw new HttpError(409, 'An account with this email already exists.')
    return user
  },

  async login(db: Database, { email, password }: LoginInput): Promise<User> {
    const found = await userModel.findForLogin(db, email)
    const correct = await checkPassword(password, found?.passwordHash)
    if (!found || !correct) throw new HttpError(401, 'Email or password is incorrect.')
    // Said only after the right password, so strangers cannot learn an account's status.
    if (!found.user.active) throw new HttpError(403, DEACTIVATED_MESSAGE)
    return found.user
  },
}
