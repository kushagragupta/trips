import { describe, expect, it } from 'vitest'
import { EVENTS, META, PLACES, getEvent, getPlace } from '@/lib/data'
import { dayPlan } from '@/lib/plan'
import type { ItemState } from '@/lib/store'
import { goaInstant } from '@/lib/time'
import { nextUp, planWhen } from './day-screen'

const SAT = '2026-12-26'
const SUN = '2026-12-27'
const plan = (day: string, items: Record<string, ItemState>, events = EVENTS) => dayPlan(day, { places: PLACES, events, items, meta: META })
const item = (id: string) => (getPlace(id) ?? getEvent(id))!
const on = (day: string): ItemState => ({ saved: true, day })
/** The left column of the one row a day holds for these items. */
const left = (day: string, id: string, mine: ItemState) => planWhen(plan(day, { [id]: mine })[0], item(id), day, META)

describe('the when column of a plan row', () => {
  it('leads with the time of a booking, and says it is booked', () => {
    expect(left(SUN, 'sample-dinner-assagao', { booking: { at: '2026-12-27T20:30:00+05:30' } })).toEqual({ big: '8:30', lines: ['pm, booked'] })
  })
  it('gives a 1 am booking its own time on the night it belongs to', () => {
    expect(left(SUN, 'sample-cocktail-bar-anjuna', { booking: { at: '2026-12-28T01:00:00+05:30' } })).toEqual({ big: '1:00', lines: ['am, booked'] })
  })
  it("leads with an event's start", () => {
    expect(left(SAT, 'sample-gig-anjuna-dec-26', on(SAT))).toEqual({ big: '10:30', lines: ['pm'] })
  })
  it("gives a place the name of its slot, never the slot's clock time", () => {
    expect(left(SUN, 'sample-sunset-point-vagator', on(SUN))).toEqual({ word: 'Sunset', lines: [] })
  })
  it('says Not booked under the slot of every place that must be booked and is not, whichever row carries the red (review F7)', () => {
    // Both were `lines: []`: only the one row that led said, by its red pill, that anything wanted booking.
    expect(left(SUN, 'sample-dinner-assagao', on(SUN))).toEqual({ word: 'Dinner', lines: ['Not booked'] })
    expect(left(SUN, 'sample-waterfall-day-trip', on(SUN))).toEqual({ word: 'Breakfast', lines: ['Not booked'] })
    expect(left('2026-12-21', 'sample-waterfall-day-trip', on('2026-12-21')).lines).toEqual(['that day']) // closed: moving it comes first
    expect(left(SUN, 'sample-dinner-assagao', { ...on(SUN), done: SUN }).lines).toEqual([])
  })
  it('says a place is closed on a day it does not operate, or is shut through every one of its slots', () => {
    expect(left('2026-12-21', 'sample-waterfall-day-trip', on('2026-12-21'))).toEqual({ word: 'Closed', lines: ['that day'] }) // no Mondays
    expect(left(SUN, 'sample-night-market-anjuna', on(SUN))).toEqual({ word: 'Closed', lines: ['that day'] }) // no hours on a Sunday
  })
  it('shows no clock time for an event whose time is not announced, and says how sure it is', () => {
    expect(left(SUN, 'sample-market-night-dec-27', on(SUN))).toEqual({ lines: ['Time not announced', 'unconfirmed'] })
  })
  it('says since when an event has been on, on a later day of its run', () => {
    const run = { ...getEvent('sample-gig-anjuna-dec-26')!, start: '2026-12-26T18:00:00+05:30', end: '2026-12-27T18:00:00+05:30' }
    const [row] = plan(SUN, { [run.id]: on(SUN) }, [run])
    expect(planWhen(row, run, SUN, META)).toEqual({ word: 'On', lines: ['since Sat 26'] })
    const [first] = plan(SAT, { [run.id]: on(SAT) }, [run])
    expect(planWhen(first, run, SAT, META)).toEqual({ big: '6:00', lines: ['pm'] })
  })
  it('says an event is sold out or cancelled beside its time', () => {
    const gig = getEvent('sample-gig-anjuna-dec-26')!
    const [row] = plan(SAT, { [gig.id]: on(SAT) })
    expect(planWhen(row, { ...gig, status: 'sold-out' }, SAT, META).lines).toEqual(['pm, sold out'])
    expect(planWhen(row, { ...gig, status: 'cancelled' }, SAT, META).lines).toEqual(['pm, cancelled'])
  })
})

