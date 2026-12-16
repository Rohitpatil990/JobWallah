import { expect, test } from './test-support.js'

test('signup, protected profile, failed login, and successful login', async ({ page, account }) => {
  await page.getByRole('link', { name: 'Profile' }).click()
  await expect(page.getByRole('heading', { name: new RegExp(account.name) })).toBeVisible()
  await expect(page.getByText(account.email)).toBeVisible()

  await page.getByRole('button', { name: 'Logout' }).click()
  await expect(page).toHaveURL(/\/login$/)

  await page.goto('/profile')
  await expect(page).toHaveURL(/\/login$/)
  await page.getByPlaceholder('Enter your email').fill(account.email)
  await page.getByPlaceholder('Enter your password').fill('incorrect-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Wrong credentials')).toBeVisible()

  await page.getByPlaceholder('Enter your password').fill(account.password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible()
  await page.goto('/profile')
  await expect(page.getByText(account.email)).toBeVisible()
})
