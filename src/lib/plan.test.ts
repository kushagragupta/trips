import { describe, expect, it } from 'vitest'
import { META, PLACES } from './data'
import { PANJIM } from './geo'
import { dayCounts, dayPlan, eventDays, goodOn, planDays, plannedDay, slotOn } from './plan'
import type { GoaEvent, Hours, Meta, Place } from './schema'
import { goaInstant } from './time'
import type { ItemState } from './store'

const meta: Meta = {
  destination: 'goa',
  window: { start: '2026-12-20', end: '2027-01-03' },
  generatedOn: '2026-11-30',
  eventsRefreshedOn: '2026-11-30',
  sun: [{ date: '2026-12-26', sunrise: '07:00', sunset: '18:11' }],
}
const SAT = '2026-12-26'
const SUN = '2026-12-27'
const MON = '2026-12-28'
const at = (hhmm: string, date = SAT) => goaInstant(date, hhmm).getTime()
const week = (over: Partial<Hours>): Hours => ({ '0': [], '1': [], '2': [], '3': [], '4': [], '5': [], '6': [], ...over })
const daily = (open: string, close: string): Hours =>
  ({ '0': [[open, close]], '1': [[open, close]], '2': [[open, close]], '3': [[open, close]], '4': [[open, close]], '5': [[open, close]], '6': [[open, close]] })

const place = (over: Partial<Place>): Place => ({
  id: 'p', name: 'P', category: 'eat', tags: [], area: 'panjim', lat: PANJIM.lat, lng: PANJIM.lng, tier: 3,
  why: 'w', tips: [], slots: ['day'], durationMin: 60, hours: null, price: null, bookAhead: false,
  links: { maps: 'https://example.com/m' }, signal: { score: 0, mentions: [] },
  verified: { on: '2026-11-30', sources: {}, unconfirmed: [] }, ...over,
})
const event = (over: Partial<GoaEvent>): GoaEvent => ({
  id: 'e', title: 'E', type: 'gig', venueName: 'V', area: 'panjim', lat: PANJIM.lat, lng: PANJIM.lng,
  start: '2026-12-26T18:00:00+05:30', lineup: [], sourceUrl: 'https://example.com/s', status: 'confirmed', tier: 3,
  why: 'w', verified: { on: '2026-11-30', sources: {}, unconfirmed: [] }, ...over,
})
const booked = (iso: string): ItemState => ({ booking: { at: `${iso}:00+05:30` } })
const on = (day: string): ItemState => ({ saved: true, day })

describe('plannedDay', () => {
  it('gives a booking the trip day of its time, so a 1 am table belongs to the night before', () => {
    expect(plannedDay(booked('2026-12-28T01:00'))).toBe(SUN)
    expect(plannedDay(booked('2026-12-28T03:00'))).toBe(MON)
  })
  it('lets a booking win over a different day', () => {
    expect(plannedDay({ ...booked('2026-12-28T01:00'), day: '2026-12-30' })).toBe(SUN)
  })
  it('gives the day when there is no booking, and nothing when there is neither', () => {
    expect(plannedDay(on(SAT))).toBe(SAT)
    expect(plannedDay({ saved: true })).toBeUndefined()
    expect(plannedDay({})).toBeUndefined()
  })
})

