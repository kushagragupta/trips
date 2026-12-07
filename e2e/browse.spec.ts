import { expect, test } from '@playwright/test'

const SAT_NOON = new Date('2026-12-26T12:00:00+05:30')

test('search answers in four groups: places, events, lists, guides (W22)', async ({ page }) => {
  await page.goto('/goa/explore/')
  const search = page.getByRole('searchbox')
  await search.fill('sample')
  await expect(page.getByRole('region', { name: /^Places \d+$/ })).toBeVisible()
  const groups = await page.getByRole('heading', { level: 2 }).allTextContents()
  expect(groups.map(g => g.replace(/ \d+$/, ''))).toEqual(['Places', 'Events', 'Lists', 'Guides'])

  await search.fill('award')
  await expect(page.getByRole('region', { name: 'Lists 1' }).getByRole('link', { name: 'Sample award list' })).toBeVisible()
  await expect(page.getByRole('region', { name: /^Places/ })).toHaveCount(0)

  await search.fill('research fills')
  await page.getByRole('region', { name: 'Guides 1' }).getByRole('link', { name: 'Getting around' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Getting around' })).toBeVisible()
})

test('a search that finds nothing says so for all four', async ({ page }) => {
  await page.goto('/goa/explore/?q=zzzz')
  await expect(page.getByText('No place, event, list or guide matches')).toBeVisible()
})

test('Open now says how many places it left out for want of hours (W28)', async ({ page }) => {
  await page.clock.setFixedTime(SAT_NOON)
  await page.goto('/goa/explore/beach/')
  await page.getByRole('button', { name: 'Open now' }).click()
  await expect(page.getByRole('heading', { name: '1 of 2 places' })).toBeVisible()
  await expect(page.getByText('1 more not shown: hours not confirmed.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Sample Beach Shack' })).toBeVisible()

  // With nothing left to list, the reason is still given.
  await page.goto('/goa/explore/daytrip/?open=1')
  await expect(page.getByText('No places match these filters. 1 more not shown: hours not confirmed.')).toBeVisible()
})

test('a price cap says how many places it left out for want of a price (W28)', async ({ page }) => {
  await page.goto('/goa/explore/beach/?price=2')
  await expect(page.getByText('1 more not shown: no price recorded.')).toBeVisible()
})

test('a guide links into the app: its days and its places (W25)', async ({ page }) => {
  await page.goto('/goa/guides/getting-around/')
  const inApp = page.getByRole('region', { name: 'In the app' })
  await expect(inApp.getByRole('link', { name: 'Sample Waterfall Day Trip' })).toHaveAttribute('href', /\/goa\/place\/sample-waterfall-day-trip\/$/)
  await inApp.getByRole('link', { name: 'Plan Sat 26 Dec' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Sat 26 Dec' })).toBeVisible()
})

test("a guide's link label is shown whole (W25)", async ({ page }) => {
  await page.goto('/goa/guides/getting-around/')
  const link = page.getByRole('link', { name: 'Sample Cabs on Google Play' })
  await expect(link).toBeVisible()
  expect(await link.evaluate(el => getComputedStyle(el).textOverflow)).not.toBe('ellipsis')
  expect(await link.evaluate(el => getComputedStyle(el).whiteSpace)).toBe('normal')
})

test('a ranked list leads each row with its rank (W27)', async ({ page }) => {
  await page.goto('/goa/lists/sample-award-list/')
  const rows = page.getByRole('listitem')
  await expect(rows.filter({ hasText: 'Sample Dinner House' })).toContainText('Rank 4')
  await expect(rows.filter({ hasText: 'Sample Cocktail Bar' })).toContainText('Rank 17')
  await expect(page.getByRole('heading', { name: "2 places, with the source's rank" })).toBeVisible()
})

test('the Cab block offers the cab apps the guide links to (W17)', async ({ page }) => {
  await page.goto('/goa/guides/getting-around/?to=sample-sunset-point-vagator')
  const apps = page.getByRole('list', { name: 'Cab apps' })
  await expect(apps.getByRole('link', { name: 'Sample Cabs on the App Store' })).toHaveAttribute('href', /^https:\/\/apps\.apple\.com\//)
  await expect(apps.getByRole('link', { name: 'Sample Cabs on Google Play' })).toHaveAttribute('href', /^https:\/\/play\.google\.com\//)
})

test('the map says what a Must-do pin looks like (W23)', async ({ page }) => {
  await page.clock.setFixedTime(SAT_NOON)
  await page.goto('/goa/map/')
  await expect(page.getByRole('list', { name: 'Key' })).toContainText('Must-do')
})
