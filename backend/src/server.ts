import { createApp } from './app.js'
import { connectDatabase } from './config/database.js'
import { readServerEnv } from './config/env.js'

async function start() {
  const env = readServerEnv()
  const db = connectDatabase(env)
  // Stop here if the database cannot be reached or its tables are missing.
  await db.query('select 1 from duemate.users, duemate.tasks limit 0')

  const app = createApp({
    db,
    token: { secret: env.JWT_SECRET, expiresIn: env.JWT_EXPIRES_IN },
    clientUrl: env.CLIENT_URL,
    trustProxyHops: env.TRUST_PROXY_HOPS,
  })
  const server = app.listen(env.PORT, (error) => {
    if (error) {
      console.error('DueMate API could not start:', error.message)
      process.exit(1)
    }
    console.log(`DueMate API listening on port ${env.PORT}`)
  })

  // Let requests in progress finish when the host replaces or stops this server.
  const stop = () => server.close(() => void db.close().finally(() => process.exit(0)))
  process.once('SIGTERM', stop)
  process.once('SIGINT', stop)
}

start().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error)
  console.error('DueMate API could not start:', message)
  if (message.includes('does not exist')) console.error('Have you run "npm run db:setup"?')
  process.exit(1)
})