describe('dayPlan', () => {
  const plan = (o: { places?: Place[]; events?: GoaEvent[]; items: Record<string, ItemState>; day?: string }) =>
    dayPlan(o.day ?? SAT, { places: o.places ?? [], events: o.events ?? [], items: o.items, meta })

  it('orders a booking, an event and a slot place by their times', () => {
    const places = [place({ id: 'dinner', slots: ['dinner'] }), place({ id: 'lunch' })]
    const events = [event({ id: 'gig' })]
    const items = { dinner: on(SAT), gig: on(SAT), lunch: booked('2026-12-26T13:00') }
    expect(plan({ places, events, items }).map(r => [r.id, r.kind, r.at, r.timed])).toEqual([
      ['lunch', 'place', at('13:00'), true],
      ['gig', 'event', at('18:00'), true],
      ['dinner', 'place', at('19:00'), false],
    ])
  })
  it('puts an untimed breakfast place first, at the start of its slot', () => {
    const places = [place({ id: 'lunch' }), place({ id: 'cafe', slots: ['breakfast', 'day'] })]
    const rows = plan({ places, items: { lunch: booked('2026-12-26T09:00'), cafe: on(SAT) } })
    expect(rows.map(r => [r.id, r.at, r.timed])).toEqual([['cafe', at('07:00'), false], ['lunch', at('09:00'), true]])
  })
  it('gives a sunset place the sunset from the sun table', () => {
    expect(plan({ places: [place({ slots: ['sunset'] })], items: { p: on(SAT) } })[0]).toMatchObject({ at: at('18:11'), timed: false })
  })
  it('plans a place into its first slot that is not shut that day', () => {
    const p = place({ slots: ['day', 'dinner'], hours: week({ '6': [['19:00', '23:00']], '0': [['12:00', '23:00']] }) })
    expect(slotOn(p, SAT, meta)).toEqual({ slot: 'dinner', at: at('19:00') })
    expect(slotOn(p, SUN, meta)).toEqual({ slot: 'day', at: at('11:00', SUN) })
    expect(slotOn(p, MON, meta)).toEqual({ slot: 'day', at: at('11:00', MON) }) // shut all day: its first slot
  })
  it('keeps done items on their day', () => {
    const rows = plan({ places: [place({})], items: { p: { ...on(SAT), done: SAT } } })
    expect(rows).toEqual([{ id: 'p', kind: 'place', at: at('11:00'), timed: false, mine: { saved: true, day: SAT, done: SAT } }])
  })
  it('leaves out items planned for another day, and items that are only saved', () => {
    const places = [place({ id: 'sunday' }), place({ id: 'saved' }), place({ id: 'late-table' }), place({ id: 'today' })]
    const items = { sunday: on(SUN), saved: { saved: true as const }, 'late-table': booked('2026-12-27T03:00'), today: on(SAT) }
    expect(plan({ places, items }).map(r => r.id)).toEqual(['today'])
    expect(plan({ places, items, day: SUN }).map(r => r.id)).toEqual(['late-table', 'sunday'])
  })
  it('puts a booking after midnight on the night before, at its own time', () => {
    const rows = plan({ places: [place({})], items: { p: booked('2026-12-27T01:00') } })
    expect(rows.map(r => [r.id, r.at])).toEqual([['p', at('01:00', SUN)]])
  })
  it('breaks ties by name', () => {
    const places = [place({ id: 'a', name: 'Zest' }), place({ id: 'b', name: 'Apa' })]
    expect(plan({ places, items: { a: on(SAT), b: on(SAT) } }).map(r => r.id)).toEqual(['b', 'a'])
  })
  it('puts an event planned on a later day of its run at the start of that day, untimed', () => {
    const events = [event({ id: 'festival', start: '2026-12-25T16:00:00+05:30', end: '2026-12-27T23:00:00+05:30' })]
    expect(plan({ events, items: { festival: on(SAT) } })[0]).toMatchObject({ at: at('03:00'), timed: false })
  })
  it('puts an event whose time is not announced at 18:00, untimed', () => {
    const events = [event({ id: 'tba', type: 'party', timeTba: true, start: '2026-12-26T09:00:00+05:30' })]
    expect(plan({ events, items: { tba: on(SAT) } })[0]).toMatchObject({ at: at('18:00'), timed: false })
  })
  it('puts an event whose time is not announced after every row that has a time or a slot (review F2)', () => {
    const events = [event({ id: 'tba', type: 'party', timeTba: true, start: '2026-12-26T09:00:00+05:30' }), event({ id: 'gig', start: '2026-12-26T20:30:00+05:30' })]
    const places = [place({ id: 'late', slots: ['late'] }), place({ id: 'five' })]
    const items = { tba: on(SAT), gig: on(SAT), late: on(SAT), five: booked('2026-12-26T17:00') }
    expect(plan({ places, events, items }).map(r => r.id)).toEqual(['five', 'gig', 'late', 'tba'])
  })
  it('leaves out an id that is in neither the places nor the events', () => {
    expect(plan({ items: { gone: on(SAT) } })).toEqual([])
  })
})

