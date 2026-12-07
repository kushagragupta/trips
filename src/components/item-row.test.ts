import { describe, expect, it } from 'vitest'
import { getEvent, getPlace } from '@/lib/data'
import { goaInstant } from '@/lib/time'
import { when } from './item-row'

const noon = goaInstant('2026-12-26', '12:00')
const dinner = getPlace('sample-dinner-assagao')!
const gig = getEvent('sample-gig-anjuna-dec-26')!

describe('the when column of a Now row', () => {
  it('says "On your plan" in the small lines of a planned row, after the time and the ride', () => {
    const w = when({ id: dinner.id, kind: 'place', planned: true, travelMin: 12 }, dinner, { saved: true, day: '2026-12-26' }, noon)
    expect(w).toEqual({ big: '7:00', lines: ['pm, opens', 'about 12 min', 'On your plan'] })
  })
  it('says it on a planned event and on a booking not yet pinned', () => {
    expect(when({ id: gig.id, kind: 'event', planned: true }, gig, { saved: true, day: '2026-12-26' }, noon).lines).toEqual(['pm', 'On your plan'])
    const booked = { booking: { at: '2026-12-26T21:00:00+05:30' } }
    expect(when({ id: dinner.id, kind: 'place', planned: true }, dinner, booked, noon)).toEqual({ big: '9:00', lines: ['pm, booked', 'On your plan'] })
  })
  it('says nothing of the plan on a row that is not planned', () => {
    expect(when({ id: dinner.id, kind: 'place', travelMin: 12 }, dinner, {}, noon).lines).toEqual(['pm, opens', 'about 12 min'])
  })
})

const at = (day: string, hhmm: string) => goaInstant(day, hhmm)
const early = at('2026-12-07', '21:00') // the day this was reviewed: before the trip
const sunsetPoint = getPlace('sample-sunset-point-vagator')!
const market = getEvent('sample-market-night-dec-27')!

describe('a place in the when column (W19)', () => {
  it('says Open with the time it shuts when its hours are confirmed', () => {
    expect(when({ id: dinner.id, kind: 'place', travelMin: 12 }, dinner, {}, at('2026-12-26', '20:00'))).toEqual({ big: 'Open', lines: ['till 11:30 pm', 'about 12 min'] })
  })
  it('gives the place\'s own opening time, never the time of the slot the row was ranked for', () => {
    const late = { ...dinner, hours: { ...dinner.hours!, 6: [['19:30', '23:30']] as [string, string][] } }
    const row = { id: dinner.id, kind: 'place' as const, slot: 'dinner' as const, at: '2026-12-26T19:00:00+05:30' }
    expect(when(row, late, {}, at('2026-12-26', '18:30'))).toEqual({ big: '7:30', lines: ['pm, opens'] })
  })
  it('names the slot, with no clock time, when nobody confirmed the hours', () => {
    const row = { id: sunsetPoint.id, kind: 'place' as const, slot: 'sunset' as const, at: '2026-12-26T18:12:00+05:30', travelMin: 5 }
    expect(when(row, sunsetPoint, {}, at('2026-12-26', '17:00'))).toEqual({ word: 'Sunset', lines: ['hours not confirmed', 'about 5 min'] })
  })
  it('names the slot that is on, or the next of the place\'s own, when the row brings none', () => {
    const cafe = { ...getPlace('sample-breakfast-cafe-assagao')!, hours: null }
    expect(when({ id: cafe.id, kind: 'place' }, cafe, {}, at('2026-12-26', '12:00')).word).toBe('Daytime')
    expect(when({ id: cafe.id, kind: 'place' }, cafe, {}, at('2026-12-26', '06:00')).word).toBe('Breakfast')
    expect(when({ id: cafe.id, kind: 'place' }, cafe, {}, at('2026-12-26', '22:00')).word).toBe('Breakfast')
  })
  it('says nothing of open or shut before the trip', () => {
    expect(when({ id: dinner.id, kind: 'place' }, dinner, {}, at('2026-12-07', '20:00'))).toEqual({ lines: [] })
    expect(when({ id: sunsetPoint.id, kind: 'place' }, sunsetPoint, {}, at('2026-12-07', '17:00'))).toEqual({ lines: [] })
  })
  it('warns on a public holiday that the hours on record may not hold (W24)', () => {
    expect(when({ id: dinner.id, kind: 'place' }, dinner, {}, at('2026-12-25', '20:00')).lines).toEqual(['till 11:30 pm', 'Holiday: hours may differ'])
    expect(when({ id: dinner.id, kind: 'place' }, dinner, {}, at('2026-12-31', '17:00')).lines).toEqual(['pm, opens']) // the holiday starts at 6 pm
    expect(when({ id: dinner.id, kind: 'place' }, dinner, {}, at('2026-12-31', '18:30')).lines).toEqual(['pm, opens', 'Holiday: hours may differ'])
  })
})

