import { describe, expect, it } from 'vitest'
import { AREAS, EVENTS, PLACES, eventsOn, eventsOnDay, getEvent, getPlace, listProgress, placesIn, venueArea } from './data'
import type { GoaEvent, Meta } from './schema'

const meta: Meta = {
  destination: 'goa',
  window: { start: '2026-12-20', end: '2027-01-03' },
  generatedOn: '2026-11-30',
  eventsRefreshedOn: '2026-11-30',
  sun: [{ date: '2026-12-26', sunrise: '07:00', sunset: '18:11' }],
}
const event = (id: string, start: string, end?: string): GoaEvent => ({
  id, title: 'E', type: 'gig', venueName: 'V', area: 'vagator', lat: 15.6, lng: 73.73,
  start: `${start}:00+05:30`, ...(end && { end: `${end}:00+05:30` }), lineup: [], sourceUrl: 'https://example.com/s',
  status: 'confirmed', tier: 3, why: 'w', verified: { on: '2026-11-30', sources: {}, unconfirmed: [] },
})
const on = (day: string, events: GoaEvent[]) => eventsOnDay(events, day, meta).map(e => e.id)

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
  it('orders a day: what starts on it at a known time, then what has no time announced, then what runs on from earlier (review F2)', () => {
    const events = [
      event('festival', '2026-12-25T16:00', '2026-12-28T10:00'),
      { ...event('void', '2026-12-26T09:00', '2026-12-29T10:00'), timeTba: true as const },
      { ...event('tba', '2026-12-27T09:00'), timeTba: true as const },
      event('late', '2026-12-27T22:00'),
      event('early', '2026-12-27T17:00'),
    ]
    expect(on('2026-12-27', events)).toEqual(['early', 'late', 'tba', 'festival', 'void'])
  })
  it('groups an event starting at 01:00 with the evening before', () => {
    const events = [event('after-hours', '2026-12-27T01:00', '2026-12-27T02:30')]
    expect(on('2026-12-26', events)).toEqual(['after-hours'])
    expect(on('2026-12-27', events)).toEqual([])
  })
  it('keeps an event with no end on the trip day it starts, even at 01:00', () => {
    const events = [event('open-ended', '2026-12-27T01:00')]
    expect(on('2026-12-26', events)).toEqual(['open-ended'])
    expect(on('2026-12-27', events)).toEqual([])
    const real = [event('to-four', '2026-12-27T01:00', '2026-12-27T04:00')]
    expect(on('2026-12-26', real)).toEqual(['to-four'])
    // Was ['to-four'], for crossing 03:00. Last night's party is not one of today's events unless it is still on at noon (W21).
    expect(on('2026-12-27', real)).toEqual([])
  })
  it('lists an event on the trip day it starts, and not on the morning it runs into', () => {
    const events = [event('nye', '2026-12-31T22:00', '2027-01-01T09:00'), event('new-year', '2027-01-01T16:00', '2027-01-01T23:00')]
    expect(on('2026-12-31', events)).toEqual(['nye'])
    expect(on('2027-01-01', events)).toEqual(['new-year'])
  })
  it('lists an event that started earlier only while it is still running at noon that day', () => {
    const events = [
      event('past-noon', '2026-12-26T20:00', '2026-12-27T12:01'),
      event('to-noon', '2026-12-26T20:00', '2026-12-27T12:00'),
      event('two-nights', '2026-12-26T20:00', '2026-12-28T10:00'),
    ]
    expect(on('2026-12-26', events)).toEqual(['past-noon', 'to-noon', 'two-nights'])
    expect(on('2026-12-27', events)).toEqual(['past-noon', 'two-nights'])
    expect(on('2026-12-28', events)).toEqual([]) // ends at 10:00 on its last morning
  })
  it('lists a festival that began before the trip on the first day, while it is still running at noon', () => {
    const events = [event('running', '2026-12-19T20:00', '2026-12-21T10:00'), event('over-by-dawn', '2026-12-19T22:00', '2026-12-20T06:00')]
    expect(on('2026-12-20', events)).toEqual(['running'])
    expect(on('2026-12-21', events)).toEqual([])
  })
  it('lists a three-day event on each of its days and on no other', () => {
    const events = [event('festival', '2026-12-27T16:00', '2026-12-29T23:00')]
    expect(['2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30'].map(day => on(day, events))).toEqual(
      [[], ['festival'], ['festival'], ['festival'], []],
    )
  })
  it('ends a day at 03:00 sharp', () => {
    const events = [event('to-three', '2026-12-26T22:00', '2026-12-27T03:00'), event('from-three', '2026-12-27T03:00')]
    expect(on('2026-12-26', events)).toEqual(['to-three'])
    expect(on('2026-12-27', events)).toEqual(['from-three'])
  })
  it('names an event area only when its venue does not already', () => {
    expect(venueArea(event('plain', '2026-12-26T22:00'))).toBe('Vagator')
    expect(venueArea({ ...event('named', '2026-12-26T22:00'), venueName: 'Gate No. 3, vagator' })).toBeUndefined()
  })
  it('gives the first trip day the small hours before it', () => {
    expect(on('2026-12-20', [event('landing-night', '2026-12-20T01:00', '2026-12-20T02:00')])).toEqual(['landing-night'])
  })
})
