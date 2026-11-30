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
