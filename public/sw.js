// ponytail: cache-first for same-origin GETs with a background refresh, plus a warm-up list sent by the page.
// No per-file versioning: bump CACHE to drop everything. Swap in a precaching library if finer control is needed.
const CACHE = 'goa-v1'

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', event => {
  if (event.data?.type !== 'warm') return
  event.waitUntil(
    caches.open(CACHE).then(async cache => {
      for (const url of event.data.urls) {
        if (!(await cache.match(url))) await cache.add(url).catch(() => {})
      }
    }),
  )
})

self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return
  event.respondWith(
    caches.open(CACHE).then(async cache => {
      const hit = await cache.match(req, { ignoreSearch: true })
      const fresh = fetch(req)
        .then(res => {
          if (res.ok) cache.put(req, res.clone())
          return res
        })
        .catch(() => hit ?? Response.error())
      if (hit) event.waitUntil(fresh.then(() => undefined))
      return hit ?? fresh
    }),
  )
})
