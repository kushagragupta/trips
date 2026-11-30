'use client'
import { useEffect, useState } from 'react'
import { PANJIM, inGoa, type LatLng } from './geo'
import { currentStay, type UserState } from './store'
import { tripDay } from './time'

export type Where = { pos: LatLng; source: 'gps' | 'stay' | 'panjim' }

/** The current instant, refreshed each minute. Null until mounted, so the first frame matches the static HTML. */
export function useClock(): Date | null {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    // The one deliberate set-on-mount: the server frame has no clock, the first client frame gets one.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])
  return now
}

/** True once the browser has refused location for this site. Only read after the visitor has asked for it. */
export function useLocationBlocked(asking: boolean) {
  const [blocked, setBlocked] = useState(false)
  useEffect(() => {
    if (!asking) return
    let live = true
    navigator.permissions?.query({ name: 'geolocation' }).then(p => {
      const read = () => live && setBlocked(p.state === 'denied')
      read()
      p.onchange = read
    }, () => {})
    return () => {
      live = false
    }
  }, [asking])
  return blocked
}

/**
 * Position for ranking: GPS when it is inside Goa, else the current stay, else Panjim.
 * Location is only requested once `ask` is true, or silently when permission was granted before.
 */
export function useWhere(state: UserState, now: Date | null, ask: boolean): Where {
  const [gps, setGps] = useState<LatLng | null>(null)
  useEffect(() => {
    if (!('geolocation' in navigator)) return
    let live = true
    let watch: number | undefined
    const start = () => {
      if (!live) return
      watch = navigator.geolocation.watchPosition(
        p => setGps({ lat: p.coords.latitude, lng: p.coords.longitude }),
        () => setGps(null),
        { maximumAge: 120_000, timeout: 15_000 },
      )
    }
    if (ask) start()
    else navigator.permissions?.query({ name: 'geolocation' }).then(p => p.state === 'granted' && start(), () => {})
    return () => {
      live = false
      if (watch !== undefined) navigator.geolocation.clearWatch(watch)
    }
  }, [ask])

  if (gps && inGoa(gps)) return { pos: gps, source: 'gps' }
  const stay = now ? currentStay(state, tripDay(now)) : undefined
  if (stay?.lat !== undefined && stay.lng !== undefined) return { pos: { lat: stay.lat, lng: stay.lng }, source: 'stay' }
  return { pos: PANJIM, source: 'panjim' }
}
