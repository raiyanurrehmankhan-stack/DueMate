import { expect, expectProblem, fillSignIn, navigate, signInAsStudent, test, titles } from './helpers'

test('a new student can register, sign out and sign in again', async ({ page, problems }) => {
  await page.goto('/login')
  await page.getByRole('link', { name: 'Create an account' }).click()
  await expect(page).toHaveURL('/register')

  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('Enter your name.')).toBeVisible()
  await expect(page.getByText('Enter a valid email address.')).toBeVisible()
  await expect(page.getByLabel('Password')).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByLabel('Name')).toBeFocused()

  await page.getByLabel('Name').fill('Hina Raza')
  await page.getByLabel('Email').fill('ayesha.khan@example.edu')
  await page.getByLabel('Password').fill('a new password')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('alert')).toHaveText('An account with this email already exists.')
  expectProblem(problems, '409')

  await page.getByLabel('Email').fill('Hina@example.edu')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Welcome back, Hina!' })).toBeVisible()
  await navigate(page, 'Tasks')
  await expect(page.getByText('No tasks yet')).toBeVisible()

  await page.getByRole('button', { name: 'Sign out' }).click()
  await fillSignIn(page, 'hina@example.edu', 'a new password')
  await expect(page.getByRole('heading', { name: 'Welcome back, Hina!' })).toBeVisible()
})

test('a wrong password is refused and the form stays filled in', async ({ page, problems }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Enter your email address.')).toBeVisible()
  await expect(page.getByText('Enter your password.')).toBeVisible()

  await fillSignIn(page, 'ayesha.khan@example.edu', 'wrong password')
  await expect(page.getByRole('alert')).toHaveText('Email or password is incorrect.')
  await expect(page.getByLabel('Email')).toHaveValue('ayesha.khan@example.edu')
  await expect(page).toHaveURL('/login')
  expectProblem(problems, '401')
})

test('an expired session returns to sign in and says why', async ({ page, problems }) => {
  await signInAsStudent(page)
  await expect(page.getByRole('region', { name: 'Today' })).toBeVisible()
  const spoilToken = () => page.evaluate(() => localStorage.setItem('duemate.token', 'expired'))

  // While the app is open.
  await spoilToken()
  await page.getByRole('button', { name: /^Mark done/ }).first().click()
  await expect(page).toHaveURL('/login')
  await expect(page.getByText('Your session has expired. Sign in again.').first()).toBeVisible()

  // And when it is opened later.
  await spoilToken()
  await page.goto('/tasks')
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('status').filter({ hasText: 'session has expired' })).toBeVisible()
  await expect(titles(page)).toHaveCount(0)
  expectProblem(problems, '401')
})
