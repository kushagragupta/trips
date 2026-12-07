import { spawn, type ChildProcess } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { expect, test } from '@playwright/test'

// The app as a phone has it: the built site with its service worker, from a copy this test can take a page out of.
test.use({ serviceWorkers: 'allow' })

let origin = ''
let site = ''
let out = ''
let server: ChildProcess | undefined

test.beforeAll(async ({}, worker) => {
  const port = 4160 + worker.parallelIndex
  origin = `http://localhost:${port}`
  site = fs.mkdtempSync(path.join(os.tmpdir(), 'goa-offline-'))
  out = path.join(site, 'out')
  fs.cpSync('out-e2e', out, { recursive: true, preserveTimestamps: true })
  server = spawn('python3', ['-m', 'http.server', String(port), '--directory', out, '--protocol', 'HTTP/1.1'], { stdio: 'ignore' })
  for (let i = 0; i < 100; i++) {
    const up = await fetch(`http://127.0.0.1:${port}/goa/`).then(r => r.ok, () => false)
    if (up) return
    await new Promise(r => setTimeout(r, 100))
  }
  throw new Error('the copy of the site did not start')
})

test.afterAll(() => {
  server?.kill()
  if (site) fs.rmSync(site, { recursive: true, force: true })
})

test('the first open reaches "Ready for offline use", and every page then opens with no signal (W26)', async ({ page, context }) => {
  await page.goto(`${origin}/goa/trip/`)
  // The count is shown while the pages come in, or the copy is already whole.
  await expect(page.getByText(/Saving for offline use: \d+ of 10 pages\.|Ready for offline use\./)).toBeVisible()
  await expect(page.getByText('Ready for offline use.')).toBeVisible()

  await context.setOffline(true)
  for (const [address, title] of [['/goa/', 'Next up'], ['/goa/place/sample-waterfall-day-trip/', 'Sample Waterfall Day Trip'], ['/goa/event/sample-nye-party-vagator/', "Sample New Year's Eve Party"], ['/goa/day/2027-01-03/', 'Sun 3 Jan']]) {
    await page.goto(origin + address)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  }
  // Reopened with no signal, Trip still says the copy is whole.
  await page.goto(`${origin}/goa/trip/`)
  await expect(page.getByText('Ready for offline use.')).toBeVisible()
})

test('pages are fetched after the core, a failed batch is retried on the next open, and offline the app answers for itself (W26)', async ({ page, context }) => {
  // One place page is missing from the server, as when the signal drops part way: its batch fails.
  const lost = path.join(out, 'goa/place/sample-night-market-anjuna')
  fs.renameSync(lost, `${lost}.away`)

  await page.goto(`${origin}/goa/trip/`)
  // The batch is tried three times over seven seconds before the copy is called paused, and then the way on is a tap away.
  await expect(page.getByText(/Offline copy paused at \d+ of 10 pages\. Tap Try again when you have signal\./)).toBeVisible({ timeout: 20_000 })
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()

  await context.setOffline(true)
  // The core is held: every screen but the pages.
  for (const [address, title] of [['/goa/explore/', 'Explore'], ['/goa/saved/', 'Saved'], ['/goa/day/2026-12-26/', 'Sat 26 Dec'], ['/goa/guides/getting-around/', 'Getting around'], ['/goa/lists/sample-award-list/', 'Sample award list']]) {
    await page.goto(origin + address)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  }
  // A page not fetched yet, and an address the app never had: the app's own page, with the ways back in.
  for (const address of ['/goa/place/sample-night-market-anjuna/', '/goa/nowhere/']) {
    await page.goto(origin + address)
    await expect(page.getByRole('heading', { level: 1, name: 'This page is not on this phone yet' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  }
  await page.getByRole('link', { name: 'Explore', exact: true }).first().click()
  await expect(page.getByRole('heading', { level: 1, name: 'Explore' })).toBeVisible()

  // Signal returns and the app is opened again: the batch that failed is fetched.
  fs.renameSync(`${lost}.away`, lost)
  await context.setOffline(false)
  await page.goto(`${origin}/goa/trip/`)
  await expect(page.getByText('Ready for offline use.')).toBeVisible()

  await context.setOffline(true)
  await page.goto(`${origin}/goa/place/sample-night-market-anjuna/`)
  await expect(page.getByRole('heading', { level: 1, name: 'Sample Night Market' })).toBeVisible()
  await page.goto(`${origin}/goa/event/sample-gig-anjuna-dec-26/`)
  await expect(page.getByRole('heading', { level: 1, name: 'Sample Live Gig' })).toBeVisible()
})
