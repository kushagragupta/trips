'use client'
import { useEffect, useState } from 'react'
import { PANJIM, inGoa, type LatLng } from './geo'
import { stayAt, type UserState } from './store'

/**
 * `away`: the phone has a fix, but outside Goa, so the stay or Panjim stands in for it. `refused`: the browser answered
 * the latest ask with an error (the prompt dismissed or refused, or no fix), so it can be asked again.
 */
export type Where = { pos: LatLng; source: 'gps' | 'stay' | 'panjim'; away?: boolean; refused?: boolean }

/** The current instant, refreshed each minute. Null until mounted, so the first frame matches the static HTML. */
export function useClock(): Date | null {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    // The one deliberate set-on-mount: the server frame has no clock, the first client frame gets one.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date())
    return everyMinute(() => setNow(new Date()))
  }, [])
  return now
}

/** Calls `tick` as each minute turns, until the returned stop is called. Timed afresh each minute, so it never drifts. */
export function everyMinute(tick: () => void): () => void {
  let id: ReturnType<typeof setTimeout>
  const next = () => {
    id = setTimeout(() => {
      tick()
      next()
    }, 60_000 - (Date.now() % 60_000))
  }
  next()
  return () => clearTimeout(id)
}

/** Reports whether the browser refuses location for this site, now and on each change, until the returned stop is called. */
export function watchBlocked(report: (blocked: boolean) => void): () => void {
  let live = true
  let status: PermissionStatus | undefined
  const read = () => status && report(status.state === 'denied')
  navigator.permissions?.query({ name: 'geolocation' }).then(p => {
    if (!live) return
    status = p
    read()
    p.addEventListener('change', read)
  }, () => {})
  return () => {
    live = false
    status?.removeEventListener('change', read)
  }
}

/** True once the browser has refused location for this site. Only read after the visitor has asked for it. */
export function useLocationBlocked(asking: boolean) {
  const [blocked, setBlocked] = useState(false)
  useEffect(() => (asking ? watchBlocked(setBlocked) : undefined), [asking])
  return blocked
}

/**
 * Position for ranking: GPS when it is inside Goa, else the current stay, else Panjim.
 * `ask` counts the visitor's asks: location is requested afresh on each, and before the first only silently, when
 * permission was granted before.
 */
export function useWhere(state: UserState, now: Date | null, ask: number): Where {
  const [gps, setGps] = useState<LatLng | null>(null)
  const [failed, setFailed] = useState(0) // the ask the browser last answered with an error
  useEffect(() => {
    if (!('geolocation' in navigator)) return
    let live = true
    let watch: number | undefined
    const start = () => {
      if (!live) return
      watch = navigator.geolocation.watchPosition(
        p => setGps({ lat: p.coords.latitude, lng: p.coords.longitude }),
        () => {
          setGps(null)
          setFailed(ask)
        },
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
  const away = !!gps
  const refused = ask > 0 && failed === ask
  const stay = now ? stayAt(state, now) : undefined // on a changeover day the stay being left is in use until noon
  if (stay?.lat !== undefined && stay.lng !== undefined) return { pos: { lat: stay.lat, lng: stay.lng }, source: 'stay', away, refused }
  return { pos: PANJIM, source: 'panjim', away, refused }
}
