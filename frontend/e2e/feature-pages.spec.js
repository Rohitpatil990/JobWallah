import { expect, test } from './test-support.js'

test('render dashboard and all primary feature pages without uncaught browser errors', async ({ page, account }) => {
  expect(account.email).toContain('@example.invalid')
  const pageErrors = []
  page.on('pageerror', error => pageErrors.push(error.message))

  await page.getByRole('link', { name: 'Profile' }).click()
  await expect(page.locator('h1').first()).toContainText(/Good (Morning|Afternoon|Evening),/)

  const navigateToFeature = async (name, heading) => {
    await page.getByRole('button', { name: /Features/ }).click()
    await page.locator('nav').getByRole('link', { name: new RegExp(name) }).click()
    await expect(page.locator('h1').first()).toContainText(heading)
  }

  await navigateToFeature('Resume Builder', /Resume Builder/)
  await page.locator('nav a[href="/"]').first().click()
  await navigateToFeature('AI Analysis', 'Resume vs Job Description Analysis')
  await page.locator('nav a[href="/"]').first().click()
  await navigateToFeature('Applications', 'My Applications')
  await page.locator('nav a[href="/"]').first().click()
  await navigateToFeature('Job Search', 'Job Search')

  await page.getByRole('link', { name: 'Premium' }).click()
  await expect(page.locator('h1').first()).toContainText(/premium/i)

  expect(pageErrors).toEqual([])
})
