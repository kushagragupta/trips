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

test.describe('when a fix in Goa arrives a moment after Use my location', () => {
  test.use({ permissions: [] })

  test.beforeEach(async ({ page }) => {
    // The browser has not been asked before; the phone answers 800 ms after the request.
    await page.addInitScript(() => {
      navigator.geolocation.watchPosition = ok => {
        setTimeout(() => ok({ coords: { latitude: 15.6, longitude: 73.73 } } as GeolocationPosition), 800)
        return 1
      }
      navigator.geolocation.clearWatch = () => {}
    })
  })

  test('on Now, focus goes from the waiting line to where distances are now from', async ({ page }) => {
    await page.goto('/goa/')
    const header = page.locator('header').filter({ hasText: 'Next up' })
    await header.getByRole('button', { name: 'Use my location' }).click()
    await expect(header).toContainText('Distances from your location')
    await expect(header.getByText('Distances from your location')).toBeFocused()
  })

  test('on the map, focus goes from the waiting pill to the map that now shows the visitor', async ({ page }) => {
    // One blank tile for every request, so the map stays up without the network.
    const tile = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')
    await page.route('https://tile.openstreetmap.org/**', route => route.fulfill({ contentType: 'image/png', body: tile }))
    await page.goto('/goa/map/')
    await page.getByRole('button', { name: 'Use my location' }).click()
    await expect(page.getByRole('list', { name: 'Key' })).toContainText('You')
    await expect(page.getByRole('region', { name: /^Map\./ })).toBeFocused()
  })
})
