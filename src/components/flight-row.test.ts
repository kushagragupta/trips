import { describe, expect, it } from 'vitest'
import { PANJIM } from '@/lib/geo'
import { flightRows } from '@/lib/now'
import type { Flight } from '@/lib/store'
import { goaInstant } from '@/lib/time'
import { flightText } from './flight-row'

const out: Flight = { id: 'f1', dir: 'out', airport: 'GOI', number: '6E 123', date: '2027-01-03', time: '15:40' }
const row = (flight: Flight, now: Date) => flightRows([flight], now, PANJIM)[0]

describe('a flight as a row on Now (W29)', () => {
  it('leads a departure with the time to leave, and gives the flight time beside it', () => {
    const now = goaInstant('2027-01-03', '09:00')
    const r = row(out, now)
    const [time, half] = flightText(r, now).big.split(' ')
    expect(flightText(r, now)).toEqual({
      big: `${time} ${half}`,
      lines: ['leave by', `about ${r.travelMin} min`],
      title: '6E 123 from Dabolim', // was 'Flight 6E 123 from Dabolim', two lines at 390 pixels, and the third row left the screen
      line: 'Departs 3:40 pm. Two hours at the airport and the ride are allowed for.',
      late: false,
    })
    expect(Date.parse(r.leaveBy!)).toBeLessThan(goaInstant('2027-01-03', '13:40').getTime())
  })
  it('says Leave now once that time has gone by', () => {
    const now = goaInstant('2027-01-03', '14:30')
    expect(flightText(row(out, now), now).late).toBe(true)
  })
  it('leads an arrival with when it lands, with nothing to leave for', () => {
    const now = goaInstant('2026-12-20', '09:00')
    const r = row({ ...out, dir: 'in', airport: 'GOX', date: '2026-12-20', time: '11:15' }, now)
    expect(flightText(r, now)).toEqual({ big: '11:15 am', lines: ['lands'], title: '6E 123 lands at Mopa', late: false })
  })
  it('does without a flight number nobody typed', () => {
    const now = goaInstant('2027-01-03', '09:00')
    expect(flightText(row({ ...out, number: '' }, now), now).title).toBe('Flight from Dabolim')
  })
})
