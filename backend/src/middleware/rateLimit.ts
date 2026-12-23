import { rateLimit } from 'express-rate-limit'

export interface RateLimits {
  /** Failed sign-ins allowed per address in 15 minutes. */
  failedLogins: number
  /** Registrations allowed per address in an hour. */
  registrations: number
}

// Generous enough for a classroom sharing one internet address.
export const DEFAULT_RATE_LIMITS: RateLimits = { failedLogins: 20, registrations: 40 }

const shared = { standardHeaders: 'draft-8', legacyHeaders: false } as const

export const loginLimiter = (limit: number) =>
  rateLimit({
    ...shared,
    windowMs: 15 * 60 * 1000,
    limit,
    skipSuccessfulRequests: true,
    message: { message: 'Too many sign-in attempts. Try again in 15 minutes.' },
  })

export const registerLimiter = (limit: number) =>
  rateLimit({
    ...shared,
    windowMs: 60 * 60 * 1000,
    limit,
    message: { message: 'Too many registrations from this network. Try again in an hour.' },
  })
