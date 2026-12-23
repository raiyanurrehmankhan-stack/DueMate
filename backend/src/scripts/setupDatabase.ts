import { readFile } from 'node:fs/promises'
import { connectDatabase } from '../config/database.js'
import { readDatabaseEnv } from '../config/env.js'

/** Creates DueMate's tables. Existing tables and data are left alone. */
async function main() {
  const sql = await readFile(new URL('../../db/schema.sql', import.meta.url), 'utf8')
  const db = connectDatabase(readDatabaseEnv())
  try {
    await db.runScript(sql)
    console.log('The database is ready.')
  } finally {
    await db.close()
  }
}

main().catch((error: unknown) => {
  console.error('Database setup failed:', error instanceof Error ? error.message : error)
  process.exitCode = 1
})
