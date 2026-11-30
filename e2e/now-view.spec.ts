import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T17:00:00+05:30'))
})

test('Now keeps its mode and Show more when the visitor comes Back', async ({ page }) => {
  await page.goto('/goa/')
  const rows = page.getByTestId('now-row')
  await page.getByRole('radio', { name: 'Tonight' }).check()
  await expect(rows).toHaveCount(3)
  await page.getByRole('button', { name: 'Show 3 more' }).click()
  await expect(rows).toHaveCount(6)
  // The button is gone, so focus goes to the first row it revealed
  const fourth = rows.nth(3).getByRole('heading').getByRole('link')
  await expect(fourth).toBeFocused()

  await fourth.click()
  await expect(page).toHaveURL(/\/goa\/(place|event)\//)
  await page.goBack()
  await expect(page.getByRole('radio', { name: 'Tonight' })).toBeChecked()
  await expect(rows).toHaveCount(6)

  // Another mode starts again from three rows, and the Now tab starts from For now
  await page.getByRole('radio', { name: 'Tomorrow' }).check()
  await expect(rows).toHaveCount(3)
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Now' }).press('Enter')
  await expect(page.getByRole('radio', { name: 'For now' })).toBeChecked()
})
