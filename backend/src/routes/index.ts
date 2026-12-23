import { Router } from 'express'
import type { Database } from '../config/database.js'
import { adminController } from '../controllers/adminController.js'
import { authController, type TokenSettings } from '../controllers/authController.js'
import { taskController } from '../controllers/taskController.js'
import { authenticate, requireRole } from '../middleware/auth.js'
import { loginLimiter, registerLimiter, type RateLimits } from '../middleware/rateLimit.js'

interface RouteOptions {
  db: Database
  token: TokenSettings
  rateLimits: RateLimits
  today: () => string
}

export function apiRoutes({ db, token, rateLimits, today }: RouteOptions): Router {
  const signedIn = authenticate(db, token.secret)
  const router = Router()

  // A failed query becomes a 500, which tells the host that this server is not usable.
  router.get('/health', async (_req, res) => {
    await db.query('select 1')
    res.json({ status: 'ok' })
  })

  const auth = authController(db, token)
  router.post('/auth/register', registerLimiter(rateLimits.registrations), auth.register)
  router.post('/auth/login', loginLimiter(rateLimits.failedLogins), auth.login)
  router.get('/auth/me', signedIn, auth.me)

  const tasks = taskController(db)
  const taskRouter = Router().use(signedIn, requireRole('student'))
  taskRouter.route('/').get(tasks.list).post(tasks.create)
  taskRouter.route('/:id').get(tasks.get).put(tasks.update).delete(tasks.remove)
  router.use('/tasks', taskRouter)

  const admin = adminController(db, today)
  const adminRouter = Router().use(signedIn, requireRole('admin'))
  adminRouter.get('/overview', admin.overview)
  adminRouter.get('/students', admin.listStudents)
  adminRouter.patch('/students/:id/status', admin.setStatus)
  adminRouter.get('/students/:id/tasks', admin.studentTasks)
  router.use('/admin', adminRouter)

  return router
}
