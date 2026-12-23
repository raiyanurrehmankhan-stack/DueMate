import {
  addTaskButton,
  card,
  expect,
  expectProblem,
  expectSummary,
  navigate,
  signInAsStudent,
  test,
  titles,
} from './helpers'
import { PASSWORD, USERS } from './sampleData'

const API_TASKS = '**/api/tasks**'

test.beforeEach(async ({ page }) => {
  await signInAsStudent(page)
  await expect(page.getByRole('heading', { name: 'Welcome back, Ayesha!' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Today' })).toBeVisible()
})

test('1, 15: dashboard shows counts, Today and Upcoming', async ({ page }) => {
  await expectSummary(page, { Pending: 5, 'Due today': 1, Overdue: 1, Completed: 1 })
  await expect(page.getByRole('region', { name: 'Today' }).getByRole('heading', { level: 3 })).toHaveText([
    'Finish web lab report',
  ])
  // Day 7 is included, day 12 is not.
  await expect(page.getByRole('region', { name: 'Upcoming' }).getByRole('heading', { level: 3 })).toHaveText([
    'Revise database notes',
    'Return library book',
  ])
})

test('2, 8, 9, 10: a task can be added from every page, with validation', async ({ page }) => {
  for (const label of ['Tasks', 'Calendar', 'Dashboard']) {
    await navigate(page, label)
    await addTaskButton(page).click()
    await expect(page.getByRole('dialog', { name: 'Add new task' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(addTaskButton(page)).toBeFocused()
  }

  await addTaskButton(page).click()
  const form = page.getByRole('dialog', { name: 'Add new task' })
  await expect(form.getByRole('radio', { name: 'Medium' })).toBeChecked()
  await expect(form.getByLabel('Status')).toHaveValue('Pending')
  await form.getByLabel('Title').fill('   ')
  await form.getByRole('button', { name: 'Add task' }).click()
  await expect(form.getByText('Enter a title.')).toBeVisible()
  await expect(form.getByText('Enter a subject or course.')).toBeVisible()
  await expect(form.getByText('Choose a valid due date.')).toBeVisible()
  await expect(form.getByLabel('Title')).toBeFocused()

  await form.getByLabel('Title').fill('Book study room')
  await form.getByLabel('Subject or course').fill('Databases')
  await form.getByLabel('Due date').fill('2026-12-23')
  await form.getByText('High', { exact: true }).click()
  await form.getByRole('button', { name: 'Add task' }).click()

  await expect(form).toHaveCount(0)
  await expect(page.getByText('"Book study room" added.')).toBeVisible()
  await expectSummary(page, { Pending: 6, 'Due today': 2 })
  await expect(card(page, 'Book study room')).toContainText('High priority')
  await expect(card(page, 'Book study room')).toContainText('Due today')
  await expect(card(page, 'Book study room')).toContainText('Pending')
  await expect(card(page, 'Book study room')).toContainText('Databases')

  await page.reload()
  await expect(card(page, 'Book study room')).toBeVisible()
  await navigate(page, 'Calendar')
  await expect(card(page, 'Book study room')).toBeVisible()
})

test('3, 9: tasks are listed as cards with due indicators', async ({ page }) => {
  await navigate(page, 'Tasks')
  await expect(titles(page)).toHaveText([
    'Email project group about roles',
    'Finish web lab report',
    'Revise database notes',
    'Return library book',
    'Draft ER diagram',
    'Submit assignment',
  ])
  await expect(card(page, 'Email project group about roles').getByText('Overdue')).toBeVisible()
  await expect(card(page, 'Finish web lab report').getByText('Due today')).toBeVisible()
  // Finished tasks are never overdue, even with a past date.
  await expect(card(page, 'Submit assignment').getByText('Overdue')).toHaveCount(0)
})

test('4: a task opens in a details dialog', async ({ page }) => {
  await navigate(page, 'Tasks')
  await page.getByRole('button', { name: 'Revise database notes', exact: true }).click()
  const details = page.getByRole('dialog', { name: 'Revise database notes' })
  for (const text of ['Chapters 4 to 6', 'Databases', 'Medium', '26 December 2026', 'Pending']) {
    await expect(details).toContainText(text)
  }
  await details.getByRole('button', { name: 'Mark done' }).click()
  await expect(details.getByRole('status')).toHaveText('Done')
  await details.getByRole('button', { name: 'Edit' }).click()
  await expect(page.getByRole('dialog', { name: 'Edit task' })).toBeVisible()
  await expect(details).toHaveCount(0)
})

test('5: a task can be edited, or the edit cancelled', async ({ page }) => {
  await navigate(page, 'Tasks')
  const form = page.getByRole('dialog', { name: 'Edit task' })

  await page.getByRole('button', { name: 'Edit: Finish web lab report' }).click()
  await expect(form.getByLabel('Title')).toHaveValue('Finish web lab report')
  await expect(form.getByLabel('Description')).toHaveValue('Add screenshots and API table')
  await expect(form.getByLabel('Subject or course')).toHaveValue('Web Engineering')
  await expect(form.getByRole('radio', { name: 'High' })).toBeChecked()
  await expect(form.getByLabel('Due date')).toHaveValue('2026-12-23')
  await form.getByLabel('Title').fill('Discarded')
  await form.getByRole('button', { name: 'Cancel' }).click()
  await expect(card(page, 'Finish web lab report')).toBeVisible()

  await page.getByRole('button', { name: 'Edit: Finish web lab report' }).click()
  await form.getByLabel('Title').fill('Finish lab report')
  await form.getByLabel('Description').fill('')
  await form.getByRole('radio', { name: 'High' }).press('ArrowUp')
  await expect(form.getByRole('radio', { name: 'Low' })).toBeChecked()
  await form.getByLabel('Due date').fill('2027-01-05')
  await form.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('"Finish lab report" saved.')).toBeVisible()
  await expect(card(page, 'Finish lab report')).toContainText('Low priority')
  await expect(card(page, 'Finish lab report')).toContainText('Due 5 Jan 2027')
  await page.reload()
  await expect(card(page, 'Finish lab report')).toBeVisible()
})

test('6: deleting asks first', async ({ page }) => {
  await navigate(page, 'Tasks')
  const confirm = page.getByRole('alertdialog', { name: 'Delete this task?' })

  await page.getByRole('button', { name: 'Delete: Return library book' }).click()
  await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await expect(confirm).toContainText('Return library book')
  await confirm.getByRole('button', { name: 'Cancel' }).click()
  await expect(card(page, 'Return library book')).toBeVisible()

  await page.getByRole('button', { name: 'Delete: Return library book' }).click()
  await confirm.getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('"Return library book" deleted.')).toBeVisible()
  await expect(card(page, 'Return library book')).toHaveCount(0)
  await expect(page.getByRole('main')).toBeFocused()
  await page.reload()
  await expect(titles(page)).toHaveCount(5)
})

test('7: one click marks a task done or pending', async ({ page }) => {
  await page.getByRole('button', { name: 'Mark done: Finish web lab report' }).click()
  await expectSummary(page, { Pending: 4, 'Due today': 0, Completed: 2 })
  await expect(page.getByText('Nothing due today')).toBeVisible()
  await expect(page.getByText('"Finish web lab report" marked done.')).toBeVisible()

  await navigate(page, 'Tasks')
  await page.reload()
  await page.getByRole('button', { name: 'Mark pending: Finish web lab report' }).click()
  await expect(card(page, 'Finish web lab report')).toContainText('Pending')
  await navigate(page, 'Dashboard')
  await expectSummary(page, { Pending: 5 })
})

test('11, 12, 13: search and filters narrow the list and combine', async ({ page }) => {
  await navigate(page, 'Tasks')
  const search = page.getByRole('searchbox')

  await search.fill('LIBRARY')
  await expect(titles(page)).toHaveText(['Return library book'])
  await search.fill('api table') // Only in a description.
  await expect(titles(page)).toHaveText(['Finish web lab report'])
  await search.fill('zzz')
  await expect(page.getByText('No matching tasks')).toBeVisible()
  await page.getByRole('button', { name: 'Clear search and filters' }).click()
  await expect(titles(page)).toHaveCount(6)

  await page.getByLabel('Status').selectOption('Done')
  await expect(titles(page)).toHaveText(['Submit assignment'])
  await page.getByLabel('Status').selectOption('Pending')
  await expect(titles(page)).toHaveCount(5)

  await page.getByLabel('Priority').selectOption('Medium')
  await expect(titles(page)).toHaveText(['Email project group about roles', 'Revise database notes'])
  await page.getByLabel('Subject', { exact: true }).selectOption('Databases')
  await expect(titles(page)).toHaveText(['Revise database notes'])
})

test('14: tasks sort by due date, priority or newest', async ({ page }) => {
  await navigate(page, 'Tasks')
  const sort = page.getByLabel('Sort')
  await sort.selectOption('Priority')
  await expect(titles(page)).toHaveText([
    'Finish web lab report',
    'Draft ER diagram',
    'Email project group about roles',
    'Revise database notes',
    'Return library book',
    'Submit assignment',
  ])
  await sort.selectOption('Newest')
  await expect(titles(page)).toHaveText([
    'Finish web lab report',
    'Revise database notes',
    'Return library book',
    'Submit assignment',
    'Email project group about roles',
    'Draft ER diagram',
  ])
})

test('16: the calendar places tasks on their due dates', async ({ page, isMobile }) => {
  await navigate(page, 'Calendar')
  await expect(page.getByRole('heading', { name: 'December 2026', exact: true })).toBeVisible()
  // The selected day starts as today.
  await expect(card(page, 'Finish web lab report')).toBeVisible()

  await page.getByRole('button', { name: /26 December 2026, 1 task/ }).click()
  await expect(titles(page)).toHaveText(['Revise database notes'])
  // 1 December 2026 is a Tuesday, so with Sunday first it is in the third cell.
  await expect(page.getByRole('row').nth(1).getByRole('cell').nth(2)).toContainText('1')

  if (!isMobile) {
    await page.getByRole('cell').getByRole('button', { name: /^Return library book/ }).click()
    await expect(page.getByRole('dialog', { name: 'Return library book' })).toBeVisible()
    await page.keyboard.press('Escape')
  }

  await page.getByRole('button', { name: 'Next month' }).click()
  await expect(page.getByRole('heading', { name: 'January 2027', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /4 January 2027, 1 task/ })).toBeVisible()
  await page.getByRole('button', { name: 'Previous month' }).click()
  await page.getByRole('button', { name: 'Previous month' }).click()
  await expect(page.getByRole('heading', { name: 'November 2026', exact: true })).toBeVisible()
})

test('a student sees only their own tasks', async ({ page }) => {
  await page.getByRole('button', { name: 'Sign out' }).click()
  await signInAsStudent(page, 'Daniel Osei')
  await navigate(page, 'Tasks')
  await expect(titles(page)).toHaveCount(3)
  await expect(card(page, 'Finish web lab report')).toHaveCount(0)
})

test('loading, empty, error and failed-save states', async ({ page, apiUrl, problems }) => {
  await fetch(`${apiUrl}/test/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: PASSWORD, users: USERS, tasks: [] }),
  })
  // Hold the answer back until the loading state has been seen.
  let answer = () => {}
  const held = new Promise<void>((resolve) => (answer = resolve))
  await page.route(API_TASKS, async (route) => {
    await held
    await route.continue()
  })
  await page.goto('/tasks', { waitUntil: 'commit' })
  await expect(page.getByText('Loading your tasks')).toBeVisible()
  answer()
  await expect(page.getByText('No tasks yet')).toBeVisible()
  await page.unroute(API_TASKS)

  await page.route(API_TASKS, (route) => route.abort())
  await page.getByRole('button', { name: 'Add your first task' }).click()
  const form = page.getByRole('dialog', { name: 'Add new task' })
  await form.getByLabel('Title').fill('Will not save')
  await form.getByLabel('Subject or course').fill('Any')
  await form.getByLabel('Due date').fill('2026-12-24')
  await form.getByRole('button', { name: 'Add task' }).click()
  await expect(page.getByRole('alert')).toContainText('could not reach the server')
  await expect(form.getByLabel('Title')).toHaveValue('Will not save')

  await page.reload()
  await expect(page.getByRole('alert')).toContainText('could not reach the server')
  await page.unroute(API_TASKS)
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByText('No tasks yet')).toBeVisible()
  expectProblem(problems, 'ERR_FAILED')
})

test('a failed status change is undone', async ({ page, problems }) => {
  await page.route(API_TASKS, (route) => route.abort())
  await page.getByRole('button', { name: 'Mark done: Finish web lab report' }).click()
  await expect(page.getByText('could not reach the server')).toBeVisible()
  await expectSummary(page, { Pending: 5, Completed: 1 })
  expectProblem(problems, 'ERR_FAILED')
})

test('a change in one tab appears in another', async ({ page, context }) => {
  const second = await context.newPage()
  await second.clock.setFixedTime(new Date(2026, 11, 23, 10, 0))
  await second.goto('/tasks')
  await expect(titles(second)).toHaveCount(6)
  await page.getByRole('button', { name: 'Mark done: Finish web lab report' }).click()
  await expect(second.getByRole('button', { name: 'Mark pending: Finish web lab report' })).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(second).toHaveURL('/login')
})