describe('a place that operates on set weekdays (review F6)', () => {
  const trip = getPlace('sample-waterfall-day-trip')! // no Mondays
  it('says it is closed today on a weekday it does not operate, and which days it does', () => {
    expect(trip.openDays).toEqual([0, 2, 3, 4, 5, 6])
    expect(when({ id: trip.id, kind: 'place', travelMin: 40 }, trip, {}, at('2026-12-21', '10:00'))).toEqual({ big: 'Closed', lines: ['today', 'open Tue to Sun', 'about 40 min'] })
    expect(when({ id: trip.id, kind: 'place' }, { ...trip, openDays: [4] }, {}, at('2026-12-21', '10:00')).lines).toEqual(['today', 'open Thu'])
    expect(when({ id: trip.id, kind: 'place' }, { ...trip, openDays: [6, 0, 3] }, {}, at('2026-12-21', '10:00')).lines).toEqual(['today', 'open Sun, Wed, Sat'])
  })
  it('reads as any other place on a day it operates', () => {
    expect(when({ id: trip.id, kind: 'place' }, trip, {}, at('2026-12-22', '10:00')).big).not.toBe('Closed')
  })
})

describe('the holiday caveat on a screen that says it once (review F4)', () => {
  it('is left off the row', () => {
    expect(when({ id: dinner.id, kind: 'place', holidaySaid: true }, dinner, {}, at('2026-12-25', '20:00')).lines).toEqual(['till 11:30 pm'])
  })
})

