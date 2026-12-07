import { haversineKm, rideMinutes, type LatLng } from './geo'
import { plannedDay } from './plan'
import type { GoaEvent, Meta, Place, Slot, Tier } from './schema'
import type { UserState } from './store'
import { addDays, dayRange, eventSpan, goaClock, goaInstant, onDay, openOn, openState, openTonight, slotAt, slotMinute, slotWindows, sunFor, tripDay } from './time'

export type Mode = 'now' | 'near' | 'tonight' | 'tomorrow'

export type Ranked = {
  id: string
  kind: 'place' | 'event'
  pinned: boolean
  score: number
  km: number
  travelMin: number
  at?: string // ISO: the booking time when pinned, the start for an event whose time is announced
  leaveBy?: string // ISO, pinned only
  planned?: true // planned or booked for the day the mode is about, and not pinned
}

const HOUR = 3_600_000
const MIN = 60_000
const WEIGHT: Record<Mode, { slot: number; km: number }> = {
  now: { slot: 40, km: 1 },
  near: { slot: 10, km: 4 },
  tonight: { slot: 40, km: 1 },
  tomorrow: { slot: 40, km: 1 },
}
const OPEN_BONUS = { open: 15, soon: 15, unknown: 5, closed: 0 }

const PLANNED = 50 // what being on the plan for the day in view is worth
const GRACE = 30 * MIN // a booking stays pinned this long after it starts
const REACH: Partial<Record<Mode, number>> = { now: 30, near: 15 } // km: the live lists hold nothing farther than this

/** The stretch of time a mode is about, as epoch ms [from, to). Bookings inside it are pinned. */
export function modeWindow(mode: Mode, now: Date, meta: Meta): { from: number; to: number } {
  const today = tripDay(now)
  const t = now.getTime()
  if (mode === 'tonight') {
    return { from: Math.max(t - GRACE, goaInstant(today, '18:00').getTime()), to: goaInstant(addDays(today, 1), '03:00').getTime() }
  }
  if (mode === 'tomorrow') return dayRange(addDays(today, 1), meta)
  return { from: t - GRACE, to: t + 3 * HOUR }
}

function placeFits(p: Place, mode: Mode, now: Date, meta: Meta): boolean {
  if (mode === 'tomorrow') return true
  if (mode === 'tonight') return p.slots.includes('dinner') || p.slots.includes('late')
  const s = slotAt(now, meta)
  return (s.current !== null && p.slots.includes(s.current)) || (s.nextInMin <= 90 && p.slots.includes(s.next))
}

/**
 * Whether a place belongs in a mode's list at this moment, before distance. For now and Near me: not one whose
 * confirmed hours show it closed and not opening within 45 minutes, and not one with unknown hours outside its slots.
 * Tonight: not one closed for the rest of the night. Never on a weekday it does not operate. Tomorrow is `goodOn`'s.
 */
export function placeShows(p: Place, mode: Mode, now: Date, meta: Meta): boolean {
  if (mode === 'tomorrow') return openOn(p, addDays(tripDay(now), 1))
  if (mode === 'tonight') return openTonight(p, now)
  if (!openOn(p, tripDay(now))) return false
  return p.hours ? openState(p.hours, now) !== 'closed' : placeFits(p, mode, now, meta)
}

function eventFits(e: GoaEvent, mode: Mode, now: Date, meta: Meta): boolean {
  const { start, end } = eventSpan(e)
  const t = now.getTime()
  if (end <= t) return false
  // With no time announced it is never "starting soon": it joins the live lists once the evening it counts toward has begun.
  if (mode === 'now' || mode === 'near') return e.timeTba ? start <= t : start - t <= 6 * HOUR
  if (mode === 'tomorrow') return onDay(e, addDays(tripDay(now), 1), meta)
  const w = modeWindow(mode, now, meta)
  return start < w.to && end > Math.max(t, w.from) // overlaps what is left of the window; the pin grace does not apply
}

