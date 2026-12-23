import pg from 'pg'

/** The one thing the rest of the app needs from a database. Values always go in `params`. */
export interface Database {
  query<Row>(sql: string, params?: unknown[]): Promise<Row[]>
}

export interface DatabaseConnection extends Database {
  /** Runs a script of several statements. Takes no values, so never build one from input. */
  runScript(sql: string): Promise<void>
  close(): Promise<void>
}

interface ConnectOptions {
  DATABASE_URL: string
  DATABASE_CA_CERT?: string | undefined
}

export function connectDatabase({ DATABASE_URL, DATABASE_CA_CERT }: ConnectOptions): DatabaseConnection {
  const url = new URL(DATABASE_URL)
  // An sslmode in the address would override the settings below.
  url.searchParams.delete('sslmode')
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)

  const pool = new pg.Pool({
    connectionString: url.toString(),
    ssl: local
      ? false
      : DATABASE_CA_CERT
        ? { ca: DATABASE_CA_CERT.replaceAll('\\n', '\n') }
        : { rejectUnauthorized: false },
    max: 5,
    connectionTimeoutMillis: 10_000,
  })
  if (!local && !DATABASE_CA_CERT) {
    console.warn('DATABASE_CA_CERT is not set: the database connection is encrypted but not verified.')
  }
  // Without a listener, losing an idle connection would stop the whole server.
  pool.on('error', (error) => console.error('Idle database connection lost:', error.message))

  return {
    query: async <Row>(sql: string, params: unknown[] = []) =>
      (await pool.query(sql, params)).rows as Row[],
    runScript: async (sql) => {
      await pool.query(sql)
    },
    close: () => pool.end(),
  }
}
