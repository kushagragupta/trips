import { describe, expect, it } from 'vitest'
import { EVENTS, PLACES } from './data'
import { needsReview, tierOneShare } from './review'

describe('review', () => {
  it('lists items with unconfirmed fields, no mentions or weak signal, each with its reasons', () => {
    const rows = needsReview(PLACES, EVENTS)
    const byId = Object.fromEntries(rows.map(r => [r.id, r.reasons]))
    expect(byId['sample-waterfall-day-trip']).toEqual(['Not confirmed: price', 'No mentions'])
    expect(byId['sample-breakfast-cafe-assagao']).toEqual(['No mentions', 'Weak signal (2)'])
    expect(byId['sample-dinner-assagao']).toBeUndefined()
    expect(byId['sample-sunset-point-vagator']).toBeUndefined()
    expect(byId['sample-market-night-dec-27']).toEqual(['Not confirmed: dates', 'Rumoured'])
    expect(byId['sample-gig-anjuna-dec-26']).toEqual(['Not confirmed: price'])
  })
  it('reports the tier 1 share', () => {
    expect(tierOneShare(PLACES)).toBeCloseTo(1 / 7)
  })
})
