import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T17:00:00+05:30'))
})

test('Now keeps its mode and Show more when the visitor comes Back', async ({ page }) => {
  await page.goto('/goa/')
  const rows = page.getByTestId('now-row')
  await page.getByRole('radio', { name: 'Tonight' }).check()
  await expect(rows).toHaveCount(3)
  await page.getByRole('button', { name: 'Show 3 more' }).click()
  await expect(rows).toHaveCount(6)
  // The button is gone, so focus goes to the first row it revealed
  const fourth = rows.nth(3).getByRole('heading').getByRole('link')
  await expect(fourth).toBeFocused()

  await fourth.click()
  await expect(page).toHaveURL(/\/goa\/(place|event)\//)
  await page.goBack()
  await expect(page.getByRole('radio', { name: 'Tonight' })).toBeChecked()
  await expect(rows).toHaveCount(6)

  // Another mode starts again from three rows, and the Now tab starts from For now
  // Tomorrow is drawn with the day page's rows, under tomorrow's date (W12)
  await page.getByRole('radio', { name: 'Tomorrow' }).check()
  await expect(page.getByRole('region', { name: 'Sun 27 Dec' }).getByRole('listitem')).toHaveCount(3)
  await expect(rows).toHaveCount(0)
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Now' }).press('Enter')
  await expect(page.getByRole('radio', { name: 'For now' })).toBeChecked()
})

test('Done on a Now row moves focus to the row after it, which stays on the page', async ({ page }) => {
  await page.goto('/goa/')
  // The rows are ranked again once the position arrives, so it is waited for
  await expect(page.locator('header').filter({ hasText: 'Next up' })).toContainText('Distances from your location')
  const rows = page.getByTestId('now-row')
  const next = (await rows.nth(1).getByRole('heading').textContent())!
  await rows.first().getByRole('button', { name: 'Done' }).click()
  await expect(rows.filter({ hasText: 'Sample Sunset Point' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: next, exact: true })).toBeFocused()
})

test.describe('before the browser has been asked for location', () => {
  test.use({ permissions: [] })

  test('Near me in the address asks for location only once it is tapped', async ({ page }) => {
    // Counts the requests the page makes; none of them is answered.
    await page.addInitScript(() => {
      const w = window as unknown as { asked: number }
      w.asked = 0
      navigator.geolocation.watchPosition = () => ++w.asked
      navigator.geolocation.clearWatch = () => {}
    })
    const asked = () => page.evaluate(() => (window as unknown as { asked: number }).asked)
    await page.goto('/goa/?show=near')
    await expect(page.getByRole('radio', { name: 'Near me' })).toBeChecked()
    await expect(page.getByTestId('now-row').first()).toBeVisible()
    expect(await asked()).toBe(0)

    // Back onto it from a row's page does not ask either
    await page.getByTestId('now-row').first().getByRole('heading').getByRole('link').click()
    await expect(page).toHaveURL(/\/goa\/(place|event)\//)
    await page.goBack()
    await expect(page.getByRole('radio', { name: 'Near me' })).toBeChecked()
    expect(await asked()).toBe(0)

    // A tap does
    await page.locator('header').filter({ hasText: 'Next up' }).getByRole('button', { name: 'Use my location' }).click()
    await expect.poll(asked).toBe(1)
  })

  test('a tap on Near me asks for location', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { asked: number }
      w.asked = 0
      navigator.geolocation.watchPosition = () => ++w.asked
      navigator.geolocation.clearWatch = () => {}
    })
    await page.goto('/goa/')
    await expect(page.getByTestId('now-row').first()).toBeVisible()
    await page.getByRole('radio', { name: 'Near me' }).check()
    await expect.poll(() => page.evaluate(() => (window as unknown as { asked: number }).asked)).toBe(1)
  })
})

test.describe('after the browser was asked and gave no location', () => {
  test.use({ permissions: [] })

  test('a dismissed prompt offers Use my location again, and Near me asks again after tapping away', async ({ page }) => {
    // The visitor closes the browser's prompt each time: no answer either way, so the browser still says "prompt".
    await page.addInitScript(() => {
      const w = window as unknown as { asked: number }
      w.asked = 0
      const status = Object.assign(new EventTarget(), { state: 'prompt' })
      navigator.permissions.query = () => Promise.resolve(status as unknown as PermissionStatus)
      navigator.geolocation.watchPosition = (_ok, fail) => {
        setTimeout(() => fail?.({ code: 1, PERMISSION_DENIED: 1, message: 'User dismissed Geolocation prompt' } as GeolocationPositionError), 100)
        return ++w.asked
      }
      navigator.geolocation.clearWatch = () => {}
    })
    const asked = () => page.evaluate(() => (window as unknown as { asked: number }).asked)
    const header = page.locator('header').filter({ hasText: 'Next up' })
    await page.goto('/goa/')
    await expect(page.getByTestId('now-row').first()).toBeVisible()

    await page.getByRole('radio', { name: 'Near me' }).check()
    await expect.poll(asked).toBe(1)
    await expect(header).not.toContainText('Waiting for your location')
    await header.getByRole('button', { name: 'Use my location' }).click()
    await expect.poll(asked).toBe(2)

    await expect(header.getByRole('button', { name: 'Use my location' })).toBeVisible()
    await page.getByRole('radio', { name: 'For now' }).check()
    await page.getByRole('radio', { name: 'Near me' }).check()
    await expect.poll(asked).toBe(3)
  })

  test('a refusal says location is blocked, and still offers Use my location', async ({ page }) => {
    // Without the permission the browser reports "denied" and refuses each request at once.
    await page.goto('/goa/')
    const header = page.locator('header').filter({ hasText: 'Next up' })
    await page.getByRole('radio', { name: 'Near me' }).check()
    await expect(header).toContainText('Location is blocked for this site.')
    await expect(header.getByRole('button', { name: 'Use my location' })).toBeVisible()
  })
})