describe('goodOn', () => {
  const good = (places: Place[], o: { day?: string; items?: Record<string, ItemState>; category?: Place['category'] } = {}) =>
    goodOn(o.day ?? SAT, { places, items: o.items ?? {}, meta, from: PANJIM, category: o.category })
  const ids = (rows: { place: Place }[]) => rows.map(g => g.place.id)

  it('leaves out a place closed on that weekday in that slot', () => {
    const p = place({ slots: ['day', 'dinner'], hours: week({ '6': [['19:00', '23:00']], '0': [['12:00', '15:00']] }) })
    expect(ids(good([p]).day)).toEqual([])
    expect(ids(good([p]).dinner)).toEqual(['p'])
    expect(ids(good([p], { day: SUN }).day)).toEqual(['p'])
    expect(ids(good([p], { day: SUN }).dinner)).toEqual([])
    expect(Object.values(good([p], { day: MON })).flat()).toEqual([])
  })
  it('keeps a place with unknown hours, marked unknown, and marks confirmed hours open', () => {
    const places = [place({ id: 'unknown' }), place({ id: 'open', hours: daily('10:00', '17:00') })]
    expect(good(places).day.map(g => [g.place.id, g.open])).toEqual([['open', 'open'], ['unknown', 'unknown']])
  })
  it('lists a place under each of its slots, and under no other', () => {
    const g = good([place({ slots: ['breakfast', 'late'] })])
    expect([ids(g.breakfast), ids(g.day), ids(g.sunset), ids(g.dinner), ids(g.late)]).toEqual([['p'], [], [], [], ['p']])
  })
  it('counts a range that runs past midnight toward the late slot', () => {
    const bar = place({ slots: ['late'], hours: week({ '6': [['18:00', '02:00']] }) })
    expect(ids(good([bar]).late)).toEqual(['p'])
    expect(ids(good([place({ slots: ['late'], hours: week({ '6': [['18:00', '22:30']] }) })]).late)).toEqual([])
    // Sunday's late slot runs into Monday morning, and a Monday range that opens at 01:00 counts toward it
    expect(ids(good([place({ slots: ['late'], hours: week({ '1': [['01:00', '04:00']] }) })], { day: SUN }).late)).toEqual(['p'])
  })
  it('leaves out a place with open days on other weekdays, and keeps it as unknown on its own (W3)', () => {
    const market = place({ slots: ['dinner', 'late'], openDays: [6] })
    expect(good([market]).dinner.map(g => [g.place.id, g.open])).toEqual([['p', 'unknown']])
    expect(ids(good([market]).late)).toEqual(['p'])
    expect(Object.values(good([market], { day: SUN })).flat()).toEqual([])
    // Where hours are confirmed too, both must allow the day
    const both = place({ openDays: [6], hours: daily('10:00', '17:00') })
    expect(ids(good([both]).day)).toEqual(['p'])
    expect(ids(good([both], { day: SUN }).day)).toEqual([])
  })
  it('leaves the sample waterfall trip out on a Monday, when it does not run', () => {
    const on = (day: string) => ids(goodOn(day, { places: PLACES, items: {}, meta: META, from: PANJIM }).day)
    expect(on(SUN)).toContain('sample-waterfall-day-trip')
    expect(on(MON)).not.toContain('sample-waterfall-day-trip')
    expect(on('2026-12-21')).not.toContain('sample-waterfall-day-trip')
  })
  it('leaves out what is planned for any day, booked or done', () => {
    const places = [place({ id: 'free' }), place({ id: 'planned' }), place({ id: 'other-day' }), place({ id: 'booked' }), place({ id: 'done' })]
    const items = { planned: on(SAT), 'other-day': on(MON), booked: booked('2026-12-30T13:00'), done: { done: '2026-12-21' } }
    expect(ids(good(places, { items }).day)).toEqual(['free'])
  })
  it('ranks tier before saved before score before distance', () => {
    const places = [
      place({ id: 'far', lat: PANJIM.lat + 0.1 }),
      place({ id: 'near' }),
      place({ id: 'scored', signal: { score: 5, mentions: [] } }),
      place({ id: 'saved' }),
      place({ id: 'great', tier: 2 }),
      place({ id: 'must', tier: 1 }),
      place({ id: 'great-saved', tier: 2 }),
    ]
    const items = { saved: { saved: true as const }, 'great-saved': { saved: true as const } }
    expect(ids(good(places, { items }).day)).toEqual(['must', 'great-saved', 'great', 'saved', 'scored', 'near', 'far'])
  })
  it('filters by category', () => {
    const places = [place({ id: 'cafe' }), place({ id: 'beach', category: 'beach' })]
    expect(ids(good(places, { category: 'beach' }).day)).toEqual(['beach'])
    expect(ids(good(places).day)).toEqual(['beach', 'cafe'])
  })
})

