import { EVENTS, GUIDES, LISTS, PLACES, getArea } from './data'
import { tagLabel } from './labels'
import type { GoaEvent, Guide, List, Place, Tier } from './schema'
import { openState, tripDay } from './time'

/** Text as search compares it: lower case, accents and apostrophes dropped, so "palacio" is Palácio and "titos" is Tito's. */
export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ'’]/g, '').toLowerCase()

/** True when every word of the query appears somewhere in the fields. An empty query matches everything. */
export function matches(query: string, ...fields: (string | undefined)[]): boolean {
  const hay = fold(fields.filter(Boolean).join(' '))
  return fold(query).split(/\s+/).filter(Boolean).every(word => hay.includes(word))
}

export type SearchPool = { places: Place[]; events: GoaEvent[]; lists: List[]; guides: Guide[] }
/** What a search found, in the four groups Explore shows, in this order: Places, Events, Lists, Guides. */
export type SearchResults = SearchPool

const EVERYTHING: SearchPool = { places: PLACES, events: EVENTS, lists: LISTS, guides: GUIDES }
const area = (id: string) => getArea(id)?.name

/**
 * Everything the words of `query` appear in. Places: name, area, own town, tags (as stored and as shown), why, tips and
 * price note; a place named for the search comes before one that only mentions it, then the most worth doing first.
 * Events: title, venue, area, type and line-up, soonest first. Lists: title and source. Guides: title, summary and steps.
 * An empty query finds nothing: the screen shows browsing then.
 * ponytail: every field is folded again on each keystroke (about 0.3 MB of text at 550 items). Keep a folded copy per
 * item if typing ever lags.
 */
export function search(query: string, pool: SearchPool = EVERYTHING): SearchResults {
  if (!query.trim()) return { places: [], events: [], lists: [], guides: [] }
  const named = (p: Place) => Number(matches(query, p.name))
  return {
    places: pool.places
      .filter(p => matches(query, p.name, area(p.area), p.locality, ...p.tags, ...p.tags.map(tagLabel), p.why, ...p.tips, p.priceNote))
      .sort((a, b) => named(b) - named(a) || byRank(a, b)),
    events: pool.events.filter(e => matches(query, e.title, e.venueName, area(e.area), e.type, ...e.lineup)),
    lists: pool.lists.filter(l => matches(query, l.title, l.source.name)),
    guides: pool.guides.filter(g => matches(query, g.title, g.summary, ...g.steps.flatMap(s => [s.text, s.link?.label]))),
  }
}

export type Filters = { area?: string; openNow?: boolean; maxPrice?: 1 | 2 | 3 | 4; maxTier?: Tier }
/** The places a filter kept, and how many it hid only because the data is missing: no confirmed hours, no price. */
export type Filtered = Place[] & { hidden: { hours: number; price: number } }

/**
 * A place with no hours cannot be shown as open, and one with no price cannot be shown as under a cap, so both are
 * left out and counted in `hidden`, among the places every other filter keeps. A place known to be shut (its hours say
 * so, or today is not one of its `openDays`) or known to cost more is not counted: that filter hid it for a reason.
 */
export function applyFilters(places: Place[], f: Filters, now: Date): Filtered {
  const dow = new Date(`${tripDay(now)}T00:00:00Z`).getUTCDay()
  const hidden = { hours: 0, price: 0 }
  const shown = places.filter(p => {
    if ((f.area && p.area !== f.area) || (f.maxTier && p.tier > f.maxTier)) return false
    const open = !f.openNow || (p.openDays && !p.openDays.includes(dow) ? 'closed' : openState(p.hours, now))
    const priced = !f.maxPrice || (p.price === null ? 'unknown' : p.price <= f.maxPrice)
    if (open === 'closed' || open === 'soon' || priced === false) return false
    if (open === 'unknown') hidden.hours++
    if (priced === 'unknown') hidden.price++
    return open !== 'unknown' && priced !== 'unknown'
  })
  return Object.assign(shown, { hidden })
}

/** One line for what `applyFilters` hid for want of data, or null when it hid nothing. */
export function hiddenLine({ hours, price }: Filtered['hidden']): string | null {
  if (hours && price) return `Not shown: ${hours} with hours not confirmed, ${price} with no price recorded.`
  if (hours) return `${hours} more not shown: hours not confirmed.`
  return price ? `${price} more not shown: no price recorded.` : null
}

/** The order of a browsing list: what matters most first, then what is talked about most. */
export const byRank = (a: Place, b: Place) => a.tier - b.tier || b.signal.score - a.signal.score
