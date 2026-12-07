import { haversineKm, rideMinutes, type LatLng } from './geo'
import { goodOn, plannedDay, slotOn } from './plan'
import type { GoaEvent, Meta, Place, Slot, Tier } from './schema'
import type { Flight, UserState } from './store'
import { addDays, dayMinute, dayRange, eventSpan, goaInstant, onDay, openOn, openState, openTonight, slotAt, slotMinute, slotWindows, sunFor, tripDay } from './time'

export type Mode = 'now' | 'near' | 'tonight' | 'tomorrow'

export type Ranked = {
  id: string
  kind: 'place' | 'event'
  pinned: boolean
  score: number
  km: number
  travelMin: number
  at?: string // ISO: the booking time when pinned, the start for an event whose time is announced, a Tomorrow place's slot
  slot?: Slot // Tomorrow's places only: the first of its slots it is open for, which `at` is the time of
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

/** The stretch of time a mode is about, as epoch ms [from, to). Bookings inside it are pinned; Tonight also pins what is booked for earlier today and still to come. */
export function modeWindow(mode: Mode, now: Date, meta: Meta): { from: number; to: number } {
  const today = tripDay(now)
  const t = now.getTime()
  if (mode === 'tonight') {
    return { from: Math.max(t - GRACE, goaInstant(today, '18:00').getTime()), to: goaInstant(addDays(today, 1), '03:00').getTime() }
  }
  if (mode === 'tomorrow') return dayRange(addDays(today, 1), meta)
  return { from: t - GRACE, to: t + 3 * HOUR }
}

const DINNER_ENDS = slotWindows(0).find(([slot]) => slot === 'dinner')![2]

/**
 * How well a place suits the moment a mode is about: 1, 0, or a half in For now and Near me for a place that is only
 * for a slot in its last hour while the next is coming up. At 9:30 pm the night leads, not one more dinner table.
 */
function placeFits(p: Place, mode: Mode, now: Date, meta: Meta): number {
  if (mode === 'tomorrow') return 1
  // Tonight is dinner and late, and dinner only while it lasts: at 2 am a dinner place is not what is left of the night.
  if (mode === 'tonight') return p.slots.includes('late') || (p.slots.includes('dinner') && dayMinute(now) < DINNER_ENDS) ? 1 : 0
  const s = slotAt(now, meta)
  const coming = s.nextInMin <= 90
  if (coming && p.slots.includes(s.next)) return 1
  if (s.current === null || !p.slots.includes(s.current)) return 0
  const ends = slotWindows(sunFor(tripDay(now), meta).sunset).find(([slot]) => slot === s.current)![2]
  return coming && ends - dayMinute(now) <= 60 ? 0.5 : 1
}

/** Tomorrow has nothing to show once the last trip day has begun. */
export const tripEndsToday = (now: Date, meta: Meta) => tripDay(now) >= meta.window.end

/**
 * Whether a place belongs in a mode's list at this moment, before distance. For now and Near me: not one whose
 * confirmed hours show it closed and not opening within 45 minutes, and not one with unknown hours outside its slots.
 * Tonight: not one closed for the rest of the night. Never on a weekday it does not operate. Tomorrow asks `goodOn`.
 */
export function placeShows(p: Place, mode: Exclude<Mode, 'tomorrow'>, now: Date, meta: Meta): boolean {
  if (mode === 'tonight') return openTonight(p, now)
  if (!openOn(p, tripDay(now))) return false
  return p.hours ? openState(p.hours, now) !== 'closed' : placeFits(p, mode, now, meta) > 0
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
  const about = modeWindow(mode, now, meta)
  // Tonight's events begin at 18:00, but a booking later today is pinned there whatever its hour: a 5:30 pm table keeps its time to leave.
  const pin = mode === 'tonight' ? { from: now.getTime() - GRACE, to: about.to } : about
  const live = mode === 'now' || mode === 'near'
  const t = now.getTime()
  const day = mode === 'tomorrow' ? addDays(tripDay(now), 1) : tripDay(now) // the day the mode is about
  if (mode === 'tomorrow' && tripEndsToday(now, meta)) return []
  // Tomorrow is the day page's list for that day: what is good on it, read at its hours, with its plan and its events.
  const good = mode === 'tomorrow' && new Set(Object.values(goodOn(day, { places: input.places, items: state.items, meta, from: pos })).flat().map(g => g.place.id))
  const pinned: Scored[] = []
  const scored: Scored[] = []

  const consider = (
    id: string, kind: Ranked['kind'], where: LatLng,
    // `hidden`: not for this list, unless it is on the plan. `over`: not for any list. `draw`: an event on in the mode's
    // window. `sun`: a place for the sunset, 2 when it is tagged for the view.
    fact: { fits: number; tier: Tier; open: number; signal: number; cat: string; hidden: boolean; over?: boolean; start?: string; slot?: Slot; draw?: boolean; sun?: number },
  ) => {
    const mine = state.items[id] ?? {}
    if (mine.done) return
    const km = haversineKm(pos, where)
    const mins = rideMinutes(km)
    const bookedAt = mine.booking ? Date.parse(mine.booking.at) : NaN
    if (bookedAt >= pin.from && bookedAt < pin.to) {
      const leaveBy = new Date(bookedAt - (mins + 10) * MIN).toISOString()
      pinned.push({ id, kind, pinned: true, score: 0, km, travelMin: mins, at: mine.booking!.at, leaveBy, signal: 0, cat: fact.cat })
      return
    }
    // The plan is the visitor's own choice, not a suggestion: what is planned for this day is listed whether or not it
    // suits the hour, and what is planned for another day waits for that day.
    const on = plannedDay(mine)
    if (on ? on !== day || fact.over : fact.hidden || km > (REACH[mode] ?? Infinity)) return
    const score =
      fact.fits * weight.slot + (mine.saved ? 30 : 0) + (fact.tier === 1 ? 20 : fact.tier === 2 ? 10 : 0) +
      fact.open - Math.min(km, 30) * weight.km + (on ? PLANNED : 0)
    scored.push({
      id, kind, pinned: false, score, km, travelMin: mins, at: fact.start, ...(fact.slot && { slot: fact.slot }), ...(on && { planned: true as const }),
      signal: fact.signal, cat: fact.cat, draw: fact.draw && km <= 15, sun: km <= 12 ? fact.sun : undefined,
    })
  }

  for (const p of input.places) {
    const then = mode === 'tomorrow' ? slotOn(p, day, meta) : undefined
    consider(p.id, 'place', p, {
      fits: placeFits(p, mode, now, meta), tier: p.tier, signal: p.signal.score, cat: p.category,
      hidden: good ? !good.has(p.id) : mode !== 'tomorrow' && !placeShows(p, mode, now, meta),
      start: then && new Date(then.at).toISOString(), slot: then?.slot,
      sun: p.slots.includes('sunset') ? (p.tags.includes('sunset-view') ? 2 : 1) : undefined,
      open: live ? OPEN_BONUS[openState(p.hours, now)] : 0,
    })
  }
  for (const e of input.events) {
    if (e.status === 'cancelled') continue // never pinned or ranked, even when booked
    const fits = eventFits(e, mode, now, meta)
    const span = eventSpan(e)
    consider(e.id, 'event', e, {
      fits: fits ? 1 : 0, tier: e.tier, signal: 0, cat: 'event', start: e.timeTba ? undefined : e.start, over: span.end <= t,
      draw: fits && !e.timeTba && span.start < pin.to, // on now, or starting before the mode's window ends
      hidden: !fits || e.status === 'sold-out', // a booked sold-out event is still pinned: they hold a ticket
      open: live && !e.timeTba && Date.parse(e.start) - t <= 45 * MIN ? 15 : 0,
    })
  }

  pinned.sort((a, b) => a.at!.localeCompare(b.at!))
  scored.sort((a, b) => b.score - a.score || b.signal - a.signal || a.id.localeCompare(b.id))
  // From 90 minutes before sunset until it, the live lists offer somewhere to watch it from, and inside 45 minutes it
  // leads. The sun will not wait for a ride, so the best one is found with Near me's weight on distance in For now too.
  const toSunset = live ? sunFor(day, meta).sunset - dayMinute(now) : 0
  const pull = (r: Scored) => r.score - (WEIGHT.near.km - weight.km) * r.km
  const best = (view: number) => scored.filter(r => r.sun === view).sort((a, b) => pull(b) - pull(a))[0]
  const sun = toSunset > 0 && toSunset <= 90 ? (best(2) ?? best(1)) : undefined
  return [...pinned, ...mixed(pinned, scored, sun, toSunset <= 45)].map(({ signal: _signal, cat: _cat, draw: _draw, sun: _sun, ...r }) => r)
}

type Scored = Ranked & { signal: number; cat: string; draw?: boolean; sun?: number }

/**
 * The scored rows with the first three of the whole list mixed: at most two of one category (events are one), the
 * sunset place `sun` when there is one, and at least one event when one within 15 km is on in the mode's window.
 * Pinned rows count toward the three and stay put, and a planned row never gives way.
 */
function mixed(pinned: Scored[], scored: Scored[], sun: Scored | undefined, sunLeads: boolean): Scored[] {
  const top = pinned.slice(0, 3)
  const room = 3 - top.length
  const head: Scored[] = []
  const tail: Scored[] = []
  const held = (cat: string) => [...top, ...head].filter(r => r.cat === cat).length
  for (const r of scored) (head.length < room && (r.planned || held(r.cat) < 2) ? head : tail).push(r)

  /**
   * Brings a row into the first three, in place of the lowest row there that may give way: one of its own category
   * when that is already there twice, so the three stay mixed.
   */
  const bring = (r: Scored | undefined) => {
    if (!r || head.includes(r)) return
    const gives = (x: Scored) => !x.planned && x !== sun
    let out = held(r.cat) >= 2 ? head.findLastIndex(x => gives(x) && x.cat === r.cat) : -1
    if (out < 0) out = head.findLastIndex(gives)
    if (head.length >= room && out < 0) return
    tail.splice(tail.indexOf(r), 1)
    if (head.length < room) head.push(r)
    else tail.unshift(...head.splice(out, 1, r))
  }
  bring(sun)
  if (![...top, ...head].some(r => r.kind === 'event')) bring(scored.find(r => r.draw))
  if (sun && sunLeads && head.includes(sun)) head.unshift(...head.splice(head.indexOf(sun), 1))
  return [...head, ...tail]
}

export const AIRPORT: Record<Flight['airport'], LatLng & { name: string }> = {
  GOI: { name: 'Dabolim', lat: 15.3808, lng: 73.8314 },
  GOX: { name: 'Mopa', lat: 15.744, lng: 73.8606 },
}

/** A flight as a pinned row. Leaving: when to set off, and the ride that allows for. Arriving: only when it lands. */
export type FlightRow = Pick<Flight, 'id' | 'dir' | 'airport' | 'number'> & { at: string; travelMin?: number; leaveBy?: string }

/**
 * The flights in hand, soonest first, until half an hour after their time. Leave by is the flight time less two hours
 * at the airport less the ride there from `pos`. A flight is listed from the trip day of what there is to do about it:
 * its landing, or the time to leave for it. So a 01:30 departure belongs to the night before, when the leaving is done,
 * and so does a 05:00 one, whose time to leave is before 03:00.
 */
export function flightRows(flights: Flight[], now: Date, pos: LatLng): FlightRow[] {
  const day = tripDay(now)
  return flights
    .map(f => {
      const t = goaInstant(f.date, f.time).getTime()
      const ride = rideMinutes(haversineKm(pos, AIRPORT[f.airport]))
      return { f, t, ride, leave: f.dir === 'out' ? t - (120 + ride) * MIN : undefined }
    })
    .filter(({ t, leave }) => !Number.isNaN(t) && tripDay(new Date(leave ?? t)) <= day && t > now.getTime() - GRACE) // a stored row may be unreadable
    .sort((a, b) => a.t - b.t)
    .map(({ f, ride, leave }) => ({
      id: f.id, dir: f.dir, airport: f.airport, number: f.number, at: `${f.date}T${f.time}:00+05:30`,
      ...(leave !== undefined && { travelMin: ride, leaveBy: new Date(leave).toISOString() }),
    }))
}

/**
 * The time a place's row leads with and its pin on the arc: when one of its slots comes round in the next 90 minutes
 * (a sunset spot at sunset, anything else as its slot begins), unless its hours or its open days say it is shut then.
 */
export function slotTime(p: Place, now: Date, meta: Meta): { at: string; slot: Slot } | null {
  const day = tripDay(now)
  if (!openOn(p, day)) return null
  const m = dayMinute(now)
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

/**
 * What to book before the trip: ticketed events and book-ahead places, Must-do first. Inside a tier events (soonest
 * first) and places (best researched first) take turns, so 56 parties do not bury the tables and trips under them.
 * With `when`, only events that start inside the trip window and are not over. ponytail: `when` is optional because
 * the Now screen was written without it; make it required once the screen passes its clock and META.
 */
export function bookAhead(places: Place[], events: GoaEvent[], state: UserState, when?: { now: Date; meta: Meta }): Ahead[] {
  const open = (id: string) => !state.items[id]?.booking && !state.items[id]?.done
  const from = when && dayRange(when.meta.window.start, when.meta).from
  const to = when && dayRange(when.meta.window.end, when.meta).to
  const dated = (e: GoaEvent) => {
    const { start, end } = eventSpan(e)
    return !when || (start >= from! && start < to! && end > when.now.getTime())
  }
  const tickets = events
    .filter(e => e.ticketUrl && e.status !== 'cancelled' && e.status !== 'sold-out' && open(e.id) && dated(e))
    .sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id))
  const tables = places.filter(p => p.bookAhead && open(p.id)).sort((a, b) => b.signal.score - a.signal.score || a.id.localeCompare(b.id))
  const rows: Ahead[] = []
  for (const tier of [1, 2, 3] as const) {
    const e = tickets.filter(x => x.tier === tier)
    const p = tables.filter(x => x.tier === tier)
    for (let i = 0; i < Math.max(e.length, p.length); i++) {
      if (e[i]) rows.push({ id: e[i].id, kind: 'event', tier, at: e[i].start })
      if (p[i]) rows.push({ id: p[i].id, kind: 'place', tier })
    }
  }
  return rows
}
