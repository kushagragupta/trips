import { expect, test, type Page } from '@playwright/test'

// Ticket and WhatsApp pages are answered here, so no test leaves the machine.
test.beforeEach(async ({ context, page }) => {
  await context.route(/^https:\/\/(example\.com|wa\.me)\//, route => route.fulfill({ body: '' }))
  await page.clock.setFixedTime(new Date('2026-12-26T17:00:00+05:30'))
})

/** Opens an outside page from the app, closes it, and comes back: the app sees itself shown again. */
async function leaveAndReturn(page: Page, go: () => Promise<void>) {
  const popup = page.waitForEvent('popup')
  await go()
  await (await popup).close()
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
}

/** The bar, found by what it asks, so the same test reads the code before and after the fix. */
const question = (page: Page) => page.getByRole('status').filter({ hasText: 'Mark as booked?' })

test('on the map, the question stays with the item it was raised for', async ({ page }) => {
  await page.goto('/goa/map/?focus=sample-dinner-assagao')
  const panel = page.getByRole('region', { name: 'Picked on the map' })
  await panel.getByRole('button', { name: 'WhatsApp' }).click()
  await page.getByLabel('Date').fill('2026-12-26')
  await page.getByLabel('Time').fill('21:00')
  await leaveAndReturn(page, () => page.getByRole('button', { name: 'Open WhatsApp' }).click())
  await expect(question(page)).toContainText('Mark as booked?Sample Dinner House')

  // Another pin is picked: the question still names the dinner
  await page.evaluate(() => history.replaceState(null, '', '?focus=sample-sunset-point-vagator'))
  await expect(panel).toContainText('Sample Sunset Point')
  await expect(question(page)).toContainText('Sample Dinner House')

  // Closing the panel does not lose it, and Yes books the dinner, not the pin on show
  await panel.getByRole('button', { name: 'Close' }).click()
  await question(page).getByRole('button', { name: 'Yes' }).click()
  await expect(question(page)).toHaveCount(0)
  await page.goto('/goa/place/sample-dinner-assagao/')
  await expect(page.getByText('Booked Sat 26 Dec, 9:00 pm, 2 people')).toBeVisible()
  await page.goto('/goa/place/sample-sunset-point-vagator/')
  await expect(page.getByRole('button', { name: 'Mark booked' })).toBeVisible()
})

test('on Now, the question outlives the row that raised it', async ({ page }) => {
  await page.goto('/goa/')
  const gig = page.getByTestId('now-row').filter({ hasText: 'Sample Live Gig' })
  await leaveAndReturn(page, () => gig.getByRole('link', { name: 'Tickets' }).click())
  await expect(question(page)).toContainText('Mark as booked?Sample Live Gig')

  // A mode without the gig's row: still asked
  await page.getByRole('radio', { name: 'Tomorrow' }).check()
  await expect(gig).toHaveCount(0)
  await expect(question(page)).toContainText('Sample Live Gig')

  // A ticket page gives no time, so Yes asks for it, for the gig
  await question(page).getByRole('button', { name: 'Yes' }).click()
  const sheet = page.getByRole('dialog', { name: 'Your booking' })
  await expect(sheet).toContainText('Sample Live Gig')
  await sheet.getByRole('button', { name: 'Save booking' }).click()
  // The gig's row is not on show, so focus goes to the screen's title, not the page body
  await expect(page.getByRole('heading', { name: 'Next up' })).toBeFocused()
  await page.goto('/goa/event/sample-gig-anjuna-dec-26/')
  await expect(page.getByText('Booked Sat 26 Dec, 10:30 pm, 2 people')).toBeVisible()
})

test('a question left from before a reload is asked whatever rows show', async ({ page }) => {
  // Left by a tap on Tickets before the phone reloaded the page; written once, so the reload below does not write it again
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    sessionStorage.setItem('goa.pending', JSON.stringify({ id: 'sample-nye-party-vagator' }))
  })
  await page.goto('/goa/')
  await expect(page.getByTestId('now-row').first()).toBeVisible()
  await expect(page.getByTestId('now-row').filter({ hasText: "New Year's Eve" })).toHaveCount(0)
  await expect(question(page)).toContainText("Mark as booked?Sample New Year's Eve Party")
  await question(page).getByRole('button', { name: 'Not yet' }).click()
  await expect(question(page)).toHaveCount(0)
  await page.reload()
  await expect(page.getByTestId('now-row').first()).toBeVisible()
  await expect(question(page)).toHaveCount(0) // answered, so not asked again
})

