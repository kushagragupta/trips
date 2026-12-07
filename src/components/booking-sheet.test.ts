import { describe, expect, it } from 'vitest'
import { getEvent, getPlace } from '@/lib/data'
import { bookingMessage } from '@/lib/links'
import { EMPTY } from '@/lib/store'
import { goaInstant } from '@/lib/time'
import { bookingAt, defaults } from './booking-sheet'

describe('the booking sheet reads its date as the evening a night out starts on', () => {
  it('puts a time before 03:00 on the next calendar date', () => {
    expect(bookingAt('2026-12-26', '00:00')).toBe('2026-12-27T00:00:00+05:30')
    expect(bookingAt('2026-12-26', '02:00')).toBe('2026-12-27T02:00:00+05:30')
    expect(bookingAt('2026-12-26', '02:59')).toBe('2026-12-27T02:59:00+05:30')
  })
  it('keeps 03:00 and later on the date picked', () => {
    expect(bookingAt('2026-12-26', '03:00')).toBe('2026-12-26T03:00:00+05:30')
    expect(bookingAt('2026-12-26', '19:00')).toBe('2026-12-26T19:00:00+05:30')
    expect(bookingAt('2026-12-26', '23:59')).toBe('2026-12-26T23:59:00+05:30')
  })
  it('opens an existing late booking on its evening, so saving it again does not move it a day', () => {
    const dinner = getPlace('sample-dinner-assagao')!
    const state = { ...EMPTY, items: { [dinner.id]: { booking: { at: '2026-12-27T01:00:00+05:30', partySize: 3 } } } }
    const form = defaults(dinner, state)
    expect(form).toMatchObject({ date: '2026-12-26', time: '01:00', people: '3' })
    expect(bookingAt(form.date, form.time)).toBe('2026-12-27T01:00:00+05:30')
  })
  it('leaves the time for the visitor to give when the event has none announced (W1)', () => {
    const market = getEvent('sample-market-night-dec-27')!
    expect(defaults(market, EMPTY)).toMatchObject({ date: '2026-12-27', time: '' })
    // A placeholder in the small hours must not move the date either
    expect(defaults({ ...market, start: '2026-12-27T01:00:00+05:30' }, EMPTY)).toMatchObject({ date: '2026-12-27', time: '' })
  })
  it("starts an event's sheet on the evening it starts", () => {
    const gig = getEvent('sample-gig-anjuna-dec-26')!
    expect(defaults({ ...gig, start: '2026-12-27T00:30:00+05:30' }, EMPTY)).toMatchObject({ date: '2026-12-26', time: '00:30' })
    expect(defaults(gig, EMPTY)).toMatchObject({ date: '2026-12-26', time: '22:30' })
  })
})

describe('the first trip day is read like every other, so its first night can be booked', () => {
  it('puts a time before 03:00 on the first day on the next date, that first night', () => {
    expect(bookingAt('2026-12-20', '00:00')).toBe('2026-12-21T00:00:00+05:30')
    expect(bookingAt('2026-12-20', '01:00')).toBe('2026-12-21T01:00:00+05:30')
    expect(bookingAt('2026-12-20', '02:59')).toBe('2026-12-21T02:59:00+05:30')
    expect(bookingAt('2026-12-20', '03:00')).toBe('2026-12-20T03:00:00+05:30')
  })
  it('still puts the last night after midnight on the next date', () => {
    expect(bookingAt('2027-01-03', '01:00')).toBe('2027-01-04T01:00:00+05:30')
  })
  it('opens a booking or an event on the first night on the first day, so saving it again does not move it', () => {
    const dinner = getPlace('sample-dinner-assagao')!
    const state = { ...EMPTY, items: { [dinner.id]: { booking: { at: '2026-12-21T01:00:00+05:30', partySize: 2 } } } }
    const form = defaults(dinner, state)
    expect(form).toMatchObject({ date: '2026-12-20', time: '01:00' })
    expect(bookingAt(form.date, form.time)).toBe('2026-12-21T01:00:00+05:30')
    const gig = getEvent('sample-gig-anjuna-dec-26')!
    expect(defaults({ ...gig, start: '2026-12-21T00:30:00+05:30' }, EMPTY)).toMatchObject({ date: '2026-12-20', time: '00:30' })
  })
  it('the message names the first night', () => {
    expect(bookingMessage({ name: '', partySize: 2, date: '2026-12-20', time: '01:00' }))
      .toBe("Hi, I'd like to book for 2 people on the night of Sun 20 Dec, at 1:00 am. Please confirm, thank you.")
  })
})

