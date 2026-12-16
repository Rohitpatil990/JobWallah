import { expect, test } from './test-support.js'

test('create, persist, edit, download, and delete a resume', async ({ page, account }) => {
  await page.getByRole('link', { name: 'Profile' }).click()
  await page.getByRole('link', { name: /Create a resume/ }).click()
  await expect(page.getByRole('heading', { name: 'Create Resume' })).toBeVisible()
  await expect(page.getByRole('heading', { name: account.name })).toBeVisible()
  await expect(page.getByText('Tech Company')).toHaveCount(0)

  const updatedSummary = `E2E resume summary ${account.email}`
  await page.getByRole('button', { name: 'Summary' }).click()
  await page.locator('textarea').fill(updatedSummary)
  await page.getByRole('button', { name: 'Use AI' }).click()
  await expect(page.getByRole('dialog', { name: 'Improve resume content' })).toBeVisible()
  await page.getByRole('button', { name: 'Close dialog' }).click()
  await page.getByRole('button', { name: 'Save' }).click()

  await expect(page).toHaveURL(/\/resume\/my-resumes$/)
  await expect(page.getByRole('heading', { name: account.name })).toBeVisible()

  await page.getByRole('button', { name: 'Edit' }).click()
  await page.getByRole('button', { name: 'Summary' }).click()
  await expect(page.locator('textarea')).toHaveValue(updatedSummary)
  await page.getByRole('button', { name: 'Update' }).click()
  await expect(page.getByText('Resume updated successfully!')).toBeVisible()

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download PDF' }).click()
  const pdf = await download
  expect(pdf.suggestedFilename()).toBe(`${account.name.replace(/\s+/g, '_')}_Resume.pdf`)

  await page.goto('/resume/my-resumes')
  const resumeCard = page.locator('article.resume-card').filter({ hasText: account.name }).first()
  await expect(resumeCard).toBeVisible()
  page.once('dialog', dialog => dialog.accept())
  await resumeCard.getByRole('button', { name: `Delete ${account.name}` }).click()
  await expect(page.getByText('No resumes yet')).toBeVisible()
})
