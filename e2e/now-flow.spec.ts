import { expect, test } from '@playwright/test'

test('rank by the hour, book, pin, mark done', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T17:00:00+05:30'))
  await page.goto('/goa/')
  await expect(page.getByRole('heading', { name: 'Next up' })).toBeVisible()

  // 5 pm is inside the sunset slot, so the sunset point leads
  const rows = page.getByTestId('now-row')
  await expect(rows.first()).toContainText('Sample Sunset Point')

  // book the dinner for 7 pm from its page
  await page.goto('/goa/place/sample-dinner-assagao/')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await page.getByRole('button', { name: 'Mark booked' }).click()
  await page.getByLabel('Date').fill('2026-12-26')
  await page.getByLabel('Time').fill('19:00')
  await page.getByRole('button', { name: 'Save booking' }).click()

  // it is now pinned first, with a leave-by time
  await page.goto('/goa/')
  await expect(rows.first()).toContainText('Sample Dinner House')
  await expect(rows.first()).toContainText('Leave by')

  // the booking survives a reload
  await page.reload()
  await expect(rows.first()).toContainText('Sample Dinner House')

  // done items leave the list
  await rows.first().getByRole('button', { name: 'Done' }).click()
  await expect(rows.filter({ hasText: 'Sample Dinner House' })).toHaveCount(0)
})
