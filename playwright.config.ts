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
    // Keep-alive: one connection per request overflows the server's backlog once several tests load pages at once.
    command: 'python3 -m http.server 4173 --directory out --protocol HTTP/1.1',
    url: 'http://localhost:4173/goa/',
    reuseExistingServer: true,
  },
})
