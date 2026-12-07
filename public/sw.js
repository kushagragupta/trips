// ponytail: one cache per build, served cache-first. The worker fetches the core itself before it takes over; the open
// app fetches the place and event pages into the same cache afterwards, in batches (src/lib/offline.ts).
// scripts/precache.mjs stamps a hash of the built files into CACHE, so any new build is a new worker.
// ponytail: a new build fetches every page again. Copy unchanged files across from the old cache if the data use matters.
const CACHE = 'goa-dev'
// What a page that cannot be had is answered with: the app's own screen, which leads back in.
const OFFLINE = new URL('goa/offline/', self.registration.scope).href

// The core the build lists, fresh from the server, and the list itself, so the app reads the list of the build it runs.
// A file that fails fails the install, and the old build stays in use.
self.addEventListener('install', event => {
  event.waitUntil(
    fetch('precache.json', { cache: 'no-cache' }).then(async res => {
      const { core } = await res.clone().json()
      const cache = await caches.open(CACHE)
      await cache.addAll(core.map(url => new Request(url, { cache: 'no-cache' })))
      await cache.put('precache.json', res)
    }),
  )
})

// A new build waits, so an open page never loses the files it was built with. It takes over once the app is closed,
// or at once when "Check for updates" asks, which then reloads the page.
self.addEventListener('message', event => {
  if (event.data?.type === 'skip') self.skipWaiting()
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return
  event.respondWith(
    caches.match(req, { cacheName: CACHE, ignoreSearch: true }).then(
      hit =>
        hit ??
        fetch(req).catch(async err => {
          // No signal and no copy: a page not fetched yet, or an address the app does not have. Only a page is answered
          // this way; a file a page asked for fails as it would, and the page deals with that.
          const page = req.mode === 'navigate' && (await caches.match(OFFLINE, { cacheName: CACHE }))
          if (page) return page
          throw err
        }),
    ),
  )
})
