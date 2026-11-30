import { describe, expect, it } from 'vitest'
import type { Hours, Meta } from './schema'
import { fmtDay, fmtMin, goaClock, goaInstant, openState, phase, slotAt, tripDay } from './time'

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
  it('formats times and days plainly', () => {
    expect(fmtMin(18 * 60 + 11)).toBe('6:11 pm')
    expect(fmtMin(0)).toBe('12:00 am')
    expect(fmtDay('2026-12-26')).toBe('Sat 26 Dec')
  })
})
