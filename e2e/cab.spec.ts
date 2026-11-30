import { expect, test } from '@playwright/test'

test('Cab opens the getting-around guide with the destination ready to copy', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.clock.setFixedTime(new Date('2026-12-26T17:00:00+05:30'))
  await page.goto('/goa/')
  await page.getByTestId('now-row').filter({ hasText: 'Sample Sunset Point' }).getByRole('link', { name: 'Cab' }).click()
  await expect(page.getByRole('heading', { name: 'Getting around' })).toBeVisible()
  await expect(page.getByText('Going to Sample Sunset Point, Vagator')).toBeVisible()
  await page.getByRole('button', { name: 'Copy name' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Copied' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Sample Sunset Point, Vagator')
})

test("an event's Cab names its venue", async ({ page }) => {
  await page.goto('/goa/guides/getting-around/?to=sample-gig-anjuna-dec-26')
  await expect(page.getByText('Going to Sample Cocktail Bar, Anjuna')).toBeVisible()
})

test('the guide on its own shows no destination', async ({ page }) => {
  await page.goto('/goa/guides/getting-around/')
  await expect(page.getByRole('heading', { name: 'Getting around' })).toBeVisible()
  await expect(page.getByText('Going to')).toHaveCount(0)
})
