import { expect, test, type Page } from '@playwright/test'

// The browser stands at 15.6, 73.73, beside Vagator (playwright.config.ts).
const MODES = ['For now', 'Near me', 'Tonight']
const SHOW: Record<string, string> = { 'For now': '', 'Near me': 'show=near&', Tonight: 'show=tonight&' }
const rows = (page: Page) => page.getByTestId('now-row')
/** The when column of a row: its first cell. */
const when = (page: Page, name: string) => rows(page).filter({ hasText: name }).locator('> div').first()

/** Opens Now on a mode with the rows held back shown, and waits for the position the ranking uses. */
async function open(page: Page, mode: string) {
  await page.goto(`/goa/?${SHOW[mode]}more=1`)
  await expect(page.getByRole('radio', { name: mode })).toBeChecked()
  await expect(page.locator('header').filter({ hasText: 'Next up' })).toContainText('Distances from your location')
  await expect(page.getByRole('button', { name: /^Show \d+ more$/ })).toHaveCount(0)
}

test('an open-ended party is still listed two hours in, and to the end of its night (W8)', async ({ page }) => {
  // The sample party starts at 9 pm on 31 December and announces no end.
  for (const at of ['2026-12-31T23:00:00+05:30', '2027-01-01T02:30:00+05:30']) {
    await page.clock.setFixedTime(new Date(at))
    for (const mode of MODES) {
      await open(page, mode)
      await expect(when(page, "Sample New Year's Eve Party"), `${mode} at ${at}`).toContainText('On now')
      // An end nobody announced is not stated.
      await expect(when(page, "Sample New Year's Eve Party")).not.toContainText('till')
    }
  }
  // At 3 am the night is over.
  await page.clock.setFixedTime(new Date('2027-01-01T03:30:00+05:30'))
  await open(page, 'For now')
  await expect(rows(page).filter({ hasText: "Sample New Year's Eve Party" })).toHaveCount(0)
})

test('nothing closed is suggested at 02:00 (W10)', async ({ page }) => {
  // Sunday 27 December, 2 am: the bar and the night market shut at 1, the gig ended at 1, dinner stopped at 11:30.
  await page.clock.setFixedTime(new Date('2026-12-27T02:00:00+05:30'))
  for (const mode of MODES) {
    await open(page, mode)
    await expect(page.getByRole('main')).toContainText(/Nothing fits right now\.|Sample/)
    for (const text of await rows(page).allTextContents()) expect(text, mode).not.toMatch(/Closed|opens|ended/)
    for (const shut of ['Sample Cocktail Bar', 'Sample Night Market', 'Sample Dinner House', 'Sample Breakfast Cafe', 'Sample Beach Shack', 'Sample Live Gig'])
      await expect(rows(page).filter({ hasText: shut }), `${shut} in ${mode}`).toHaveCount(0)
  }
  // The same hour on New Year's night: the party is on to 3, and it is what is suggested.
  await page.clock.setFixedTime(new Date('2027-01-01T02:00:00+05:30'))
  await open(page, 'Tonight')
  await expect(rows(page).first()).toContainText("Sample New Year's Eve Party")
  for (const text of await rows(page).allTextContents()) expect(text).not.toMatch(/Closed|opens/)
})

test('a place with unknown hours names its slot and shows no clock time (W19)', async ({ page }) => {
  // 5 pm: the sunset point is listed for sunset, 6:07 pm that day, and has no hours on record.
  await page.clock.setFixedTime(new Date('2026-12-26T17:00:00+05:30'))
  await open(page, 'For now')
  const sunset = when(page, 'Sample Sunset Point')
  await expect(sunset).toContainText('Sunset')
  await expect(sunset).toContainText('hours not confirmed')
  await expect(sunset).not.toContainText(/\d:\d\d/)
  // A place with hours on record states them, not its slot's time: dinner is listed for tonight and opens at 7.
  await open(page, 'Tonight')
  const dinner = when(page, 'Sample Dinner House')
  await expect(dinner).toContainText('7:00')
  await expect(dinner).toContainText('pm, opens')
  await expect(dinner).not.toContainText(/dinner/i)
})
