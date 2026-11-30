import { describe, expect, it } from 'vitest'
import type { Hours, Meta } from './schema'
import { dayRange, eventSpan, fmtDay, fmtMin, goaClock, goaInstant, openState, phase, slotAt, sunFor, tripDay } from './time'

const meta: Meta = {
  destination: 'goa',
  window: { start: '2026-12-20', end: '2027-01-03' },
  generatedOn: '2026-11-30',
  eventsRefreshedOn: '2026-11-30',
  sun: [{ date: '2026-12-26', sunrise: '07:00', sunset: '18:11' }],
}
const at = (hhmm: string, date = '2026-12-26') => goaInstant(date, hhmm)
const week = (over: Partial<Hours>): Hours => ({ '0': [], '1': [], '2': [], '3': [], '4': [], '5': [], '6': [], ...over })

describe('time', () => {
  it('reads the Goa clock whatever the device zone', () => {
    expect(goaClock(new Date('2026-12-26T12:10:00Z'))).toEqual({ date: '2026-12-26', minutes: 17 * 60 + 40, dow: 6 })
  })
  it('gives the small hours to the evening before', () => {
    expect(tripDay(at('01:30', '2026-12-27'))).toBe('2026-12-26')
    expect(tripDay(at('03:00', '2026-12-27'))).toBe('2026-12-27')
  })
  it('finds the slot and the next one', () => {
    expect(slotAt(at('17:00'), meta)).toEqual({ current: 'sunset', next: 'dinner', nextInMin: 120 })
    expect(slotAt(at('17:40'), meta)).toEqual({ current: 'sunset', next: 'dinner', nextInMin: 80 })
    expect(slotAt(at('12:00'), meta)).toEqual({ current: 'day', next: 'sunset', nextInMin: 281 })
  })
  it('reports the gaps between slots as no current slot', () => {
    expect(slotAt(at('16:35'), meta)).toEqual({ current: null, next: 'sunset', nextInMin: 6 })
    expect(slotAt(at('04:00'), meta)).toEqual({ current: null, next: 'breakfast', nextInMin: 180 })
  })
  it('keeps late night running to 03:00 and then points at breakfast', () => {
    expect(slotAt(at('01:00', '2026-12-27'), meta)).toEqual({ current: 'late', next: 'breakfast', nextInMin: 360 })
  })
  it('knows the trip phase', () => {
    expect(phase(at('12:00', '2026-12-19'), meta)).toBe('before')
    expect(phase(at('12:00', '2026-12-20'), meta)).toBe('during')
    expect(phase(at('02:00', '2027-01-04'), meta)).toBe('during')
    expect(phase(at('12:00', '2027-01-04'), meta)).toBe('after')
  })
  it('reads opening hours, including ranges past midnight', () => {
    const hours = week({ '6': [['18:00', '01:00']] }) // Saturday only
    expect(openState(hours, at('23:00'))).toBe('open') // Saturday 26 Dec
    expect(openState(hours, at('00:30', '2026-12-27'))).toBe('open') // Sunday, still Saturday's range
    expect(openState(hours, at('02:00', '2026-12-27'))).toBe('closed')
    expect(openState(hours, at('17:30'))).toBe('soon')
    expect(openState(hours, at('12:00'))).toBe('closed')
    expect(openState(null, at('12:00'))).toBe('unknown')
  })
  it('runs the trip from midnight on the first day until 03:00 after the last', () => {
    expect(phase(at('23:59', '2026-12-19'), meta)).toBe('before')
    expect(phase(at('00:00', '2026-12-20'), meta)).toBe('during')
    expect(phase(at('02:59', '2027-01-04'), meta)).toBe('during')
    expect(phase(at('03:00', '2027-01-04'), meta)).toBe('after')
  })
  it('gives a trip day its 03:00 to 03:00 range, and the first day its small hours too', () => {
    expect(dayRange('2026-12-26', meta)).toEqual({ from: at('03:00').getTime(), to: at('03:00', '2026-12-27').getTime() })
    expect(dayRange('2026-12-20', meta)).toEqual({ from: at('00:00', '2026-12-20').getTime(), to: at('03:00', '2026-12-21').getTime() })
  })
  it('takes an event with no end to last 3 hours', () => {
    const start = '2026-12-26T22:30:00+05:30'
    expect(eventSpan({ start })).toEqual({ start: at('22:30').getTime(), end: at('01:30', '2026-12-27').getTime() })
    expect(eventSpan({ start, end: '2026-12-27T05:00:00+05:30' })).toEqual({ start: at('22:30').getTime(), end: at('05:00', '2026-12-27').getTime() })
  })
  it('survives an empty sun table with fixed times', () => {
    const bare = { ...meta, sun: [] }
    expect(sunFor('2026-12-26', bare)).toEqual({ sunrise: 7 * 60, sunset: 18 * 60 + 10 })
    expect(slotAt(at('12:00'), bare).current).toBe('day')
  })
  it('sees a range that opens just after midnight as opening soon', () => {
    const sunday = week({ '0': [['00:00', '04:00']] })
    expect(openState(sunday, at('23:30'))).toBe('soon') // Saturday 26 Dec, 30 minutes before
    expect(openState(sunday, at('23:15'))).toBe('soon') // 45 minutes before
    expect(openState(sunday, at('23:14'))).toBe('closed') // 46 minutes before
  })
  it('formats times and days plainly', () => {
    expect(fmtMin(18 * 60 + 11)).toBe('6:11 pm')
    expect(fmtMin(0)).toBe('12:00 am')
    expect(fmtDay('2026-12-26')).toBe('Sat 26 Dec')
  })
})
