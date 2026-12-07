import { expect, test, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T17:00:00+05:30'))
})

type Items = Record<string, { saved?: true; done?: string; day?: string; booking?: { at: string } }>

/** Puts items in the store before the first page loads. Not laid again over what the test then changes. */
const seed = (page: Page, items: Items) =>
  page.addInitScript(state => {
    if (!localStorage.getItem('goa.v1')) localStorage.setItem('goa.v1', state)
  }, JSON.stringify({ v: 1, profile: { name: '', partySize: 2 }, stays: [], flights: [], items, theme: 'system' }))

const stored = (page: Page): Promise<Items> => page.evaluate(() => JSON.parse(localStorage.getItem('goa.v1') ?? '{}').items ?? {})
const exact = { exact: true }

test.describe('choosing a day', () => {
  test('a place is planned for a day from its page, then the day is cleared', async ({ page }) => {
    await page.goto('/goa/place/sample-dinner-assagao/')
    await page.getByRole('button', { name: 'Plan for a day' }).click()
    const sheet = page.getByRole('dialog', { name: 'Which day?' })
    await expect(sheet.getByRole('button', { name: /^(Sun|Mon|Tue|Wed|Thu|Fri|Sat) \d+ (Dec|Jan)$/ })).toHaveCount(15)
    await expect(sheet.getByRole('button', { name: 'No day' })).toHaveCount(0)
    await sheet.getByRole('button', { name: 'Sun 27 Dec', ...exact }).click()

    await expect(sheet).toBeHidden()
    await expect(page.getByRole('link', { name: 'Planned for Sun 27 Dec' })).toHaveAttribute('href', '/goa/day/2026-12-27/')
    await expect(page.getByRole('button', { name: 'Saved', ...exact })).toBeVisible()
    expect(await stored(page)).toEqual({ 'sample-dinner-assagao': { saved: true, day: '2026-12-27' } })
    // Focus is back on the control, which now offers to change the day.
    const change = page.getByRole('button', { name: 'Change day' })
    await expect(change).toBeFocused()

    await change.click()
    const chosen = sheet.getByRole('button', { name: 'Sun 27 Dec', ...exact })
    await expect(chosen).toHaveAttribute('aria-pressed', 'true')
    await expect(chosen).toBeFocused()
    await expect(chosen).toHaveAccessibleDescription('1 planned')
    await sheet.getByRole('button', { name: 'No day' }).click()

    await expect(page.getByRole('button', { name: 'Plan for a day' })).toBeFocused()
    await expect(page.getByText('Planned for')).toHaveCount(0)
    expect(await stored(page)).toEqual({ 'sample-dinner-assagao': { saved: true } })
  })

  test('a one-day event is planned in one tap', async ({ page }) => {
    await page.goto('/goa/event/sample-gig-anjuna-dec-26/')
    // The day's name leaves no room for four pills in a row: they wrap as two pairs, and none is left alone.
    const top = async (name: string) => (await page.getByRole('button', { name, ...exact }).boundingBox())!.y
    expect(await top('Save')).toBe(await top('Plan for Sat 26 Dec'))
    expect(await top('Mark booked')).toBe(await top('Done'))
    expect(await top('Done')).toBeGreaterThan(await top('Save'))
    await page.getByRole('button', { name: 'Plan for Sat 26 Dec' }).click()
    await expect(page.getByRole('link', { name: 'Planned for Sat 26 Dec' })).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Change day' })).toBeFocused()
    expect(await stored(page)).toEqual({ 'sample-gig-anjuna-dec-26': { saved: true, day: '2026-12-26' } })
  })

  test('a place is offered only the days it operates', async ({ page }) => {
    await page.goto('/goa/place/sample-waterfall-day-trip/')
    await page.getByRole('button', { name: 'Plan for a day' }).click()
    const sheet = page.getByRole('dialog', { name: 'Which day?' })
    await expect(sheet.getByRole('button', { name: /^(Sun|Mon|Tue|Wed|Thu|Fri|Sat) \d+ (Dec|Jan)$/ })).toHaveCount(13)
    await expect(sheet.getByRole('button', { name: /^Mon / })).toHaveCount(0)
    await expect(sheet).toContainText('Only the days it is open are offered.')
    // Cancel changes nothing and hands focus back.
    await sheet.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByRole('button', { name: 'Plan for a day' })).toBeFocused()
    expect(await stored(page)).toEqual({})
  })

  test("a booked item shows its booking's day and no day control", async ({ page }) => {
    await seed(page, { 'sample-dinner-assagao': { saved: true, day: '2026-12-22', booking: { at: '2026-12-28T01:00:00+05:30' } } })
    await page.goto('/goa/place/sample-dinner-assagao/')
    // A 1 am table belongs to the night before.
    await expect(page.getByRole('link', { name: 'On your plan for Sun 27 Dec' })).toHaveAttribute('href', '/goa/day/2026-12-27/')
    await expect(page.getByRole('button', { name: 'Change', ...exact })).toBeVisible() // the booking's own control
    await expect(page.getByRole('button', { name: /Plan for|Change day/ })).toHaveCount(0)
  })
})

