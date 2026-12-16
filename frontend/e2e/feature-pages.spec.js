import { expect, test } from './test-support.js'

test('render dashboard and all primary feature pages without uncaught browser errors', async ({ page, account }) => {
  expect(account.email).toContain('@example.invalid')
  const pageErrors = []
  page.on('pageerror', error => pageErrors.push(error.message))

  await page.getByRole('link', { name: 'Profile' }).click()
  await expect(page.locator('h1').first()).toContainText(/Good (Morning|Afternoon|Evening),/)

  const navigateToFeature = async (name, heading) => {
    await page.getByRole('button', { name: /Features/ }).click()
    await page.locator('.site-nav__dropdown').getByRole('link', { name: new RegExp(name) }).click()
    await expect(page.locator('h1').first()).toContainText(heading)
  }

  await navigateToFeature('Resume Builder', /Resume Builder/)
  await page.getByRole('link', { name: 'Overview' }).click()
  await navigateToFeature('AI Analysis', 'Resume vs Job Description Analysis')
  await page.getByRole('link', { name: 'Overview' }).click()
  await navigateToFeature('Applications', 'My Applications')
  await page.getByRole('link', { name: 'Overview' }).click()
  await navigateToFeature('Job Search', 'Job Search')

  await page.goto('/ai-email')
  await expect(page.getByRole('heading', { name: 'AI Email Generator' })).toBeVisible()
  const companyInput = page.getByLabel('Company')
  await expect(companyInput).toHaveAttribute('required', '')
  await page.getByRole('button', { name: 'Generate email' }).click()
  await expect(companyInput).toBeFocused()
  await companyInput.fill(' ')
  await page.getByLabel('Role').fill('Engineer')
  await page.getByRole('button', { name: 'Generate email' }).click()
  await expect(page.getByRole('alert')).toHaveText('Enter both a company and role before generating.')

  await page.getByRole('link', { name: 'Premium' }).click()
  await expect(page.locator('h1').first()).toContainText('Choose the plan that fits your search.')

  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await expect(page.getByRole('link', { name: 'Overview' })).toBeVisible()
  const pageFitsMobile = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
  expect(pageFitsMobile).toBeTruthy()

  expect(pageErrors).toEqual([])
})
