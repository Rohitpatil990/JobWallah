import { expect, test } from './test-support.js'

test('create, update, and delete an application and its reminder', async ({ page, account }) => {
  const company = `E2E Company ${account.email.slice(4, 12)}`
  const role = 'Software Engineer'
  const reminderTitle = `Follow up ${account.email.slice(4, 12)}`

  await page.goto('/applications/new')
  await page.getByPlaceholder('e.g. Google, Microsoft').fill(company)
  await page.getByPlaceholder('e.g. Software Engineer').fill(role)
  await page.locator('select').first().selectOption('Applied')
  await page.getByPlaceholder('Add any notes about this application...').fill('Created by browser E2E')
  await page.getByRole('button', { name: 'Create Application' }).click()

  await expect(page).toHaveURL(/\/applications$/)
  await expect(page.getByText(company)).toBeVisible()

  await page.getByRole('link', { name: 'AI Email' }).click()
  await expect(page.getByRole('heading', { name: 'AI Email Generator' })).toBeVisible()
  await page.getByRole('link', { name: '← Back to Applications' }).click()
  await expect(page.getByText(company)).toBeVisible()

  await page.getByRole('link', { name: 'Edit', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Edit Application' })).toBeVisible()

  await page.getByPlaceholder('e.g. Follow up on application').fill(reminderTitle)
  const reminderAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  const localReminder = new Date(reminderAt.getTime() - reminderAt.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16)
  await page.locator('input[type="datetime-local"]').fill(localReminder)
  await page.getByRole('button', { name: 'Add Reminder' }).click()

  const reminderCard = page.locator('div.p-4.rounded-lg.border.transition-all.duration-200')
    .filter({ hasText: reminderTitle })
  await expect(reminderCard).toBeVisible()
  await reminderCard.getByRole('button', { name: 'Complete' }).click()
  await expect(reminderCard.getByText('Completed')).toBeVisible()

  page.once('dialog', dialog => dialog.accept())
  await reminderCard.getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('No reminders set for this application')).toBeVisible()

  await page.locator('select').first().selectOption('Interview')
  await page.getByRole('button', { name: 'Update Application' }).click()
  await expect(page).toHaveURL(/\/applications$/)
  const applicationCard = page.locator('div.group').filter({ hasText: company }).first()
  await expect(applicationCard.getByText('Interview')).toBeVisible()

  page.once('dialog', dialog => dialog.accept())
  await applicationCard.locator('button').click()
  await expect(page.getByText('No Applications Yet')).toBeVisible()
})
