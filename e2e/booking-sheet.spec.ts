import { expect, test } from '@playwright/test'

test('a time after midnight is saved on the night it belongs to', async ({ page }) => {
  // 1 am on Sunday is still Saturday's night out
  await page.clock.setFixedTime(new Date('2026-12-27T01:00:00+05:30'))
  await page.goto('/goa/place/sample-dinner-assagao/')
  await page.getByRole('button', { name: 'Mark booked' }).click()
  const sheet = page.getByRole('dialog', { name: 'Your booking' })
  await expect(sheet.getByLabel('Date')).toHaveValue('2026-12-26')
  await sheet.getByLabel('Time').fill('02:00')
  await expect(sheet).toContainText('After midnight, so early on Sun 27 Dec.')
  await sheet.getByRole('button', { name: 'Save booking' }).click()
  await expect(page.getByText('Booked Sun 27 Dec, 2:00 am, 2 people')).toBeVisible()

  // An hour from now, so Now pins it with the time to leave
  await page.goto('/goa/')
  await expect(page.getByTestId('now-row').first()).toContainText('Sample Dinner House')
  await expect(page.getByTestId('now-row').first()).toContainText('Leave by')
})