test.describe('a day page', () => {
  test('has the strip, the title with that day’s sunset, and the three sections', async ({ page }) => {
    await page.goto('/goa/day/2026-12-27/')
    await expect(page.getByRole('heading', { level: 1, name: 'Sun 27 Dec' })).toBeVisible()
    await expect(page.locator('main header')).toContainText('6:12 pm')
    await expect(page.locator('main header')).toContainText('Sunset')
    for (const name of ['Your plan', 'Events', 'Good that day']) await expect(page.getByRole('heading', { level: 2, name, ...exact })).toBeVisible()

    const strip = page.getByTestId('day-strip')
    await expect(strip.getByRole('link')).toHaveCount(15)
    await expect(strip.getByRole('link', { name: 'Sun 27 Dec', ...exact })).toHaveAttribute('aria-current', 'date')
    await expect(strip.locator('[aria-current]')).toHaveCount(1)
    await expect(page.getByRole('region', { name: 'Your plan' })).toContainText('Nothing is planned for this day yet')
    await expect(page.getByRole('region', { name: 'Events' })).toContainText('Sample Market Night')
    // Where rides are measured from is said once.
    await expect(page.getByText('Distances from Panjim')).toHaveCount(1)

    // The strip leads to the other days, and a day with no event says so in one line.
    await strip.getByRole('link', { name: 'Mon 28 Dec', ...exact }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Mon 28 Dec' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Events' })).toContainText('No events are listed for this day.')
  })

  test('a date outside the trip is not a page', async ({ page }) => {
    expect((await page.goto('/goa/day/2026-12-19/'))?.status()).toBe(404)
    expect((await page.goto('/goa/day/2027-01-04/'))?.status()).toBe(404)
  })

  test('Add to this day moves a place from Good that day to Your plan, and the strip counts it', async ({ page }) => {
    await page.goto('/goa/day/2026-12-27/')
    const rows = page.getByTestId('plan-row')
    const good = page.getByRole('region', { name: 'Good that day' })
    const today = page.getByTestId('day-strip').getByRole('link', { name: 'Sun 27 Dec', ...exact })
    await expect(rows).toHaveCount(0)
    await expect(today).toHaveAccessibleDescription('nothing planned')

    // The cocktail bar is good for dinner and for late night: one tap takes it out of both.
    await expect(good.getByRole('region', { name: 'Late night' })).toContainText('Sample Cocktail Bar')
    await good.getByRole('region', { name: 'Dinner' }).getByRole('article').filter({ hasText: 'Sample Cocktail Bar' }).getByRole('button', { name: 'Add to this day' }).click()
    await expect(rows).toHaveCount(1)
    await expect(rows.first()).toContainText('Sample Cocktail Bar')
    await expect(rows.first()).toContainText('Dinner') // the slot's name: no clock time is claimed for a place
    await expect(good).not.toContainText('Sample Cocktail Bar')
    await expect(good.getByRole('region', { name: 'Late night' })).toHaveCount(0)
    await expect(today).toHaveAccessibleDescription('1 planned')
    expect(await stored(page)).toEqual({ 'sample-cocktail-bar-anjuna': { saved: true, day: '2026-12-27' } })

    // An event of the day is added the same way, and stays listed as what is on.
    const events = page.getByRole('region', { name: 'Events' })
    await events.getByRole('button', { name: 'Add to this day' }).click()
    await expect(rows).toHaveCount(2)
    await expect(today).toHaveAccessibleDescription('2 planned')
    await expect(events).toContainText('Sample Market Night')
    await expect(events).toContainText('On your plan')
    await expect(events.getByRole('button', { name: 'Add to this day' })).toHaveCount(0)
    // No time was announced for it, so none is shown, and it is not placed among the times: it follows them. (It was
    // first, ahead of dinner, at the 18:00 it is only counted from.)
    await expect(rows.last()).toContainText('Sample Market Night')
    await expect(rows.last()).toContainText('Time not announced')
  })

  test('the plan reads in time order, keeps what is done, and a row can be taken off the day', async ({ page }) => {
    await seed(page, {
      'sample-cocktail-bar-anjuna': { booking: { at: '2026-12-28T01:00:00+05:30' } }, // 1 am: the night of the 27th
      'sample-dinner-assagao': { saved: true, booking: { at: '2026-12-27T20:30:00+05:30' } },
      'sample-sunset-point-vagator': { saved: true, day: '2026-12-27' },
      'sample-breakfast-cafe-assagao': { saved: true, day: '2026-12-27', done: '2026-12-27' },
      'sample-gig-anjuna-dec-26': { saved: true, day: '2026-12-26' }, // another day
    })
    await page.goto('/goa/day/2026-12-27/')
    const rows = page.getByTestId('plan-row')
    await expect(rows).toHaveCount(4)
    await expect(rows.nth(0)).toContainText('Sample Breakfast Cafe')
    await expect(rows.nth(0).getByRole('checkbox', { name: 'Done: Sample Breakfast Cafe' })).toBeChecked()
    await expect(rows.nth(1)).toContainText('Sample Sunset Point')
    await expect(rows.nth(1)).toContainText('Sunset')
    await expect(rows.nth(2)).toContainText('8:30')
    await expect(rows.nth(2)).toContainText('pm, booked')
    await expect(rows.nth(2)).toContainText('Sample Dinner House')
    await expect(rows.nth(3)).toContainText('1:00')
    await expect(rows.nth(3)).toContainText('am, booked')
    // Each row has the item's first action. A booking decides its own day, so only the planned rows can change theirs.
    await expect(rows.nth(1).getByRole('link', { name: 'Directions' })).toBeVisible()
    await expect(rows.nth(2).getByRole('button', { name: 'Change day' })).toHaveCount(0)
    // Nothing on this day still wants booking, so nothing is red yet.
    await expect(page.locator('main [data-primary-action]')).toHaveCount(0)

    // Ticking a row keeps it on its day.
    await rows.nth(1).getByRole('checkbox', { name: 'Done: Sample Sunset Point' }).check()
    await expect(rows).toHaveCount(4)
    expect((await stored(page))['sample-sunset-point-vagator'].done).toBe('2026-12-26')
    await rows.nth(1).getByRole('checkbox').uncheck()

    // Change day, then No day, takes it off the day and puts it back among what is good that day.
    await rows.nth(1).getByRole('button', { name: 'Change day' }).click()
    await page.getByRole('dialog', { name: 'Which day?' }).getByRole('button', { name: 'No day' }).click()
    await expect(rows).toHaveCount(3)
    await expect(page.getByRole('region', { name: 'Good that day' }).getByRole('region', { name: 'Sunset' })).toContainText('Sample Sunset Point')
    await expect(page.getByRole('region', { name: 'Good that day' }).getByRole('link', { name: 'Sample Sunset Point' })).toBeFocused()
  })

  test('red marks the one next step: what still wants booking on a day to come, the next thing today', async ({ page }) => {
    await seed(page, {
      'sample-breakfast-cafe-assagao': { saved: true, day: '2026-12-27' },
      'sample-dinner-assagao': { saved: true, day: '2026-12-27' }, // wants booking
      'sample-sunset-point-vagator': { saved: true, day: '2026-12-26' },
      'sample-gig-anjuna-dec-26': { saved: true, day: '2026-12-26' },
    })
    await page.goto('/goa/day/2026-12-27/')
    const red = page.locator('main [data-primary-action]')
    const row = (name: string) => page.getByTestId('plan-row').filter({ hasText: name })
    await expect(red).toHaveCount(1)
    await expect(row('Sample Dinner House').locator('[data-primary-action]')).toHaveText('Book')
    await expect(row('Sample Breakfast Cafe').getByRole('link', { name: 'Directions' })).toBeVisible()

    // Today at 5 pm the sunset is next, before the gig.
    await page.getByTestId('day-strip').getByRole('link', { name: 'Sat 26 Dec', ...exact }).click()
    await expect(page.getByTestId('plan-row')).toHaveCount(2)
    await expect(red).toHaveCount(1)
    await expect(row('Sample Sunset Point').locator('[data-primary-action]')).toHaveText('Directions')
  })

  test('the category filter is kept in the address, survives Back, and holds on the next day', async ({ page }) => {
    await page.goto('/goa/day/2026-12-27/')
    const good = page.getByRole('region', { name: 'Good that day' })
    const filter = page.getByRole('combobox', { name: 'Category' })
    await expect(good).toContainText('Sample Cocktail Bar')
    await filter.selectOption('eat')
    await expect(page).toHaveURL(/\/goa\/day\/2026-12-27\/\?cat=eat$/)
    await expect(good).not.toContainText('Sample Cocktail Bar')

    await good.getByRole('link', { name: 'Sample Dinner House' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Sample Dinner House' })).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL(/\/goa\/day\/2026-12-27\/\?cat=eat$/)
    await expect(filter).toHaveValue('eat')
    await expect(good).toContainText('Sample Dinner House')
    await expect(good).not.toContainText('Sample Cocktail Bar')

    await page.getByTestId('day-strip').getByRole('link', { name: 'Mon 28 Dec', ...exact }).click()
    await expect(page).toHaveURL(/\/goa\/day\/2026-12-28\/\?cat=eat$/)
    await expect(filter).toHaveValue('eat')

    // A category with nothing that day says so, and the filter is still there to change.
    await filter.selectOption('wellness')
    await expect(good).toContainText('Nothing under Wellness is good for this day.')
    await filter.selectOption('')
    await expect(page).toHaveURL(/\/goa\/day\/2026-12-28\/$/)
  })
})