describe('the WhatsApp message names the evening', () => {
  it('says which night a time after midnight belongs to', () => {
    expect(bookingMessage({ name: 'Sam', partySize: 2, date: '2026-12-26', time: '00:30' }))
      .toBe("Hi, I'd like to book for 2 people on the night of Sat 26 Dec, at 12:30 am. Name: Sam. Please confirm, thank you.")
    expect(bookingMessage({ name: '', partySize: 2, date: '2026-12-26', time: '02:59' }))
      .toBe("Hi, I'd like to book for 2 people on the night of Sat 26 Dec, at 2:59 am. Please confirm, thank you.")
  })
  it('leaves an evening or daytime booking as it was', () => {
    expect(bookingMessage({ name: '', partySize: 2, date: '2026-12-26', time: '03:00' }))
      .toBe("Hi, I'd like to book for 2 people on Sat 26 Dec at 3:00 am. Please confirm, thank you.")
    expect(bookingMessage({ name: '', partySize: 2, date: '2026-12-26', time: '23:30' }))
      .toBe("Hi, I'd like to book for 2 people on Sat 26 Dec at 11:30 pm. Please confirm, thank you.")
  })
})

describe('a place opens on the next time it can be booked (W18)', () => {
  const dinner = getPlace('sample-dinner-assagao')! // 19:00 to 23:30, dinner slot
  const falls = getPlace('sample-waterfall-day-trip')! // hours unknown, breakfast and day slots, no Mondays
  it('never offers a time already gone: today while something is left, else the next day it opens', () => {
    expect(defaults(dinner, EMPTY, goaInstant('2026-12-26', '17:00'))).toMatchObject({ date: '2026-12-26', time: '19:00' })
    expect(defaults(dinner, EMPTY, goaInstant('2026-12-26', '21:45'))).toMatchObject({ date: '2026-12-27', time: '19:00' })
    expect(defaults(falls, EMPTY, goaInstant('2026-12-26', '13:00'))).toMatchObject({ date: '2026-12-27', time: '07:00' })
    expect(defaults(falls, EMPTY, goaInstant('2026-12-27', '13:00'))).toMatchObject({ date: '2026-12-29', time: '07:00' })
  })
  it('leaves a booking already made, and an event, on their own time', () => {
    const state = { ...EMPTY, items: { [dinner.id]: { booking: { at: '2026-12-26T20:00:00+05:30', partySize: 3 } } } }
    expect(defaults(dinner, state, goaInstant('2026-12-26', '21:45'))).toMatchObject({ date: '2026-12-26', time: '20:00' })
    expect(defaults(getEvent('sample-gig-anjuna-dec-26')!, EMPTY, goaInstant('2026-12-27', '12:00'))).toMatchObject({ date: '2026-12-26', time: '22:30' })
  })
  it('once the trip holds no more openings, still fills both fields', () => {
    expect(defaults(dinner, EMPTY, goaInstant('2027-01-03', '23:50'))).toMatchObject({ date: '2027-01-03', time: '19:00' })
    expect(defaults(dinner, EMPTY, goaInstant('2027-02-01', '12:00'))).toMatchObject({ date: '2026-12-20', time: '19:00' })
  })
})