test('an item booked another way is not asked about again, here or on any other screen', async ({ page }) => {
  await page.goto('/goa/event/sample-gig-anjuna-dec-26/')
  await leaveAndReturn(page, () => page.getByRole('link', { name: 'Tickets' }).click())
  await expect(question(page)).toContainText('Sample Live Gig')

  // Left unanswered, and booked with Mark booked instead
  await page.getByRole('button', { name: 'Mark booked' }).click()
  await page.getByRole('dialog', { name: 'Your booking' }).getByRole('button', { name: 'Save booking' }).click()
  await expect(page.getByText('Booked Sat 26 Dec, 10:30 pm, 2 people')).toBeVisible()
  await expect(question(page)).toHaveCount(0)

  await page.goto('/goa/')
  await expect(page.getByTestId('now-row').first()).toBeVisible()
  await expect(question(page)).toHaveCount(0)
  await page.goto('/goa/map/?focus=sample-gig-anjuna-dec-26')
  await expect(page.getByRole('region', { name: 'Picked on the map' })).toContainText('Sample Live Gig')
  await expect(question(page)).toHaveCount(0)
})

test('a WhatsApp booking left to ask about does not replace a booking made since', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    // Raised by Open WhatsApp for 9 pm; then the table was booked for 7 pm with Mark booked
    sessionStorage.setItem('goa.pending', JSON.stringify({ id: 'sample-dinner-assagao', at: '2026-12-26T21:00:00+05:30', partySize: 4 }))
    const booking = { at: '2026-12-26T19:00:00+05:30', partySize: 2, note: 'Table 4' }
    localStorage.setItem('goa.v1', JSON.stringify({ v: 1, profile: { name: '', partySize: 2 }, stays: [], flights: [], items: { 'sample-dinner-assagao': { booking } }, theme: 'system' }))
  })
  await page.goto('/goa/place/sample-dinner-assagao/')
  await expect(page.getByText('Booked Sat 26 Dec, 7:00 pm, 2 people')).toBeVisible()
  await expect(page.getByText('Note: Table 4')).toBeVisible()
  await expect(question(page)).toHaveCount(0)
  await page.reload()
  await expect(page.getByText('Booked Sat 26 Dec, 7:00 pm, 2 people')).toBeVisible()
  await expect(question(page)).toHaveCount(0)
})

test('a booked table changed on WhatsApp is still asked about, and Yes keeps the new time', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    const booking = { at: '2026-12-26T19:00:00+05:30', partySize: 2 }
    localStorage.setItem('goa.v1', JSON.stringify({ v: 1, profile: { name: '', partySize: 2 }, stays: [], flights: [], items: { 'sample-dinner-assagao': { booking } }, theme: 'system' }))
  })
  await page.goto('/goa/place/sample-dinner-assagao/')
  await page.getByRole('button', { name: 'WhatsApp' }).click()
  const sheet = page.getByRole('dialog', { name: 'Book on WhatsApp' })
  await sheet.getByLabel('Time').fill('21:00')
  await leaveAndReturn(page, () => sheet.getByRole('button', { name: 'Open WhatsApp' }).click())
  await expect(question(page)).toContainText('Sample Dinner House')
  await question(page).getByRole('button', { name: 'Yes' }).click()
  await expect(page.getByText('Booked Sat 26 Dec, 9:00 pm, 2 people')).toBeVisible()
})

test('the question is announced: its status region is on the page before there is anything to ask', async ({ page }) => {
  await page.goto('/goa/event/sample-gig-anjuna-dec-26/')
  const region = page.getByTestId('booked-prompt')
  await expect(region).toHaveAttribute('role', 'status')
  await expect(region).toBeEmpty()
  await leaveAndReturn(page, () => page.getByRole('link', { name: 'Tickets' }).click())
  await expect(region).toContainText('Mark as booked?Sample Live Gig')
})

test('Not yet puts focus back where the visitor left', async ({ page }) => {
  await page.goto('/goa/event/sample-gig-anjuna-dec-26/')
  const tickets = page.getByRole('link', { name: 'Tickets' })
  await leaveAndReturn(page, () => tickets.click())
  await question(page).getByRole('button', { name: 'Not yet' }).click()
  await expect(question(page)).toHaveCount(0)
  await expect(tickets).toBeFocused()
})

test('booking controls that swap keep the focus on the booking', async ({ page }) => {
  await page.goto('/goa/place/sample-dinner-assagao/')
  await page.getByRole('button', { name: 'Mark booked' }).click()
  await page.getByLabel('Time').fill('19:00')
  await page.getByRole('button', { name: 'Save booking' }).click()
  await expect(page.getByRole('button', { name: 'Change' })).toBeFocused()
  await page.getByRole('button', { name: 'Clear' }).click()
  await expect(page.getByRole('button', { name: 'Mark booked' })).toBeFocused()
})