test.describe('a booking page opened from a plan row', () => {
  const plan: Items = { 'sample-dinner-assagao': { saved: true, day: '2026-12-27' } }

  /** Opens the booking page from the plan row, closes it, and comes back: the app sees itself shown again. */
  async function bookAndReturn(page: Page) {
    await page.context().route(/^https:\/\/example\.com\//, route => route.fulfill({ body: '' }))
    const popup = page.waitForEvent('popup')
    await page.getByTestId('plan-row').getByRole('link', { name: 'Book' }).click()
    await (await popup).close()
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  }

  test('is asked about on the way back to the day page, and Yes puts the booking on the plan', async ({ page }) => {
    await seed(page, plan)
    await page.goto('/goa/day/2026-12-27/')
    await bookAndReturn(page)
    await expect(page.getByRole('status').filter({ hasText: 'Mark as booked?' })).toContainText('Sample Dinner House')
    await page.getByRole('status').getByRole('button', { name: 'Yes' }).click()
    const sheet = page.getByRole('dialog', { name: 'Your booking' })
    await sheet.getByLabel('Date').fill('2026-12-27')
    await sheet.getByLabel('Time').fill('21:00')
    await sheet.getByRole('button', { name: 'Save booking' }).click()
    const row = page.getByTestId('plan-row')
    await expect(row).toContainText('9:00')
    await expect(row).toContainText('pm, booked')
    // Booked, so its day is the booking's: the day control goes, and the way there takes the place of Book.
    await expect(row.getByRole('button', { name: 'Change day' })).toHaveCount(0)
    await expect(row.getByRole('link', { name: 'Directions' })).toBeVisible()
  })

  test('is asked about on the way back to Saved by day', async ({ page }) => {
    await seed(page, plan)
    await page.goto('/goa/saved/?view=day')
    await bookAndReturn(page)
    await expect(page.getByRole('status').filter({ hasText: 'Mark as booked?' })).toContainText('Sample Dinner House')
  })
})

test.describe('ways in to a day', () => {
  test('Now links to today during the trip', async ({ page }) => {
    await page.goto('/goa/')
    await page.locator('main header').getByRole('link', { name: 'Sat 26 Dec' }).click()
    await expect(page).toHaveURL(/\/goa\/day\/2026-12-26\/$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Sat 26 Dec' })).toBeVisible()
    // The strip names today, and Back returns to Now.
    await expect(page.getByTestId('day-strip').getByRole('link', { name: 'Sat 26 Dec', ...exact })).toContainText('Today')
  })

  test('Now links to the first day before the trip', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-10T12:00:00+05:30'))
    await page.goto('/goa/')
    await page.locator('main header').getByRole('link', { name: 'Plan by day' }).click()
    await expect(page).toHaveURL(/\/goa\/day\/2026-12-20\/$/)
  })

  test('Explore has Plan by day above the lists', async ({ page }) => {
    await page.goto('/goa/explore/')
    const entry = page.getByRole('link', { name: 'Plan by day' })
    const lists = page.getByRole('heading', { level: 2, name: 'Lists' })
    expect((await entry.boundingBox())!.y).toBeLessThan((await lists.boundingBox())!.y)
    await entry.click()
    await expect(page).toHaveURL(/\/goa\/day\/2026-12-26\/$/)
  })

  test('Saved by day groups what is planned by day in date order, then what has no day', async ({ page }) => {
    await seed(page, {
      'sample-dinner-assagao': { saved: true, day: '2026-12-27' },
      'sample-sunset-point-vagator': { booking: { at: '2026-12-28T01:00:00+05:30' } }, // the night of the 27th
      'sample-gig-anjuna-dec-26': { saved: true, day: '2026-12-26' },
      'sample-cocktail-bar-anjuna': { saved: true },
      'sample-beach-shack-morjim': { saved: true, done: '2026-12-24' }, // done with no day: in Done alone
    })
    await page.goto('/goa/saved/')
    await page.getByRole('radio', { name: 'By day' }).check()
    await expect(page).toHaveURL(/\/goa\/saved\/\?view=day$/)

    await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Sat 26 Dec', 'Sun 27 Dec', 'No day yet', 'Lists'])
    await expect(page.getByRole('region', { name: 'Sat 26 Dec' }).getByTestId('plan-row')).toHaveText([/Sample Live Gig/])
    await expect(page.getByRole('region', { name: 'Sun 27 Dec' }).getByTestId('plan-row')).toHaveText([/Sample Dinner House/, /Sample Sunset Point/])
    const none = page.getByRole('region', { name: 'No day yet' })
    await expect(none.getByRole('article')).toHaveText([/Sample Cocktail Bar/])
    await expect(page.getByRole('main')).not.toContainText('Sample Beach Shack')

    // A saved row is planned from where it stands, and moves under its day.
    await none.getByRole('button', { name: 'Plan for a day' }).click()
    await page.getByRole('dialog', { name: 'Which day?' }).getByRole('button', { name: 'Sat 26 Dec', ...exact }).click()
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Sat 26 Dec', 'Sun 27 Dec', 'Lists'])
    await expect(page.getByRole('region', { name: 'Sat 26 Dec' }).getByTestId('plan-row')).toHaveText([/Sample Cocktail Bar/, /Sample Live Gig/])
    await expect(page.getByRole('region', { name: 'Sat 26 Dec' }).getByRole('link', { name: 'Sample Cocktail Bar' })).toBeFocused()

    // Each day leads to its page.
    await page.getByRole('heading', { level: 2, name: 'Sun 27 Dec' }).getByRole('link').click()
    await expect(page).toHaveURL(/\/goa\/day\/2026-12-27\/$/)
    await page.goBack()
    await expect(page.getByRole('radio', { name: 'By day' })).toBeChecked()
  })

  test('the shortlist offers Plan for a day on each row, and with nothing kept By day says how to start', async ({ page }) => {
    await page.goto('/goa/saved/?view=day')
    await expect(page.getByRole('main')).toContainText('Nothing is planned yet.')
    await expect(page.getByRole('main').getByRole('link', { name: 'Plan by day' })).toHaveAttribute('href', '/goa/day/2026-12-26/')

    await page.goto('/goa/place/sample-dinner-assagao/')
    await page.getByRole('button', { name: 'Save', ...exact }).click()
    await page.goto('/goa/saved/')
    const row = page.getByRole('article').filter({ hasText: 'Sample Dinner House' })
    await row.getByRole('button', { name: 'Plan for a day' }).click()
    await page.getByRole('dialog', { name: 'Which day?' }).getByRole('button', { name: 'Wed 30 Dec', ...exact }).click()
    await expect(row).toContainText('planned for Wed 30 Dec')
    await expect(row.getByRole('button', { name: 'Change day' })).toBeFocused()
  })
})
