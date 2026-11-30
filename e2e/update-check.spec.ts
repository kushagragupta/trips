import { execFileSync, spawn, type ChildProcess } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { expect, test } from '@playwright/test'

// The app as a phone has it: the built site with its service worker, served from a copy this test can redeploy.
test.use({ serviceWorkers: 'allow' })

let origin = ''
let site = ''
let out = ''
let server: ChildProcess | undefined

test.beforeAll(async ({}, worker) => {
  const port = 4180 + worker.parallelIndex // a server of its own, even when this file runs in several workers at once
  origin = `http://localhost:${port}`
  site = fs.mkdtempSync(path.join(os.tmpdir(), 'goa-site-'))
  out = path.join(site, 'out')
  // The build's own file times: the server validates by the second, and the redeploy below must read as newer.
  fs.cpSync('out-e2e', out, { recursive: true, preserveTimestamps: true }) // the fixture build (playwright.config.ts)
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

/** A new data build of the same site, put up the way a deploy would: the data dates move on and the build is stamped. */
function deploy(from: string, to: string) {
  const chunks = path.join(out, '_next/static/chunks')
  for (const name of fs.readdirSync(chunks)) {
    const file = path.join(chunks, name)
    const text = fs.readFileSync(file, 'utf8')
    if (text.includes(from)) fs.writeFileSync(file, text.replaceAll(from, to))
  }
  execFileSync('node', [path.resolve('scripts/precache.mjs')], { cwd: site, stdio: 'ignore' })
}

test('Check for updates shows a new build, and says plainly when there is none', async ({ page }) => {
  await page.goto(`${origin}/goa/trip/`)
  // Installed: the worker holds the site and serves this page.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
    if (!navigator.serviceWorker.controller) {
      await new Promise(done => navigator.serviceWorker.addEventListener('controllerchange', done, { once: true }))
    }
  })
  await expect(page.getByText('Places checked Mon 30 Nov')).toBeVisible()

  deploy('2026-11-30', '2026-12-02')
  await page.getByRole('button', { name: 'Check for updates' }).click()
  await expect(page.getByText('Places checked Wed 2 Dec')).toBeVisible()
  await expect(page.getByText('Events checked Wed 2 Dec')).toBeVisible()

  await page.getByRole('button', { name: 'Check for updates' }).click()
  await expect(page.getByText('No updates. You have the latest data.')).toBeVisible()
  await expect(page.getByText('Places checked Wed 2 Dec')).toBeVisible()
})
