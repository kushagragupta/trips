import { describe, expect, it } from 'vitest'
import { EVENTS, META, PLACES } from './data'
import { fitTo, mapItems, pinLook } from './map'
import { goaInstant } from './time'

const ids = (filter: Parameters<typeof mapItems>[0], at: Date, kept: string[] = []) =>
  mapItems(filter, { places: PLACES, events: EVENTS, now: at, meta: META, kept: item => kept.includes(item.id) }).map(i => i.id).sort()

describe('what the map shows (W23)', () => {
  it('Open now is confirmed open at this minute, on a weekday the place operates', () => {
    expect(ids('open', goaInstant('2026-12-26', '12:00'))).toEqual(['sample-beach-shack-morjim', 'sample-breakfast-cafe-assagao'])
  })
  it('Tonight leaves out a dinner or late place that does not open tonight', () => {
    // Sunday: the night market opens on Saturdays only.
    const sunday = ids('tonight', goaInstant('2026-12-27', '19:00'))
    expect(sunday).toContain('sample-cocktail-bar-anjuna')
    expect(sunday).toContain('sample-dinner-assagao')
    expect(sunday).not.toContain('sample-night-market-anjuna')
    expect(ids('tonight', goaInstant('2026-12-26', '19:00'))).toContain('sample-night-market-anjuna')
  })
  it('Tonight is dinner and late places only, and never a daytime one', () => {
    expect(ids('tonight', goaInstant('2026-12-26', '19:00'))).not.toContain('sample-beach-shack-morjim')
  })
  it("Tonight's events are the ones Now lists for tonight: still to come or running, not over", () => {
    expect(ids('tonight', goaInstant('2026-12-26', '19:00'))).toContain('sample-gig-anjuna-dec-26')
    // At 01:30 the gig (ended 01:00) is over, and the night is still the 26th's.
    expect(ids('tonight', goaInstant('2026-12-27', '01:30'))).not.toContain('sample-gig-anjuna-dec-26')
    expect(ids('tonight', goaInstant('2026-12-27', '19:00'))).not.toContain('sample-gig-anjuna-dec-26')
  })
  it('All is every place and the events kept; Saved is only what is kept', () => {
    const noon = goaInstant('2026-12-26', '12:00')
    expect(ids('all', noon)).toEqual(PLACES.map(p => p.id).sort())
    expect(ids('all', noon, ['sample-gig-anjuna-dec-26'])).toContain('sample-gig-anjuna-dec-26')
    expect(ids('saved', noon, ['sample-gig-anjuna-dec-26', 'sample-dinner-assagao'])).toEqual(['sample-dinner-assagao', 'sample-gig-anjuna-dec-26'])
  })
})

describe('what the map fits (W23)', () => {
  const goa = { lat: 15.5, lng: 73.8 }
  const kolhapur = { lat: 16.7, lng: 74.24 }
  it('leaves pins outside Goa out of the fit', () => {
    expect(fitTo([goa, kolhapur])).toEqual([goa])
  })
  it('fits what there is when nothing is in Goa', () => {
    expect(fitTo([kolhapur])).toEqual([kolhapur])
  })
})

describe('how a pin is drawn (W23)', () => {
  it('a Must-do place not yet saved is a solid dot, smaller than a saved mark', () => {
    expect(pinLook('none', 1, 9)).toEqual({ fill: 'ink', ring: false, radius: 6 })
    expect(pinLook('none', 1, 4)).toEqual({ fill: 'ink', ring: false, radius: 4 })
  })
  it('any other place not yet saved stays hollow', () => {
    expect(pinLook('none', 2, 9)).toEqual({ fill: 'ground', ring: true, radius: 9 })
    expect(pinLook('none', undefined, 9)).toEqual({ fill: 'ground', ring: true, radius: 9 })
  })
  it('saved and booked keep their marks whatever the tier, a step larger while the map shows dots', () => {
    expect(pinLook('saved', 1, 9)).toEqual({ fill: 'ink', ring: false, rim: true, radius: 9 })
    expect(pinLook('booked', 3, 4)).toEqual({ fill: 'go', ring: false, rim: true, radius: 6 })
    expect(pinLook('done', 1, 9)).toEqual({ fill: 'ground', ring: true, radius: 9 })
  })
})
