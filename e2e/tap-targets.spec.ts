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

test('the day planner’s controls are 44 pixels to the finger', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T17:00:00+05:30'))
  await page.addInitScript(() => {
    const items = { 'sample-sunset-point-vagator': { saved: true, day: '2026-12-27' }, 'sample-cocktail-bar-anjuna': { saved: true } }
    if (!localStorage.getItem('goa.v1')) localStorage.setItem('goa.v1', JSON.stringify({ v: 1, profile: { name: '', partySize: 2 }, stays: [], flights: [], items, theme: 'system' }))
  })
  // These controls sit under lines of text, at a fraction of a pixel, where whole-pixel steps would lose one at each
  // edge of a target that is 44 exactly. So the edges are found in eighths, and the size is read to the nearest pixel.
  const fits = async (control: Locator, what: string) => {
    const { across, down } = await control.evaluate(el => {
      el.scrollIntoView({ block: 'center' }) // clear of the pinned strip and the tab bar
      const box = el.getBoundingClientRect()
      const [x, y] = [box.left + box.width / 2, box.top + box.height / 2]
      const run = (dx: number, dy: number) => {
        let n = 0
        for (; n < 800; n++) {
          const at = document.elementFromPoint(x + (dx * (n + 1)) / 8, y + (dy * (n + 1)) / 8)
          if (!at || !el.contains(at)) break
        }
        return n / 8
      }
      return { across: Math.round(run(-1, 0) + run(1, 0)), down: Math.round(run(0, -1) + run(0, 1)) }
    })
    expect(across, `${what}, across`).toBeGreaterThanOrEqual(44)
    expect(down, `${what}, down`).toBeGreaterThanOrEqual(44)
  }

  await page.goto('/goa/')
  await fits(page.locator('main header').getByRole('link', { name: 'Sat 26 Dec' }), 'the date on Now')

  await page.goto('/goa/day/2026-12-27/')
  const row = page.getByTestId('plan-row')
  await fits(page.getByTestId('day-strip').getByRole('link', { name: 'Mon 28 Dec', exact: true }), 'a day in the strip')
  await fits(row.getByRole('link', { name: 'Directions' }), 'a plan row’s action')
  await fits(row.getByRole('button', { name: 'Change day' }), 'Change day')
  await fits(row.locator('label').filter({ has: page.getByRole('checkbox') }), 'the done box')
  await fits(page.getByRole('button', { name: 'Add to this day' }).first(), 'Add to this day')
  await fits(page.getByRole('combobox', { name: 'Category' }), 'the category filter')

  await row.getByRole('button', { name: 'Change day' }).click()
  const sheet = page.getByRole('dialog', { name: 'Which day?' })
  await fits(sheet.getByRole('button', { name: 'Thu 31 Dec', exact: true }), 'a day in the sheet')
  await fits(sheet.getByRole('button', { name: 'No day' }), 'No day')
  await sheet.getByRole('button', { name: 'Cancel' }).click()

  await page.goto('/goa/place/sample-sunset-point-vagator/')
  await fits(page.getByRole('link', { name: 'Planned for Sun 27 Dec' }), 'the planned day on a place page')

  await page.goto('/goa/saved/?view=day')
  await fits(page.getByRole('heading', { level: 2, name: 'Sun 27 Dec' }).getByRole('link'), 'a day heading on Saved')
  await fits(page.getByRole('button', { name: 'Plan for a day' }), 'Plan for a day on a saved row')
})
