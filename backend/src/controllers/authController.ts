import type { RequestHandler } from 'express'
import type { Database } from '../config/database.js'
import { currentUser } from '../middleware/auth.js'
import { authService } from '../services/authService.js'
import { createToken } from '../utils/tokens.js'
import { loginSchema, registerSchema } from '../validators/schemas.js'
import { validate } from '../validators/validate.js'

export interface TokenSettings {
  secret: string
  expiresIn: string
}

export function authController(db: Database, { secret, expiresIn }: TokenSettings) {
  const register: RequestHandler = async (req, res) => {
    const user = await authService.register(db, validate(registerSchema, req.body))
    res.status(201).json({ token: createToken(user.id, secret, expiresIn), user })
  }

  const login: RequestHandler = async (req, res) => {
    const user = await authService.login(db, validate(loginSchema, req.body))
    res.json({ token: createToken(user.id, secret, expiresIn), user })
  }

  const me: RequestHandler = (req, res) => {
    res.json(currentUser(req))
  }

  return { register, login, me }
}
