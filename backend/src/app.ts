import cors from 'cors'
import express, { type Express } from 'express'
import helmet from 'helmet'
import type { Database } from './config/database.js'
import type { TokenSettings } from './controllers/authController.js'
import { handleErrors, notFound } from './middleware/errors.js'
import { DEFAULT_RATE_LIMITS, type RateLimits } from './middleware/rateLimit.js'
import { apiRoutes } from './routes/index.js'
import { todayInKarachi } from './utils/dates.js'

export interface AppOptions {
  db: Database
  token: TokenSettings
  clientUrl: string
  trustProxyHops?: number
  /** Changed only by tests. */
  rateLimits?: RateLimits
  /** Changed only by tests. */
  today?: () => string
}

export function createApp(options: AppOptions): Express {
  const { db, token, clientUrl, trustProxyHops = 0 } = options
  const { rateLimits = DEFAULT_RATE_LIMITS, today = todayInKarachi } = options

  const app = express()
  app.set('trust proxy', trustProxyHops)
  app.use(helmet())
  app.use(cors({ origin: clientUrl, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], maxAge: 600 }))
  app.use(express.json({ limit: '20kb' }))
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })
  app.use('/api', apiRoutes({ db, token, rateLimits, today }))
  app.use(notFound)
  app.use(handleErrors)
  return app
}
