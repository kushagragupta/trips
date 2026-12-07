'use client'
import { useEffect } from 'react'
import { offline, warm, type Precache } from '@/lib/offline'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || ''

/**
 * Registers the service worker in production. The worker keeps the core itself; this then fetches the place and event
 * pages into its cache in the background, on every open, whenever signal returns and when Trip's Try again is tapped,
 * until all of them are held.
 */
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
    let busy = false
    const run = async () => {
      if (busy) return
      busy = true
      try {
        const reg = await navigator.serviceWorker.ready
        // A newer build is on its way in. Its pages do not belong in this build's cache, and it will fetch its own.
        if (reg.waiting || reg.installing) return
        // Answered by the worker from its own cache, so the list is the list of the build this page runs.
        const list: Precache = await fetch(`${BASE}/precache.json`).then(r => r.json())
        const cache = await caches.open(list.cache)
        await warm({
          rest: list.rest,
          cache: { keys: () => cache.keys(), addAll: urls => cache.addAll(urls.map(url => new Request(url, { cache: 'no-cache' }))) },
          say: offline.set,
        })
      } catch {
        // No list or no cache storage: nothing is claimed, and the next open tries again.
      } finally {
        busy = false
      }
    }
    offline.retry = run
    navigator.serviceWorker.register(`${BASE}/sw.js`, { scope: `${BASE}/` }).then(run, () => {})
    window.addEventListener('online', run)
    return () => window.removeEventListener('online', run)
  }, [])
  return null
}
