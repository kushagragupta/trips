// The only module that imports content. The validator has already checked these files, so they are cast, not parsed.
// ponytail: the whole data set ships in the client bundle (about 0.5 MB at 450 places). Split per category or
// fetch the JSON when that starts to hurt first load.
import areasJson from '@data/goa/areas.json'
import eventsJson from '@data/goa/events.json'
import guidesJson from '@data/goa/guides.json'
import listsJson from '@data/goa/lists.json'
import metaJson from '@data/goa/meta.json'
import adventure from '@data/goa/places/adventure.json'
import beach from '@data/goa/places/beach.json'
import culture from '@data/goa/places/culture.json'
import daytrip from '@data/goa/places/daytrip.json'
import drink from '@data/goa/places/drink.json'
import eat from '@data/goa/places/eat.json'
import party from '@data/goa/places/party.json'
import shop from '@data/goa/places/shop.json'
import wellness from '@data/goa/places/wellness.json'
import type { Area, Category, GoaEvent, Guide, List, Meta, Place } from './schema'
import type { ItemState } from './store'
import { dayRange, eventSpan, onDay } from './time'

export const META = metaJson as unknown as Meta
export const AREAS = [...(areasJson as unknown as Area[])].sort((a, b) => a.order - b.order)
export const PLACES = [eat, drink, party, beach, adventure, daytrip, shop, culture, wellness].flat() as unknown as Place[]
export const EVENTS = [...(eventsJson as unknown as GoaEvent[])].sort((a, b) => a.start.localeCompare(b.start))
export const LISTS = listsJson as unknown as List[]
export const GUIDES = guidesJson as unknown as Guide[]

const index = <T extends { id: string }>(rows: T[]) => new Map(rows.map(r => [r.id, r]))
const places = index(PLACES)
const events = index(EVENTS)
const areas = index(AREAS)
const lists = index(LISTS)
const guides = index(GUIDES)

export const getPlace = (id: string) => places.get(id)
export const getEvent = (id: string) => events.get(id)
export const getArea = (id: string) => areas.get(id)
export const getList = (id: string) => lists.get(id)
export const getGuide = (id: string) => guides.get(id)
export const placesIn = (category: Category) => PLACES.filter(p => p.category === category)

/** An event's area, to follow its venue's name: left out when the venue already names it ("Gate No. 3, Vagator"). */
export function venueArea(event: GoaEvent): string | undefined {
  const area = getArea(event.area)?.name
  return area && !event.venueName.toLowerCase().includes(area.toLowerCase()) ? area : undefined
}

/**
 * A trip day's events: those that start on it, and those still running at noon on it, so a multi-day event is listed on
 * each of its days. In the order the day is read: what starts on it at a known time, soonest first; then what starts on
 * it with no time announced, which is never placed by its placeholder; then what runs on from an earlier day.
 */
export function eventsOnDay(list: GoaEvent[], day: string, meta: Meta): GoaEvent[] {
  const { from } = dayRange(day, meta)
  const group = (e: GoaEvent) => (eventSpan(e).start < from ? 2 : e.timeTba ? 1 : 0)
  return list
    .filter(e => onDay(e, day, meta))
    .sort((a, b) => group(a) - group(b) || eventSpan(a).start - eventSpan(b).start || a.id.localeCompare(b.id))
}
export const eventsOn = (day: string) => eventsOnDay(EVENTS, day, META)

export function listProgress(listId: string, items: Record<string, ItemState>): { done: number; total: number } {
  const ids = getList(listId)?.items ?? []
  return { done: ids.filter(id => items[id]?.done).length, total: ids.length }
}
