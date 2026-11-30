'use client'
import { useEffect } from 'react'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || ''

/** Registers the service worker in production and hands it the list of files to keep for offline use. */
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
    navigator.serviceWorker
      .register(`${BASE}/sw.js`, { scope: `${BASE}/` })
      .then(async () => {
        const reg = await navigator.serviceWorker.ready
        const urls: string[] = await fetch(`${BASE}/precache.json`).then(r => r.json())
        reg.active?.postMessage({ type: 'warm', urls })
      })
      .catch(() => {})
  }, [])
  return null
}