describe('an event in the when column', () => {
  it('leads with On now while it runs, and when it ends (W20)', () => {
    expect(when({ id: gig.id, kind: 'event', travelMin: 8 }, gig, {}, at('2026-12-26', '23:00'))).toEqual({ big: 'On now', lines: ['till 1:00 am', 'about 8 min'] })
  })
  it('gives the day it began when that is not today', () => {
    const rave = { ...gig, start: '2026-12-31T16:00:00+05:30', end: '2027-01-01T09:00:00+05:30' }
    expect(when({ id: gig.id, kind: 'event' }, rave, {}, at('2027-01-01', '02:00'))).toEqual({ big: 'On now', lines: ['till 9:00 am'] }) // still the night of the 31st
    expect(when({ id: gig.id, kind: 'event' }, rave, {}, at('2027-01-01', '08:00'))).toEqual({ big: 'On now', lines: ['till 9:00 am', 'since Thu 31'] })
  })
  it('gives the day it ends, not a bare clock time, when that is not tonight', () => {
    const festival = { ...gig, start: '2026-12-25T21:00:00+05:30', end: '2026-12-28T05:00:00+05:30' }
    expect(when({ id: gig.id, kind: 'event' }, festival, {}, at('2026-12-26', '17:00')).lines).toEqual(['till Mon 28', 'since Fri 25'])
    expect(when({ id: gig.id, kind: 'event' }, festival, {}, at('2026-12-28', '04:00')).lines).toEqual(['till 5:00 am', 'since Fri 25'])
  })
  it('says On, not On now, on a list that is about a day, and names the day of an end that is not that day (review F3)', () => {
    const festival = { ...gig, start: '2026-12-25T21:00:00+05:30', end: '2026-12-28T05:00:00+05:30' }
    // Was 'till 5:00 am': read on the 27th's page, that is the morning of the 27th, a day early.
    expect(when({ id: gig.id, kind: 'event', ofDay: '2026-12-27' }, festival, {}, early)).toEqual({ big: 'On', lines: ['till Mon 5:00 am', 'since Fri 25'] })
    expect(when({ id: gig.id, kind: 'event', ofDay: '2026-12-26' }, festival, {}, early).lines).toEqual(['till Mon 28', 'since Fri 25'])
    // An end before 03:00 is still that night.
    const night = { ...festival, end: '2026-12-28T02:00:00+05:30' }
    expect(when({ id: gig.id, kind: 'event', ofDay: '2026-12-27' }, night, {}, early).lines).toEqual(['till 2:00 am', 'since Fri 25'])
  })
  it('names the day of an end that is not today on Now, and keeps a bare time for one later today', () => {
    const festival = { ...gig, start: '2026-12-26T16:00:00+05:30', end: '2026-12-28T10:00:00+05:30' }
    expect(when({ id: gig.id, kind: 'event' }, festival, {}, at('2026-12-27', '09:00')).lines).toEqual(['till Mon 10:00 am', 'since Sat 26'])
    expect(when({ id: gig.id, kind: 'event' }, festival, {}, at('2026-12-28', '01:00')).lines).toEqual(['till 10:00 am', 'since Sat 26'])
  })
  it('reads a day\'s row against that day, not against a clock set to its noon (review F3)', () => {
    const mass = { ...gig, start: '2026-12-25T07:30:00+05:30', end: '2026-12-25T10:30:00+05:30' }
    const row = { id: gig.id, kind: 'event' as const, ofDay: '2026-12-25' }
    expect(when(row, mass, {}, early)).toEqual({ big: '7:30', lines: ['am'] }) // was "am, ended", weeks before it
    expect(when(row, mass, {}, at('2026-12-25', '08:00'))).toEqual({ big: 'On now', lines: ['till 10:30 am'] })
    expect(when(row, mass, {}, at('2026-12-25', '11:00'))).toEqual({ big: '7:30', lines: ['am, ended'] })
    const museum = { ...gig, start: '2026-12-20T10:00:00+05:30', end: '2026-12-20T18:00:00+05:30' }
    expect(when({ ...row, ofDay: '2026-12-20' }, museum, {}, early)).toEqual({ big: '10:00', lines: ['am'] }) // was "On, till 6:00 pm"
    const sunrise = { ...gig, type: 'party' as const, start: '2026-12-20T04:00:00+05:30', end: undefined }
    expect(when({ ...row, ofDay: '2026-12-20' }, sunrise, {}, early)).toEqual({ big: '4:00', lines: ['am'] }) // was only "On"
  })
  it('gives an event with no time announced that began on an earlier day the block of a running one (review F3)', () => {
    const run = { ...market, start: '2026-12-30T09:00:00+05:30', end: '2027-01-02T10:00:00+05:30' }
    expect(when({ id: market.id, kind: 'event', ofDay: '2026-12-31' }, run, {}, early)).toEqual({ big: 'On', lines: ['till Sat 2', 'since Wed 30', 'unconfirmed'] })
    expect(when({ id: market.id, kind: 'event', ofDay: '2026-12-30' }, run, {}, early)).toEqual({ big: '30', lines: ['Dec', 'Time not announced', 'unconfirmed'] })
    expect(when({ id: market.id, kind: 'event' }, run, {}, at('2026-12-31', '20:00')).big).toBe('On now')
  })
  it('never shows the placeholder time of an event that is over (review F4)', () => {
    expect(when({ id: market.id, kind: 'event' }, market, {}, at('2026-12-29', '12:00'))).toEqual({ big: '27', lines: ['Dec, ended'] })
  })
  it('gives no closing time nobody announced', () => {
    const open = { ...gig, end: undefined }
    expect(when({ id: gig.id, kind: 'event' }, open, {}, at('2026-12-26', '23:00'))).toEqual({ big: 'On now', lines: [] })
  })
  it('gives the date and no clock time when the time is not announced (W1)', () => {
    expect(when({ id: market.id, kind: 'event' }, market, {}, noon)).toEqual({ big: '27', lines: ['Dec', 'Time not announced', 'unconfirmed'] })
    expect(when({ id: market.id, kind: 'event' }, market, {}, at('2026-12-27', '19:00')).big).toBe('27') // on, but never "On now" from a made-up hour
  })
  it('says an event that is over has ended (W30)', () => {
    expect(when({ id: gig.id, kind: 'event' }, gig, {}, at('2026-12-27', '12:00'))).toEqual({ big: '10:30', lines: ['pm, ended', 'Sat 26 Dec'] })
  })
})