describe('dayCounts', () => {
  it('counts what is planned or booked for each day, done or not', () => {
    const items = { a: on(SAT), b: booked('2026-12-27T01:00'), c: { ...on(SUN), done: SUN }, d: { saved: true as const }, e: { done: SAT } }
    expect(dayCounts(items)).toEqual({ [SAT]: 2, [SUN]: 1 })
  })
})

describe('planDays', () => {
  const places = [place({ id: 'dinner', slots: ['dinner'] }), place({ id: 'lunch' }), place({ id: 'bar', slots: ['late'] })]
  const events = [event({ id: 'gig' })]
  const days = (items: Record<string, ItemState>) =>
    planDays({ places, events, items, meta }).map(d => [d.day, d.rows.map(r => r.id)])

  it('gives each day that has a plan, in date order, each in the order of its day', () => {
    const items = { bar: on(MON), dinner: on(SAT), gig: on(SAT), lunch: booked('2026-12-26T13:00') }
    expect(days(items)).toEqual([[SAT, ['lunch', 'gig', 'dinner']], [MON, ['bar']]])
  })
  it('puts a booking after midnight under the night before', () => {
    expect(days({ bar: booked('2026-12-28T01:00'), dinner: on(SUN) })).toEqual([[SUN, ['dinner', 'bar']]])
  })
  it('keeps done items under their day, and leaves out what is only saved', () => {
    expect(days({ dinner: { ...on(SUN), done: SUN }, lunch: { saved: true } })).toEqual([[SUN, ['dinner']]])
  })
  it('lists no day that holds only an id the content no longer has', () => {
    expect(days({ gone: on(SAT), dinner: on(SUN) })).toEqual([[SUN, ['dinner']]])
    expect(days({})).toEqual([])
  })
})

describe('eventDays', () => {
  it('gives two days for an event that starts one evening and ends the next', () => {
    expect(eventDays(event({ end: '2026-12-27T20:00:00+05:30' }), meta)).toEqual([SAT, SUN])
  })
  it('gives one day for a party that ends at 03:00', () => {
    expect(eventDays(event({ type: 'party', start: '2026-12-26T22:00:00+05:30', end: '2026-12-27T03:00:00+05:30' }), meta)).toEqual([SAT])
  })
  it('gives one day for a party that runs on to 06:00, and for one with no end', () => {
    expect(eventDays(event({ type: 'party', start: '2026-12-26T22:00:00+05:30', end: '2026-12-27T06:00:00+05:30' }), meta)).toEqual([SAT])
    expect(eventDays(event({ type: 'party', start: '2026-12-26T22:00:00+05:30' }), meta)).toEqual([SAT])
  })
  it('gives only days inside the trip window', () => {
    expect(eventDays(event({ start: '2026-12-19T20:00:00+05:30', end: '2026-12-21T20:00:00+05:30' }), meta)).toEqual(['2026-12-20', '2026-12-21'])
    expect(eventDays(event({ start: '2027-01-03T20:00:00+05:30', end: '2027-01-05T20:00:00+05:30' }), meta)).toEqual(['2027-01-03'])
  })
})
