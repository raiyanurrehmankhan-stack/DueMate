import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    hookTimeout: 30_000,
    // With a shared Postgres server, test files must take turns.
    fileParallelism: !process.env.TEST_DATABASE_URL,
  },
})
