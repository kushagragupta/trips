import { describe, expect, it } from 'vitest'
import { AREAS, EVENTS, PLACES, eventsOn, getEvent, getPlace, listProgress, placesIn } from './data'

describe('data', () => {
  it('finds items by id and by category', () => {
    expect(getPlace(PLACES[0].id)).toBe(PLACES[0])
    expect(getEvent(EVENTS[0].id)).toBe(EVENTS[0])
    expect(getPlace('missing')).toBeUndefined()
    expect(placesIn('beach').every(p => p.category === 'beach')).toBe(true)
  })
  it('sorts areas north to south and events by start', () => {
    expect(AREAS.map(a => a.order)).toEqual([...AREAS.map(a => a.order)].sort((a, b) => a - b))
    expect(EVENTS.map(e => e.start)).toEqual([...EVENTS.map(e => e.start)].sort())
  })
  it('groups events by trip day and counts list progress', () => {
    expect(eventsOn('2026-12-26').map(e => e.id)).toContain('sample-gig-anjuna-dec-26')
    expect(eventsOn('2026-12-25')).toEqual([])
    expect(listProgress('sample-award-list', { 'sample-dinner-assagao': { done: '2026-12-26' } })).toEqual({ done: 1, total: 2 })
  })
})