describe('the row that leads a day and carries its red', () => {
  const items = {
    'sample-breakfast-cafe-assagao': on(SAT), // breakfast, 7 am, walk in
    'sample-dinner-assagao': on(SAT), // dinner, 7 pm, wants booking
    'sample-gig-anjuna-dec-26': on(SAT), // 10:30 pm, has tickets
  }
  const at = (hhmm: string, day = SAT) => goaInstant(day, hhmm)
  const booked = { booking: { at: '2026-12-26T20:30:00+05:30' } }

  it('is, today, the next thing still to start, whatever its action', () => {
    expect(nextUp(plan(SAT, items), SAT, at('06:00'))).toBe('sample-breakfast-cafe-assagao')
    expect(nextUp(plan(SAT, items), SAT, at('17:00'))).toBe('sample-dinner-assagao')
    expect(nextUp(plan(SAT, { ...items, 'sample-dinner-assagao': { ...on(SAT), done: SAT } }), SAT, at('17:00'))).toBe('sample-gig-anjuna-dec-26')
  })
  it('counts a night after midnight as the same day', () => {
    const late = { 'sample-cocktail-bar-anjuna': { booking: { at: '2026-12-27T01:00:00+05:30' } } }
    expect(nextUp(plan(SAT, late), SAT, at('00:30', SUN))).toBe('sample-cocktail-bar-anjuna')
  })
  it('is no row today once everything has started', () => {
    expect(nextUp(plan(SAT, items), SAT, at('23:00'))).toBeUndefined()
    expect(nextUp([], SAT, at('12:00'))).toBeUndefined()
  })
  it('is, on a day to come, the first thing that still wants booking', () => {
    const early = at('12:00', '2026-12-10')
    expect(nextUp(plan(SAT, items), SAT, early)).toBe('sample-dinner-assagao')
    expect(nextUp(plan(SAT, { ...items, 'sample-dinner-assagao': booked }), SAT, early)).toBe('sample-gig-anjuna-dec-26')
    expect(nextUp(plan(SAT, { ...items, 'sample-dinner-assagao': { ...on(SAT), done: SAT } }), SAT, early)).toBe('sample-gig-anjuna-dec-26')
  })
  it('counts a place booked over WhatsApp, with no booking page, as wanting booking (W16)', () => {
    const dinner = getPlace('sample-dinner-assagao')!
    const { maps, whatsapp } = dinner.links
    const find = (row: { id: string }) => (row.id === dinner.id ? { ...dinner, links: { maps, whatsapp } } : item(row.id))
    expect(nextUp(plan(SAT, { [dinner.id]: on(SAT) }), SAT, at('12:00', '2026-12-10'), find)).toBe(dinner.id)
  })
  it('is no row on a day to come when nothing wants booking: the way there is not the next step yet', () => {
    const early = at('12:00', '2026-12-10')
    expect(nextUp(plan(SAT, { 'sample-breakfast-cafe-assagao': on(SAT), 'sample-dinner-assagao': booked }), SAT, early)).toBeUndefined()
  })
  it('is never a cancelled event, today or on a day to come', () => {
    const rows = plan(SAT, { 'sample-gig-anjuna-dec-26': on(SAT) })
    const off = () => ({ ...getEvent('sample-gig-anjuna-dec-26')!, status: 'cancelled' as const })
    expect(nextUp(rows, SAT, at('17:00'))).toBe('sample-gig-anjuna-dec-26')
    expect(nextUp(rows, SAT, at('17:00'), off)).toBeUndefined()
    expect(nextUp(rows, SAT, at('12:00', '2026-12-10'), off)).toBeUndefined()
  })
  it('is never a place that is closed that day: booking it is not the next step, moving it is', () => {
    const MON = '2026-12-21' // the waterfall trip wants booking, and does not run on Mondays
    const rows = plan(MON, { 'sample-waterfall-day-trip': on(MON), 'sample-dinner-assagao': on(MON) })
    expect(rows.map(r => r.id)).toEqual(['sample-waterfall-day-trip', 'sample-dinner-assagao'])
    expect(nextUp(rows, MON, at('12:00', '2026-12-10'))).toBe('sample-dinner-assagao')
    expect(nextUp(plan(MON, { 'sample-waterfall-day-trip': on(MON) }), MON, at('06:00', MON))).toBeUndefined()
  })
  it('is no row on a day gone by', () => {
    expect(nextUp(plan(SAT, items), SAT, at('12:00', SUN))).toBeUndefined()
  })
})
