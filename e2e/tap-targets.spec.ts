import { expect, test, type Locator } from '@playwright/test'

/** How far a tap can land from the middle of the control and still reach it, across and down, in CSS pixels. */
async function reach(control: Locator) {
  await control.scrollIntoViewIfNeeded()
  return control.evaluate(el => {
    const box = el.getBoundingClientRect()
    const [x, y] = [box.left + box.width / 2, box.top + box.height / 2]
    const hits = (px: number, py: number) => {
      const at = document.elementFromPoint(px, py)
      return !!at && el.contains(at)
    }
    const run = (dx: number, dy: number) => {
      let n = 0
      while (n < 100 && hits(x + dx * (n + 1), y + dy * (n + 1))) n++
      return n
    }
    return { across: run(-1, 0) + run(1, 0) + 1, down: run(0, -1) + run(0, 1) + 1 }
  })
}

test('a one-letter source chip is still 44 pixels to the finger', async ({ page }) => {
  await page.goto('/goa/place/sample-dinner-assagao/')
  // The X chip is the narrowest label there is.
  await page.getByRole('link', { name: 'Reddit' }).last().evaluate(el => (el.firstChild!.nodeValue = 'X'))
  const chip = page.getByRole('link', { name: 'X', exact: true })
  const { across, down } = await reach(chip)
  expect(across).toBeGreaterThanOrEqual(44)
  expect(down).toBeGreaterThanOrEqual(44)
})

test('the map credit opens in a new tab and is 44 pixels to the finger', async ({ page }) => {
  // One blank tile for every request, so the map stays up without the network.
  const tile = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')
  await page.route('https://tile.openstreetmap.org/**', route => route.fulfill({ contentType: 'image/png', body: tile }))
  await page.goto('/goa/map/')
  const credit = page.getByRole('link', { name: 'OpenStreetMap' })
  await expect(credit).toHaveAttribute('target', '_blank')
  await expect(credit).toHaveAttribute('rel', 'noopener noreferrer')
  const { across, down } = await reach(credit)
  expect(across).toBeGreaterThanOrEqual(44)
  expect(down).toBeGreaterThanOrEqual(44)
})

test('the map credit takes no taps from the map beyond its own pill', async ({ page }) => {
  const tile = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')
  await page.route('https://tile.openstreetmap.org/**', route => route.fulfill({ contentType: 'image/png', body: tile }))
  await page.goto('/goa/map/')
  const credit = page.getByRole('link', { name: 'OpenStreetMap' })
  await expect(credit).toBeVisible()
  // A pin drawn just over the credit must still be picked: points above what is drawn there, past the few pixels any
  // pill's hit area adds (36 pixels to the eye, 44 to the finger), belong to the map.
  const stolen = await credit.evaluate(el => {
    const drawn = el.closest('.leaflet-control')!.getBoundingClientRect()
    const link = el.getBoundingClientRect()
    const x = link.left + link.width / 2
    const taken: number[] = []
    for (let up = 6; up <= 40; up++) {
      const at = document.elementFromPoint(x, drawn.top - up)
      if (at && el.contains(at)) taken.push(up)
    }
    return taken
  })
  expect(stolen).toEqual([])
})
