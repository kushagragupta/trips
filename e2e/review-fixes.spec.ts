import { expect, test, type Page } from '@playwright/test'

const seed = (page: Page, state: { items?: object; flights?: object[] }) =>
  page.addInitScript(json => {
    if (!localStorage.getItem('goa.v1')) localStorage.setItem('goa.v1', json)
  }, JSON.stringify({ v: 1, profile: { name: '', partySize: 2 }, stays: [], theme: 'system', items: {}, flights: [], ...state }))

test('a saved place nobody said to book leads with how much it matters, never "Walk in"', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-07T12:00:00+05:30'))
  await seed(page, { items: { 'sample-cocktail-bar-anjuna': { saved: true }, 'sample-dinner-assagao': { saved: true } } })
  await page.goto('/goa/saved/?view=day')
  const none = page.getByRole('region', { name: 'No day yet' })
  await expect(none.getByRole('article').filter({ hasText: 'Sample Dinner House' })).toContainText('Not booked')
  await expect(none.getByRole('article').filter({ hasText: 'Sample Cocktail Bar' })).toContainText(/Must-do|Great|Good/)
  await expect(page.getByText('Walk in')).toHaveCount(0)
})

test('every Add to this day and day control is described by the name of its row', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-07T12:00:00+05:30'))
  await seed(page, { items: { 'sample-cocktail-bar-anjuna': { saved: true, day: '2026-12-27' } } })
  await page.goto('/goa/day/2026-12-27/')
  const events = page.getByRole('region', { name: 'Events' })
  await expect(events.getByRole('button', { name: 'Add to this day' }).first()).toHaveAccessibleDescription('Sample Market Night')
  const good = page.getByRole('region', { name: 'Good that day' }).getByRole('article').filter({ hasText: 'Sample Dinner House' }).first()
  await expect(good.getByRole('button', { name: 'Add to this day' })).toHaveAccessibleDescription('Sample Dinner House')
  await expect(page.getByTestId('plan-row').getByRole('button', { name: 'Change day' })).toHaveAccessibleDescription('Sample Cocktail Bar')
})

test('on a holiday Now says once that hours may differ, and three rows still end above the tab bar', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-25T19:30:00+05:30'))
  await page.goto('/goa/')
  const rows = page.getByTestId('now-row')
  await expect(rows).toHaveCount(3)
  await expect(page.getByText('Holiday: hours may differ')).toHaveCount(1)
  const bar = await page.getByRole('navigation', { name: 'Main' }).boundingBox()
  // The row's own padding may run under the bar; what must be seen and reached is its last action.
  const last = await rows.nth(2).getByRole('button', { name: 'Done' }).boundingBox()
  expect(last!.y + last!.height).toBeLessThanOrEqual(bar!.y)
})

test('a flight home at dawn after the last day is still on Now, with red on its time to leave and not on the ride', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-04T03:30:00+05:30'))
  await seed(page, { flights: [{ id: 'f', dir: 'out', airport: 'GOI', number: '6E 5216', date: '2027-01-04', time: '08:00' }] })
  await page.goto('/goa/')
  const row = page.getByTestId('flight-row')
  await expect(row.getByRole('heading')).toHaveText('6E 5216 from Dabolim')
  const colour = (text: RegExp) => row.getByText(text).evaluate(el => getComputedStyle(el).color)
  expect(await colour(/leave by/)).not.toBe(await colour(/^about /))
  expect(await colour(/^about /)).toBe(await row.getByRole('heading').evaluate(el => getComputedStyle(el).color))
})

test('the date in the Now header and a three-letter name are 44 pixels to the finger', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T17:00:00+05:30'))
  await page.goto('/goa/')
  const reach = (name: string | RegExp) =>
    page.getByRole('link', { name }).first().evaluate(el => {
      el.scrollIntoView({ block: 'center' })
      const box = el.getBoundingClientRect()
      const [x, y] = [box.left + box.width / 2, box.top + box.height / 2]
      const run = (dx: number, dy: number) => {
        let n = 0
        while (n < 400 && el.contains(document.elementFromPoint(x + (dx * (n + 1)) / 8, y + (dy * (n + 1)) / 8))) n++
        return n / 8
      }
      return { across: Math.round(run(-1, 0) + run(1, 0)), down: Math.round(run(0, -1) + run(0, 1)) }
    })
  const date = await reach('Sat 26 Dec')
  expect(date.across).toBeGreaterThanOrEqual(44)
  expect(date.down).toBeGreaterThanOrEqual(44)
  // A name cut to three letters, as "MIR" is: the link is the width of its line, not of its text.
  await page.getByTestId('now-row').first().getByRole('heading').getByRole('link').evaluate(el => (el.textContent = 'MIR'))
  const name = await reach('MIR')
  expect(name.across).toBeGreaterThanOrEqual(44)
  expect(name.down).toBeGreaterThanOrEqual(44)
})
