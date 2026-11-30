import { expect, test } from '@playwright/test'

const STAY = {
  v: 1,
  profile: { name: '', partySize: 2 },
  stays: [{ id: 's1', name: 'Villa', address: 'Assagao', lat: 15.59, lng: 73.79, from: '2026-12-20', to: '2027-01-03' }],
  flights: [],
  items: { 'sample-dinner-assagao': { booking: { at: '2026-12-26T19:00:00+05:30', partySize: 2 } } },
  theme: 'system',
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T17:00:00+05:30'))
})

test.describe('with location in Goa', () => {
  test('Now says once that distances are from the visitor', async ({ page }) => {
    await page.goto('/goa/')
    const header = page.locator('header').filter({ hasText: 'Next up' })
    await expect(header).toContainText('Distances from your location')
    await expect(page.getByTestId('now-row').first()).toContainText('about')
  })
})

test.describe('without location', () => {
  test.use({ permissions: [] })

  test('Now says once that distances are from Panjim, and rows do not repeat it', async ({ page }) => {
    await page.goto('/goa/')
    const header = page.locator('header').filter({ hasText: 'Next up' })
    await expect(header).toContainText('Distances from Panjim')
    await expect(header.getByRole('button', { name: 'Use my location' })).toBeVisible()
    await expect(page.getByTestId('now-row').first()).toContainText('about')
    await expect(page.getByTestId('now-row').filter({ hasText: 'from Panjim' })).toHaveCount(0)
  })

  test('Use my location gives way to what the location is doing, and focus goes with it', async ({ page }) => {
    await page.goto('/goa/')
    const header = page.locator('header').filter({ hasText: 'Next up' })
    await header.getByRole('button', { name: 'Use my location' }).click()
    await expect(header.getByRole('status')).toBeFocused()
  })

  test('with a stay, the booked row and its time to leave are measured from it, and Now says so', async ({ page }) => {
    await page.addInitScript(state => localStorage.setItem('goa.v1', state), JSON.stringify(STAY))
    await page.goto('/goa/')
    await expect(page.locator('header').filter({ hasText: 'Next up' })).toContainText('Distances from your stay')
    await expect(page.getByTestId('now-row').first()).toContainText('Leave by')
  })
})

test.describe('with the phone outside Goa', () => {
  test.use({ geolocation: { latitude: 19.076, longitude: 72.8777 } })

  test('Now names it and says where distances are from instead', async ({ page }) => {
    await page.goto('/goa/')
    const header = page.locator('header').filter({ hasText: 'Next up' })
    await expect(header).toContainText('Distances from Panjim')
    await expect(header).toContainText('Your phone is outside Goa')
    await page.getByRole('radio', { name: 'Near me' }).check()
    await expect(header).toContainText('Your phone is outside Goa')
  })

  test('the map names it, and the picked row says where its ride is from', async ({ page }) => {
    await page.goto('/goa/map/?focus=sample-sunset-point-vagator')
    await expect(page.getByText('Your phone is outside Goa')).toBeVisible()
    await expect(page.getByRole('region', { name: 'Picked on the map' })).toContainText('from Panjim')
  })
})
