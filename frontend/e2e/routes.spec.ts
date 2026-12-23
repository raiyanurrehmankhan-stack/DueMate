import { expect, expectProblem, navigate, signInAsAdmin, signInAsStudent, test } from './helpers'
import { USERS } from './sampleData'

const STUDENT_ROUTES = ['/', '/tasks', '/calendar']
const ADMIN_ROUTES = ['/admin', '/admin/students', `/admin/students/${USERS[2].id}`]

test('signed-out visitors are sent to sign in', async ({ page }) => {
  for (const route of [...STUDENT_ROUTES, ...ADMIN_ROUTES]) {
    await page.goto(route)
    await expect(page).toHaveURL('/login')
  }
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
})

test('students reach their pages and not the admin pages', async ({ page }) => {
  await signInAsStudent(page)
  await expect(page).toHaveURL('/')
  for (const [label, url] of [['Tasks', '/tasks'], ['Calendar', '/calendar'], ['Dashboard', '/']] as const) {
    await navigate(page, label)
    await expect(page).toHaveURL(url)
    await expect(page.getByRole('heading', { level: 1, name: label === 'Dashboard' ? 'Welcome back' : label })).toBeAttached()
  }
  for (const route of [...ADMIN_ROUTES, '/login', '/register']) {
    await page.goto(route)
    await expect(page).toHaveURL('/')
  }
})

test('admins reach their pages and not the student pages', async ({ page, problems }) => {
  await signInAsAdmin(page)
  await navigate(page, 'Students')
  await expect(page).toHaveURL('/admin/students')
  for (const route of STUDENT_ROUTES) {
    await page.goto(route)
    await expect(page).toHaveURL('/admin')
  }
  await page.goto('/admin/students/nobody')
  await expect(page.getByText('Student not found')).toBeVisible()
  expectProblem(problems, '404')
})

test('signing out ends the session', async ({ page }) => {
  await signInAsStudent(page)
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL('/login')
  await page.goto('/tasks')
  await expect(page).toHaveURL('/login')
})

test('unknown addresses show the not-found page', async ({ page }) => {
  await page.goto('/no/such/page')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await page.getByRole('link', { name: 'Go to DueMate' }).click()
  await expect(page).toHaveURL('/login')
})

test('no page scrolls sideways', async ({ page }) => {
  const check = async (route: string, widths: number[]) => {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached()
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 })
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(0)
    }
  }
  const widths = [320, 390, 768, 1024, 1440]
  await check('/login', widths)
  await check('/register', widths)
  await signInAsStudent(page)
  await expect(page).toHaveURL('/')
  for (const route of STUDENT_ROUTES) await check(route, widths)
  await page.getByRole('button', { name: 'Sign out' }).click()
  await signInAsAdmin(page)
  for (const route of ADMIN_ROUTES) await check(route, widths)
})
