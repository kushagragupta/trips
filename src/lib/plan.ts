import { haversineKm, type LatLng } from './geo'
import type { Category, GoaEvent, Meta, Place, Slot } from './schema'
import type { ItemState } from './store'
import { dayRange, eventSpan, goaInstant, onDay, openBetween, openOn, slotMinute, slotWindows, sunFor, tripDay, tripDays } from './time'
import { SLOTS } from './vocab'

const MIN = 60_000

/** The day an item is planned for: the trip day of its booking, so a 1 am table belongs to the night before, else the day it was given. */
export const plannedDay = (mine: ItemState): string | undefined => (mine.booking ? tripDay(new Date(mine.booking.at)) : mine.day)

/** Whether a place can be visited in a slot on a trip day: not on a weekday it does not operate, and unknown when its hours were never confirmed. */
export function slotState(p: Place, slot: Slot, day: string, meta: Meta): 'open' | 'unknown' | 'closed' {
  if (!openOn(p, day)) return 'closed'
  if (!p.hours) return 'unknown'
  const midnight = goaInstant(day, '00:00').getTime()
  const [, from, to] = slotWindows(sunFor(day, meta).sunset).find(([s]) => s === slot)!
  return openBetween(p.hours, midnight + from * MIN, midnight + to * MIN) ? 'open' : 'closed'
}

/** Where a place sits in a day when no booking says: its first slot that is not shut that day, else its first slot. `at` is epoch ms. */
export function slotOn(p: Place, day: string, meta: Meta): { slot: Slot; at: number } {
  const mine = SLOTS.filter(s => p.slots.includes(s))
  const slot = mine.find(s => slotState(p, s, day, meta) !== 'closed') ?? mine[0]
  return { slot, at: goaInstant(day, '00:00').getTime() + slotMinute(slot, sunFor(day, meta).sunset) * MIN }
}

export type Planned = { id: string; kind: 'place' | 'event'; at: number; timed: boolean; mine: ItemState }

/** What is planned or booked for `day`, in the order of spec 13.2. `at` is a timestamp; `timed` is false when it is only a slot's start. */
export function dayPlan(day: string, input: { places: Place[]; events: GoaEvent[]; items: Record<string, ItemState>; meta: Meta }): Planned[] {
  const { items, meta } = input
  const rows: (Planned & { name: string })[] = []
  const tba = new Set<string>()
  const add = (id: string, kind: Planned['kind'], name: string, when: () => { at: number; timed: boolean }) => {
    const mine = items[id]
    if (!mine || plannedDay(mine) !== day) return
    rows.push({ id, kind, name, mine, ...(mine.booking ? { at: Date.parse(mine.booking.at), timed: true } : when()) })
  }
  for (const p of input.places) add(p.id, 'place', p.name, () => ({ at: slotOn(p, day, meta).at, timed: false }))
  for (const e of input.events) {
    add(e.id, 'event', e.title, () => {
      // On a later day of its run an event has no time of its own: it sits at the start of that day. With no time
      // announced it sits at 18:00, where eventSpan puts it.
      const { start } = eventSpan(e)
      const { from } = dayRange(day, meta)
      if (start >= from && e.timeTba) tba.add(e.id)
      return { at: Math.max(start, from), timed: start >= from && !e.timeTba }
    })
  }
  // An event that starts this day with no time announced has no place among the times: it follows them.
  const last = (r: Planned) => (tba.has(r.id) && !r.mine.booking ? 1 : 0)
  return rows.sort((a, b) => last(a) - last(b) || a.at - b.at || a.name.localeCompare(b.name)).map(({ name: _name, ...row }) => row)
}

export type Good = { place: Place; open: 'open' | 'unknown' }

/** Places worth going to on `day`, per slot, ranked as spec 13.2 says. */
export function goodOn(
  day: string, input: { places: Place[]; items: Record<string, ItemState>; meta: Meta; from: LatLng; category?: Category },
): Record<Slot, Good[]> {
  const { items, meta, from, category } = input
  const saved = (p: Place) => (items[p.id]?.saved ? 0 : 1)
  const free = input.places
    .filter(p => (!category || p.category === category) && !items[p.id]?.done && !plannedDay(items[p.id] ?? {}))
    .sort((a, b) =>
      a.tier - b.tier || saved(a) - saved(b) || b.signal.score - a.signal.score ||
      haversineKm(from, a) - haversineKm(from, b) || a.id.localeCompare(b.id))
  const good = Object.fromEntries(SLOTS.map(slot => [slot, [] as Good[]])) as Record<Slot, Good[]>
  for (const place of free) {
    for (const slot of place.slots) {
      const open = slotState(place, slot, day, meta)
      if (open !== 'closed') good[slot].push({ place, open })
    }
  }
  return good
}

/** How many items are planned for each day, for the strip. */
export function dayCounts(items: Record<string, ItemState>): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const mine of Object.values(items)) {
    const day = plannedDay(mine)
    if (day) counts[day] = (counts[day] ?? 0) + 1
  }
  return counts
}

/** Every day that has a plan, in date order, each as `dayPlan` orders it: Saved's By day view. */
export const planDays = (input: Parameters<typeof dayPlan>[1]): { day: string; rows: Planned[] }[] =>
  Object.keys(dayCounts(input.items)).sort().map(day => ({ day, rows: dayPlan(day, input) })).filter(d => d.rows.length)

/** The days an event runs, as trip days inside the window. */
export const eventDays = (e: GoaEvent, meta: Meta): string[] => tripDays(meta).filter(day => onDay(e, day, meta))
