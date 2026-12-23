import { card, expect, expectSummary, navigate, signInAsAdmin, signInAsStudent, test, titles } from './helpers'

test('1: overview counts students and tasks', async ({ page }) => {
  await signInAsAdmin(page)
  await expectSummary(page, {
    'Total students': 4,
    'Active students': 3,
    'Total tasks': 12,
    'Overdue tasks': 3,
  })
})

test('2: the student list can be searched', async ({ page }) => {
  await signInAsAdmin(page)
  await navigate(page, 'Students')
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(4)
  await page.getByRole('searchbox').fill('MEI')
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1)
  await page.getByRole('searchbox').fill('daniel.osei@')
  await expect(page.getByRole('heading', { name: 'Daniel Osei' })).toBeVisible()
  await page.getByRole('searchbox').fill('zzz')
  await expect(page.getByText('No matching students')).toBeVisible()
})

test('3: deactivating a student locks them out until activated', async ({ page }) => {
  await signInAsAdmin(page)
  await navigate(page, 'Students')
  await page.getByRole('button', { name: 'Deactivate Ayesha Khan' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByRole('button', { name: 'Deactivate Ayesha Khan' })).toBeVisible()

  await page.getByRole('button', { name: 'Deactivate Ayesha Khan' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Deactivate' }).click()
  await expect(page.getByText("Ayesha Khan's account deactivated.")).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()

  await signInAsStudent(page, 'Ayesha Khan (deactivated)')
  await expect(page.getByText('Account deactivated')).toBeVisible()
  await page.goto('/tasks')
  await expect(page.getByText('Account deactivated')).toBeVisible()
  await expect(titles(page)).toHaveCount(0)
  await page.getByRole('button', { name: 'Sign out' }).click()

  await signInAsAdmin(page)
  await navigate(page, 'Students')
  await page.getByRole('button', { name: 'Activate Ayesha Khan', exact: true }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Activate' }).click()
  await expect(page.getByRole('button', { name: 'Deactivate Ayesha Khan' })).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await signInAsStudent(page)
  await expect(page.getByRole('heading', { name: 'Welcome back, Ayesha!' })).toBeVisible()
})

test('4: a student\'s tasks are read-only', async ({ page }) => {
  await signInAsAdmin(page)
  await navigate(page, 'Students')
  await page.getByRole('link', { name: 'View tasks for Daniel Osei' }).click()
  await expect(page).toHaveURL('/admin/students/student-2')
  await expect(titles(page)).toHaveCount(3)
  await expect(card(page, 'Solve problem sheet 5')).toContainText('Overdue')
  await expect(page.getByRole('main').getByRole('button')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Add task' })).toHaveCount(0)
})
