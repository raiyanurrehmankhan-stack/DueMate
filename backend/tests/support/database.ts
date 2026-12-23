import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { connectDatabase, type DatabaseConnection } from '../../src/config/database.js'

/**
 * An empty database with DueMate's tables, never the real one. By default it is a Postgres that
 * runs in memory. Set TEST_DATABASE_URL to use a Postgres server, whose duemate tables are erased.
 */
export async function createTestDatabase(): Promise<DatabaseConnection> {
  const db = process.env.TEST_DATABASE_URL
    ? connectTestServer(process.env.TEST_DATABASE_URL)
    : await createMemoryDatabase()
  await db.runScript(await readFile(new URL('../../db/schema.sql', import.meta.url), 'utf8'))
  await clear(db)
  return db
}

export const clear = (db: DatabaseConnection) =>
  db.runScript('truncate duemate.users, duemate.tasks')

function connectTestServer(url: string): DatabaseConnection {
  if (!new URL(url).pathname.includes('test')) {
    throw new Error('TEST_DATABASE_URL must name a database with "test" in its name.')
  }
  return connectDatabase({ DATABASE_URL: url })
}

async function createMemoryDatabase(): Promise<DatabaseConnection> {
  const lite = await PGlite.create()
  return {
    query: async <Row>(sql: string, params: unknown[] = []) =>
      (await lite.query(sql, params)).rows as Row[],
    runScript: async (sql) => {
      await lite.exec(sql)
    },
    close: () => lite.close(),
  }
}
