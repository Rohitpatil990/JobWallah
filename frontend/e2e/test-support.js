import { spawnSync } from 'node:child_process'
import { Buffer } from 'node:buffer'
import { randomUUID } from 'node:crypto'
import { resolve } from 'node:path'
import process from 'node:process'
import { expect, test as base } from '@playwright/test'

const repositoryRoot = resolve(process.cwd(), '..')

function removeTestAccount(email) {
  const emailHex = Buffer.from(email, 'utf8').toString('hex')
  const result = spawnSync(
    'docker',
    [
      'compose',
      '--env-file',
      '.env',
      'exec',
      '-T',
      'mysql',
      'sh',
      '-c',
      'export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"; mysql -uroot jobwallah'
    ],
    {
      cwd: repositoryRoot,
      encoding: 'utf8',
      input: `DELETE FROM users WHERE HEX(email) = '${emailHex}';\n`,
      timeout: 30000
    }
  )

  if (result.error || result.status !== 0) {
    throw new Error(`Could not clean up E2E account: ${result.stderr || result.error}`)
  }
}

export const test = base.extend({
  account: async ({ page }, use) => {
    const account = {
      name: `E2E User ${randomUUID().slice(0, 8)}`,
      email: `e2e-${randomUUID()}@example.invalid`,
      password: `Test-${randomUUID()}!`
    }

    try {
      const health = await page.request.get('http://localhost:8080/api/health')
      expect(health.ok()).toBeTruthy()

      await page.goto('/signup')
      await page.getByPlaceholder('Enter your name').fill(account.name)
      await page.getByPlaceholder('Enter your email').fill(account.email)
      await page.getByPlaceholder('Create a password').fill(account.password)
      await page.getByRole('button', { name: 'Create account' }).click()
      await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible()

      // Playwright's fixture callback is not a React Hook.
      // eslint-disable-next-line react-hooks/rules-of-hooks
      await use(account)
    } finally {
      removeTestAccount(account.email)
    }
  }
})

export { expect }
