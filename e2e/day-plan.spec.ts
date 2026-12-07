import { expect, test, type Page } from '@playwright/test'

// Saturday 26 December, 5 pm in Goa: inside the trip, with days still to plan.
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T17:00:00+05:30'))
})

const exact = { exact: true }
const plan = (page: Page) => page.getByRole('region', { name: 'Your plan' }).getByTestId('plan-row')

test('a place planned from its page is on that day’s page and under that day in Saved', async ({ page }) => {
  await page.goto('/goa/place/sample-dinner-assagao/')
  await page.getByRole('button', { name: 'Plan for a day' }).click()
  await page.getByRole('dialog', { name: 'Which day?' }).getByRole('button', { name: 'Sun 27 Dec', ...exact }).click()

  // The status line is the way to the day.
  await page.getByRole('link', { name: 'Planned for Sun 27 Dec' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Sun 27 Dec' })).toBeVisible()
  await expect(plan(page)).toHaveText([/Sample Dinner House/])
  // No other day has it.
  await page.getByTestId('day-strip').getByRole('link', { name: 'Mon 28 Dec', ...exact }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Mon 28 Dec' })).toBeVisible()
  await expect(plan(page)).toHaveCount(0)

  await page.goto('/goa/saved/')
  await page.getByRole('radio', { name: 'By day' }).check()
  await expect(page.getByRole('region', { name: 'Sun 27 Dec' }).getByTestId('plan-row')).toHaveText([/Sample Dinner House/])
  await expect(page.getByRole('heading', { level: 2, name: 'No day yet' })).toHaveCount(0)
})

test('a one-day event is planned in one tap from its page', async ({ page }) => {
  await page.goto('/goa/event/sample-gig-anjuna-dec-26/')
  await page.getByRole('button', { name: 'Plan for Sat 26 Dec' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('link', { name: 'Planned for Sat 26 Dec' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Sat 26 Dec' })).toBeVisible()
  await expect(plan(page)).toHaveText([/Sample Live Gig/])
  await expect(plan(page)).toContainText(['10:30'])
})

test('Add to this day moves a Good that day row into the plan', async ({ page }) => {
  await page.goto('/goa/day/2026-12-27/')
  const good = page.getByRole('region', { name: 'Good that day' })
  await expect(plan(page)).toHaveCount(0)
  await good.getByRole('article').filter({ hasText: 'Sample Dinner House' }).getByRole('button', { name: 'Add to this day' }).click()
  await expect(plan(page)).toHaveText([/Sample Dinner House/])
  await expect(good).not.toContainText('Sample Dinner House')
  // It is kept: the plan is the same after a reload.
  await page.reload()
  await expect(plan(page)).toHaveText([/Sample Dinner House/])
})

test('on the day, Now leads with the planned place and leaves out one planned for the next day', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-27T12:00:00+05:30'))
  const rows = page.getByTestId('now-row')
  const names = async () => {
    await expect(rows.first()).toBeVisible()
    return rows.getByRole('heading').allTextContents()
  }
  const all = async () => {
    await page.goto('/goa/?more=1')
    await expect(page.locator('header').filter({ hasText: 'Next up' })).toContainText('Distances from your location')
    return names()
  }

  // With no plan both daytime places are suggested, and the cafe does not lead.
  const before = await all()
  expect(before).toContain('Sample Beach Shack')
  expect(before.indexOf('Sample Breakfast Cafe')).toBeGreaterThan(0)

  await page.evaluate(
    state => localStorage.setItem('goa.v1', state),
    JSON.stringify({
      v: 1,
      profile: { name: '', partySize: 2 },
      stays: [],
      flights: [],
      items: { 'sample-breakfast-cafe-assagao': { saved: true, day: '2026-12-27' }, 'sample-beach-shack-morjim': { saved: true, day: '2026-12-28' } },
      theme: 'system',
    }),
  )
  const after = await all()
  expect(after[0]).toBe('Sample Breakfast Cafe')
  await expect(rows.first()).toContainText('On your plan')
  await expect(rows.filter({ hasText: 'On your plan' })).toHaveCount(1)
  expect(after).not.toContain('Sample Beach Shack')
})

test('a place booked for 1 am is on the plan of the day before', async ({ page }) => {
  await page.goto('/goa/place/sample-cocktail-bar-anjuna/')
  await page.getByRole('button', { name: 'Mark booked' }).click()
  // The date is the night out; the sheet says which calendar date 1 am falls on.
  const sheet = page.getByRole('dialog', { name: 'Your booking' })
  await sheet.getByLabel('Date').fill('2026-12-27')
  await sheet.getByLabel('Time').fill('01:00')
  await expect(sheet).toContainText('After midnight, so early on Mon 28 Dec.')
  await page.getByRole('button', { name: 'Save booking' }).click()
  await expect(page.getByRole('link', { name: 'On your plan for Sun 27 Dec' })).toHaveAttribute('href', '/goa/day/2026-12-27/')

  await page.goto('/goa/day/2026-12-27/')
  await expect(plan(page)).toHaveText([/Sample Cocktail Bar/])
  await expect(plan(page).first()).toContainText('1:00')
  await expect(plan(page).first()).toContainText('am, booked')
  await page.goto('/goa/day/2026-12-28/')
  await expect(page.getByRole('heading', { level: 1, name: 'Mon 28 Dec' })).toBeVisible()
  await expect(plan(page)).toHaveCount(0)
})
