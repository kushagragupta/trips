import type { Place, Tier } from './schema'
import { openState } from './time'

/** True when every word of the query appears somewhere in the fields. An empty query matches everything. */
export function matches(query: string, ...fields: (string | undefined)[]): boolean {
  const hay = fields.filter(Boolean).join(' ').toLowerCase()
  return query.toLowerCase().split(/\s+/).filter(Boolean).every(word => hay.includes(word))
}

export type Filters = { area?: string; openNow?: boolean; maxPrice?: 1 | 2 | 3 | 4; maxTier?: Tier }

export function applyFilters(places: Place[], f: Filters, now: Date): Place[] {
  return places.filter(
    p =>
      (!f.area || p.area === f.area) &&
      (!f.maxPrice || (p.price !== null && p.price <= f.maxPrice)) &&
      (!f.maxTier || p.tier <= f.maxTier) &&
      (!f.openNow || openState(p.hours, now) === 'open'),
  )
}

/** The order of a browsing list: what matters most first, then what is talked about most. */
export const byRank = (a: Place, b: Place) => a.tier - b.tier || b.signal.score - a.signal.score
