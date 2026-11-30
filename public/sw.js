// ponytail: one cache per build, filled whole before its worker takes over, then served cache-first.
// scripts/precache.mjs stamps a hash of the built files into CACHE, so any new build is a new worker.
const CACHE = 'goa-dev'

// Every file the build lists, fresh from the server. One that fails fails the install, and the old build stays in use.
self.addEventListener('install', event => {
  event.waitUntil(
    fetch('precache.json', { cache: 'no-cache' })
      .then(res => res.json())
      .then(urls => caches.open(CACHE).then(cache => cache.addAll(urls.map(url => new Request(url, { cache: 'no-cache' }))))),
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
  event.respondWith(caches.match(req, { cacheName: CACHE, ignoreSearch: true }).then(hit => hit ?? fetch(req)))
})
