import { expect, test } from '@playwright/test'

test('Back on a page opened from another site stays in the app', async ({ page, baseURL }) => {
  // The same server under another name is another site, already in this tab's history.
  const elsewhere = new URL('/icon.svg', baseURL)
  elsewhere.hostname = '127.0.0.1'
  await page.goto(elsewhere.href)
  await page.goto('/goa/place/sample-dinner-assagao/')
  await expect(page.getByText('Loading', { exact: true })).toHaveCount(0) // the page has come to life
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page).toHaveURL(new URL('/goa/', baseURL).href)
})

test('Back on a page the phone reloaded still goes back, to the Now mode left', async ({ page, baseURL }) => {
  // The trip's clock, set by hand: Playwright's own clock also fakes the page timings the app's Back button reads.
  await page.addInitScript(() => {
    const fixed = Date.parse('2026-12-26T17:00:00+05:30')
    const Real = Date
    globalThis.Date = class extends Real {
      constructor(...args: ConstructorParameters<typeof Date>) {
        super(...((args.length ? args : [fixed]) as [number]))
      }
      static now = () => fixed
    } as DateConstructor
  })
  await page.goto('/goa/')
  await page.getByRole('radio', { name: 'Tonight' }).check()
  await expect(page).toHaveURL(/\/goa\/\?show=tonight$/)
  await page.getByTestId('now-row').nth(1).getByRole('heading').getByRole('link').click()
  await expect(page).toHaveURL(/\/goa\/(place|event)\//)

  // As a phone does on the way back from a ticket page
  await page.reload()
  await expect(page.getByText('Loading', { exact: true })).toHaveCount(0) // the page has come to life
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page).toHaveURL(new URL('/goa/?show=tonight', baseURL).href)
  await expect(page.getByRole('radio', { name: 'Tonight' })).toBeChecked()
})

test('a search left for a result at once is still there on Back', async ({ page }) => {
  await page.clock.install()
  await page.goto('/goa/explore/')
  await expect(page.getByRole('heading', { level: 3, name: /, \d+ events?$/ })).toBeVisible() // the page has come to life
  // Time stands still, so the pause the address waits for never comes.
  await page.clock.pauseAt(Date.now() + 60_000)
  const search = page.getByRole('searchbox', { name: 'Search places, events, areas' })
  await search.fill('assagao')
  await page.getByRole('link', { name: 'Sample Dinner House' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Sample Dinner House' })).toBeVisible()

  // The phone's own Back: the faked clock also stands in for the page timings the app's Back button reads.
  await page.goBack()
  await expect(search).toHaveValue('assagao')
  await expect(page).toHaveURL(/\/goa\/explore\/\?q=assagao$/)
})
