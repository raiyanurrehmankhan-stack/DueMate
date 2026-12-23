import { test as base, expect, type Page } from '@playwright/test'

/** Every test runs on Wednesday 23 December 2026, starts with fresh sample data and fails on console errors. */
export const test = base.extend({
  page: async ({ page }, provide) => {
    const problems: string[] = []
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text())
    })
    await page.clock.setFixedTime(new Date(2026, 11, 23, 10, 0))
    await provide(page)
    expect(problems).toEqual([])
  },
})

export { expect }

export async function signInAsStudent(page: Page, name = 'Ayesha Khan') {
  await page.goto('/login')
  await page.getByLabel('Sample student').selectOption({ label: name })
  await page.getByRole('button', { name: 'Continue as Student' }).click()
}

export async function signInAsAdmin(page: Page) {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Continue as Admin' }).click()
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
