import { expect, test } from '@playwright/test'

test('a time after midnight is saved on the night it belongs to', async ({ page }) => {
  // 1 am on Sunday is still Saturday's night out
  await page.clock.setFixedTime(new Date('2026-12-27T01:00:00+05:30'))
  await page.goto('/goa/place/sample-dinner-assagao/')
  await page.getByRole('button', { name: 'Mark booked' }).click()
  const sheet = page.getByRole('dialog', { name: 'Your booking' })
  // The dinner house shut at 11:30 pm, so the sheet opens on the next time it can be booked, not on an hour gone (W18)
  await expect(sheet.getByLabel('Date')).toHaveValue('2026-12-27')
  await expect(sheet.getByLabel('Time')).toHaveValue('19:00')
  // Booked for tonight all the same: the date is the evening the night out started on
  await sheet.getByLabel('Date').fill('2026-12-26')
  await sheet.getByLabel('Time').fill('02:00')
  await expect(sheet).toContainText('After midnight, so early on Sun 27 Dec.')
  await sheet.getByRole('button', { name: 'Save booking' }).click()
  await expect(page.getByText('Booked Sun 27 Dec, 2:00 am, 2 people')).toBeVisible()

  // An hour from now, so Now pins it with the time to leave
  await page.goto('/goa/')
  await expect(page.getByTestId('now-row').first()).toContainText('Sample Dinner House')
  await expect(page.getByTestId('now-row').first()).toContainText('Leave by')
})

test('on the first trip day, a time before 03:00 is that first night, as on every other day', async ({ page }) => {
  // Just landed: half past midnight on the first day, booking for the night ahead
  await page.clock.setFixedTime(new Date('2026-12-20T00:30:00+05:30'))
  await page.goto('/goa/place/sample-dinner-assagao/')
  await page.getByRole('button', { name: 'Mark booked' }).click()
  const sheet = page.getByRole('dialog', { name: 'Your booking' })
  await expect(sheet.getByLabel('Date')).toHaveValue('2026-12-20')
  await sheet.getByLabel('Time').fill('01:00')
  await expect(sheet).toContainText('After midnight, so early on Mon 21 Dec.')
  await sheet.getByRole('button', { name: 'Save booking' }).click()
  await expect(page.getByText('Booked Mon 21 Dec, 1:00 am, 2 people')).toBeVisible()
})

test('when this tab cannot keep the booking to ask about later, the sheet says so and offers to save it', async ({ page, context }) => {
  await context.route(/^https:\/\/wa\.me\//, route => route.fulfill({ body: '' }))
  await page.clock.setFixedTime(new Date('2026-12-26T17:00:00+05:30'))
  await page.addInitScript(() => {
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (key: string, value: string) {
      if (this === window.sessionStorage && key === 'goa.pending') throw new DOMException('full', 'QuotaExceededError')
      return set.call(this, key, value)
    }
  })
  await page.goto('/goa/place/sample-dinner-assagao/')
  await page.getByRole('button', { name: 'WhatsApp' }).click()
  const sheet = page.getByRole('dialog', { name: 'Book on WhatsApp' })
  await sheet.getByLabel('Time').fill('21:00')
  const popup = page.waitForEvent('popup')
  await sheet.getByRole('button', { name: 'Open WhatsApp' }).click()
  await (await popup).close()

  await expect(sheet.getByRole('alert')).toContainText('could not keep this booking')
  await sheet.getByRole('button', { name: 'Save booking' }).click()
  await expect(sheet).toBeHidden()
  await expect(page.getByText('Booked Sat 26 Dec, 9:00 pm, 2 people')).toBeVisible()
})

test('a booking takes an optional note, shown under Your status', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T17:00:00+05:30'))
  await page.goto('/goa/place/sample-dinner-assagao/')
  await page.getByRole('button', { name: 'Mark booked' }).click()
  const sheet = page.getByRole('dialog', { name: 'Your booking' })
  await sheet.getByLabel('Time').fill('19:00')
  await sheet.getByLabel('Note').fill('Table 4, deposit paid')
  await sheet.getByRole('button', { name: 'Save booking' }).click()
  await expect(page.getByText('Booked Sat 26 Dec, 7:00 pm, 2 people')).toBeVisible()
  await expect(page.getByText('Note: Table 4, deposit paid')).toBeVisible()

  // Change opens with it, and an emptied note is not kept
  await page.getByRole('button', { name: 'Change' }).click()
  await expect(sheet.getByLabel('Note')).toHaveValue('Table 4, deposit paid')
  await sheet.getByLabel('Note').fill('  ')
  await sheet.getByRole('button', { name: 'Save booking' }).click()
  await expect(page.getByText('Booked Sat 26 Dec, 7:00 pm, 2 people')).toBeVisible()
  await expect(page.getByText(/^Note:/)).toHaveCount(0)
})
