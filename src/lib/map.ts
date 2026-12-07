import { inGoa, type LatLng } from './geo'
import { modeWindow, placeShows } from './now'
import type { GoaEvent, Meta, Place, Tier } from './schema'
import { eventSpan, openOn, openState, tripDay } from './time'

export type MapFilter = 'all' | 'saved' | 'open' | 'tonight'
type Item = Place | GoaEvent

/**
 * What the map draws under a filter. Open now: confirmed open at this minute, on a weekday the place operates.
 * Tonight: the dinner and late places Now would list tonight, and the events on in what is left of the night.
 * All: every place, and the events the visitor has kept; other events are dated, so they wait for Tonight.
 */
export function mapItems(
  filter: MapFilter,
  { places, events, now, meta, kept }: { places: Place[]; events: GoaEvent[]; now: Date; meta: Meta; kept(item: Item): boolean },
): Item[] {
  if (filter === 'saved') return [...places, ...events].filter(kept)
  if (filter === 'open') return places.filter(p => openOn(p, tripDay(now)) && openState(p.hours, now) === 'open')
  if (filter === 'all') return [...places, ...events.filter(kept)]
  const night = modeWindow('tonight', now, meta)
  const from = Math.max(now.getTime(), night.from)
  return [
    ...places.filter(p => (p.slots.includes('dinner') || p.slots.includes('late')) && placeShows(p, 'tonight', now, meta)),
    ...events.filter(e => {
      const { start, end } = eventSpan(e)
      return e.status !== 'cancelled' && start < night.to && end > from
    }),
  ]
}

/** The pins the map is fitted to: the ones in Goa, so a day trip out of state does not shrink Goa to a blot. */
export function fitTo<T extends LatLng>(pins: T[]): T[] {
  const inside = pins.filter(inGoa)
  return inside.length ? inside : pins
}

export type PinLook = { fill: 'ground' | 'ink' | 'go'; ring: boolean; rim?: true; radius: number }

/**
 * How a pin is drawn at the zoom's radius (4 and 6 while the map shows dots, 9 from street zoom). Not saved is hollow,
 * but a Must-do place is a solid dot, so the ones worth crossing Goa for stand out of the coastline. A saved or booked
 * mark is solid with a rim of the ground colour, and a step larger than a dot, so it is never taken for a Must-do one.
 */
export function pinLook(state: 'none' | 'saved' | 'booked' | 'done', tier: Tier | undefined, radius: number): PinLook {
  if (state === 'saved' || state === 'booked') return { fill: state === 'booked' ? 'go' : 'ink', ring: false, rim: true, radius: radius >= 9 ? radius : radius + 2 }
  if (state === 'none' && tier === 1) return { fill: 'ink', ring: false, radius: radius >= 9 ? 6 : radius >= 6 ? 5 : 4 }
  return { fill: 'ground', ring: true, radius }
}
