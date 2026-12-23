import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { test as base, expect, type Page } from '@playwright/test'
import { toISODate } from '../utils/dates'
import { createSampleTasks, PASSWORD, USERS } from './sampleData'

const FRONTEND_URL = 'http://localhost:4173'
/** Where the built frontend sends its requests. */
const API_HOST = 'localhost:4000'
const NOW = new Date(2026, 11, 23, 10, 0)

const apiPort = (workerIndex: number) => 4200 + workerIndex

/**
 * Every test runs on Wednesday 23 December 2026, starts with fresh sample data and fails on
 * console errors. Each worker has its own copy of the real API with its own database, and its
 * browser is told to find the API there.
 */
export const test = base.extend<{ problems: string[] }, { apiUrl: string }>({
  apiUrl: [
    async ({}, provide, { workerIndex }) => {
      const port = apiPort(workerIndex)
      const server = spawn(process.execPath, ['--import', 'tsx', 'tests/support/browserTestServer.ts'], {
        cwd: fileURLToPath(new URL('../../backend', import.meta.url)),
        env: { ...process.env, PORT: String(port), CLIENT_URL: FRONTEND_URL, TODAY: toISODate(NOW) },
        stdio: ['ignore', 'pipe', 'inherit'],
      })
      await new Promise<void>((resolve, reject) => {
        server.stdout.once('data', () => resolve())
        server.once('exit', () => reject(new Error('The API did not start. Run "npm install" in backend/.')))
      })
      await provide(`http://127.0.0.1:${port}`)
      server.kill()
    },
    { scope: 'worker' },
  ],
  launchOptions: [
    async ({}, provide, { workerIndex }) => {
      await provide({
        args: [`--host-resolver-rules=MAP ${API_HOST} 127.0.0.1:${apiPort(workerIndex)}`],
      })
    },
    { scope: 'worker' },
  ],
  /** Console errors so far. A test that causes one on purpose must remove it. */
  problems: async ({}, provide) => {
    await provide([])
  },
  page: async ({ page, apiUrl, problems }, provide) => {
    const reset = await fetch(`${apiUrl}/test/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: PASSWORD, users: USERS, tasks: createSampleTasks(NOW) }),
    })
    expect(reset.ok).toBe(true)
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text())
    })
    await page.clock.setFixedTime(NOW)
    await provide(page)
    expect(problems).toEqual([])
  },
})

/** Removes the browser's own console line about a failed request that the test caused. */
export function expectProblem(problems: string[], text: string) {
  expect(problems.length).toBeGreaterThan(0)
  for (const problem of problems.splice(0)) expect(problem).toContain(text)
}

export { expect }

export async function fillSignIn(page: Page, email: string, password = PASSWORD) {
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

export async function signInAsStudent(page: Page, name = 'Ayesha Khan') {
  await fillSignIn(page, USERS.find((user) => user.name === name)!.email)
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible()
}

export async function signInAsAdmin(page: Page) {
  await fillSignIn(page, 'admin@example.edu')
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible()
}

/** Uses whichever navigation (top or bottom) is visible at this width. */
export async function navigate(page: Page, label: string) {
  await page.getByRole('navigation').getByRole('link', { name: label }).click()
}

export const addTaskButton = (page: Page) =>
  page.getByRole('button', { name: 'Add task', exact: true })

export const card = (page: Page, title: string) =>
  page.getByRole('article').filter({ has: page.getByRole('heading', { name: title }) })

export const titles = (page: Page) => page.getByRole('article').getByRole('heading')

export async function expectSummary(page: Page, expected: Record<string, number>) {
  for (const [label, value] of Object.entries(expected)) {
    const tile = page.locator('dl > div').filter({ has: page.getByText(label, { exact: true }) })
    await expect(tile.locator('dd').first()).toHaveText(String(value))
  }
}
