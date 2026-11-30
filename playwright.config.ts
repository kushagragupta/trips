import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  use: {
    baseURL: 'http://localhost:4173',
    viewport: { width: 390, height: 844 },
    timezoneId: 'America/New_York', // on purpose: the app must keep Goa time anyway
    geolocation: { latitude: 15.6, longitude: 73.73 },
    permissions: ['geolocation'],
    serviceWorkers: 'block',
  },
  webServer: {
    // The tests drive the sample fixture, never the shipped data: next.config.ts reads GOA_DATA and GOA_OUT, so this
    // builds the fixture into out-e2e and leaves out/ alone. Not reused: a server already on 4173 may hold the real build.
    // Keep-alive: one connection per request overflows the server's backlog once several tests load pages at once.
    command: 'pnpm exec next build && node scripts/precache.mjs && python3 -m http.server 4173 --directory out-e2e --protocol HTTP/1.1',
    env: { GOA_DATA: './scripts/fixtures', GOA_OUT: 'out-e2e' },
    url: 'http://localhost:4173/goa/',
    reuseExistingServer: false,
    timeout: 300_000,
  },
})