export function rankNow(input: {
  now: Date; pos: LatLng; mode: Mode
  places: Place[]; events: GoaEvent[]; state: UserState; meta: Meta
}): Ranked[] {
  const { now, pos, mode, state, meta } = input
  const weight = WEIGHT[mode]
  const pin = modeWindow(mode, now, meta)
  const live = mode === 'now' || mode === 'near'
  const t = now.getTime()
  const day = mode === 'tomorrow' ? addDays(tripDay(now), 1) : tripDay(now) // the day the mode is about
  const pinned: Ranked[] = []
  const scored: (Ranked & { signal: number })[] = []

  const consider = (
    id: string, kind: Ranked['kind'], where: LatLng,
    // `hidden`: not for this list, unless it is on the plan. `over`: not for any list.
    fact: { fits: boolean; tier: Tier; open: number; signal: number; hidden: boolean; over?: boolean; start?: string },
  ) => {
    const mine = state.items[id] ?? {}
    if (mine.done) return
    const km = haversineKm(pos, where)
    const mins = rideMinutes(km)
    const bookedAt = mine.booking ? Date.parse(mine.booking.at) : NaN
    if (bookedAt >= pin.from && bookedAt < pin.to) {
      const leaveBy = new Date(bookedAt - (mins + 10) * MIN).toISOString()
      pinned.push({ id, kind, pinned: true, score: 0, km, travelMin: mins, at: mine.booking!.at, leaveBy })
      return
    }
    // The plan is the visitor's own choice, not a suggestion: what is planned for this day is listed whether or not it
    // suits the hour, and what is planned for another day waits for that day.
    const on = plannedDay(mine)
    if (on ? on !== day || fact.over : fact.hidden || km > (REACH[mode] ?? Infinity)) return
    const score =
      (fact.fits ? weight.slot : 0) + (mine.saved ? 30 : 0) + (fact.tier === 1 ? 20 : fact.tier === 2 ? 10 : 0) +
      fact.open - Math.min(km, 30) * weight.km + (on ? PLANNED : 0)
    scored.push({ id, kind, pinned: false, score, km, travelMin: mins, at: fact.start, signal: fact.signal, ...(on && { planned: true as const }) })
  }

  for (const p of input.places) {
    consider(p.id, 'place', p, {
      fits: placeFits(p, mode, now, meta), tier: p.tier, signal: p.signal.score, hidden: !placeShows(p, mode, now, meta),
      open: live ? OPEN_BONUS[openState(p.hours, now)] : 0,
    })
  }
  for (const e of input.events) {
    if (e.status === 'cancelled') continue // never pinned or ranked, even when booked
    const fits = eventFits(e, mode, now, meta)
    consider(e.id, 'event', e, {
      fits, tier: e.tier, signal: 0, start: e.timeTba ? undefined : e.start, over: eventSpan(e).end <= t,
      hidden: !fits || e.status === 'sold-out', // a booked sold-out event is still pinned: they hold a ticket
      open: live && !e.timeTba && Date.parse(e.start) - t <= 45 * MIN ? 15 : 0,
    })
  }

  pinned.sort((a, b) => a.at!.localeCompare(b.at!))
  scored.sort((a, b) => b.score - a.score || b.signal - a.signal || a.id.localeCompare(b.id))
  return [...pinned, ...scored.map(({ signal: _signal, ...r }) => r)]
}

/**
 * The time a place's row leads with and its pin on the arc: when one of its slots comes round in the next 90 minutes
 * (a sunset spot at sunset, anything else as its slot begins), unless its hours or its open days say it is shut then.
 */
export function slotTime(p: Place, now: Date, meta: Meta): { at: string; slot: Slot } | null {
  const day = tripDay(now)
  if (!openOn(p, day)) return null
  const c = goaClock(now)
  const m = c.date === day ? c.minutes : c.minutes + 1440 // 00:00 to 02:59 belongs to the evening before
  const { sunset } = sunFor(day, meta)
  const midnight = goaInstant(day, '00:00').getTime()
  for (const [slot] of slotWindows(sunset)) {
    const min = slotMinute(slot, sunset)
    if (!p.slots.includes(slot) || min < m || min - m > 90) continue
    const at = new Date(midnight + min * MIN)
    if (openState(p.hours, at) !== 'closed') return { at: at.toISOString(), slot }
  }
  return null
}

export type Ahead = { id: string; kind: 'place' | 'event'; tier: Tier; at?: string }

/** What to book before the trip: ticketed events and book-ahead places, most important first. */
export function bookAhead(places: Place[], events: GoaEvent[], state: UserState): Ahead[] {
  const open = (id: string) => !state.items[id]?.booking && !state.items[id]?.done
  const rows: Ahead[] = [
    ...events
      .filter(e => e.ticketUrl && e.status !== 'cancelled' && e.status !== 'sold-out' && open(e.id))
      .map(e => ({ id: e.id, kind: 'event' as const, tier: e.tier, at: e.start })),
    ...places.filter(p => p.bookAhead && open(p.id)).map(p => ({ id: p.id, kind: 'place' as const, tier: p.tier })),
  ]
  return rows.sort((a, b) => a.tier - b.tier || (a.at ?? '9').localeCompare(b.at ?? '9') || a.id.localeCompare(b.id))
}
