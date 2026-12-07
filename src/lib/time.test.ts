import { describe, expect, it } from 'vitest'
import type { Hours, Meta } from './schema'
import { fmtOpenDays, closesAt, dayMinute, dayRange, eventSpan, fmtDay, fmtDur, fmtMin, goaClock, goaInstant, isHoliday, openBetween, openOn, openState, openTonight, opensAt, phase, slotAt, sunFor, tripDay, tripDays, weekday } from './time'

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
  it.each([
    ['06:59', null], ['07:00', 'breakfast'],
    ['10:59', 'breakfast'], ['11:00', 'day'],
    ['16:29', 'day'], ['16:30', null],
    ['16:40', null], ['16:41', 'sunset'], // 90 minutes before the 18:11 sunset
    ['18:30', 'sunset'], ['18:31', null], // 20 minutes after it
    ['18:59', null], ['19:00', 'dinner'],
    ['22:29', 'dinner'], ['22:30', 'late'],
  ])('puts %s in the right slot: %s', (hhmm, slot) => {
    expect(slotAt(at(hhmm), meta).current).toBe(slot)
  })
  it('ends late night, and the trip day, at 03:00', () => {
    expect(slotAt(at('02:59', '2026-12-27'), meta)).toEqual({ current: 'late', next: 'breakfast', nextInMin: 241 })
    expect(slotAt(at('03:00', '2026-12-27'), meta)).toEqual({ current: null, next: 'breakfast', nextInMin: 240 })
    expect(tripDay(at('02:59', '2026-12-27'))).toBe('2026-12-26')
  })
  it('uses the first sun row before the table and the last row after it', () => {
    const table = { ...meta, sun: [
      { date: '2026-12-20', sunrise: '06:57', sunset: '18:09' },
      { date: '2026-12-21', sunrise: '06:58', sunset: '18:10' },
      { date: '2026-12-22', sunrise: '06:59', sunset: '18:12' },
    ] }
    expect(sunFor('2026-12-21', table)).toEqual({ sunrise: 418, sunset: 1090 })
    expect(sunFor('2026-12-01', table)).toEqual({ sunrise: 417, sunset: 1089 })
    expect(sunFor('2027-01-09', table)).toEqual({ sunrise: 419, sunset: 1092 })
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
  it('finds the next opening only when it is within a day, so the clock time cannot be misread', () => {
    const hours = week({ '6': [['08:00', '11:00'], ['18:00', '01:00']], '0': [['09:00', '12:00']] }) // Saturday and Sunday
    expect(opensAt(hours, at('12:00'))).toBe(18 * 60) // Saturday noon: this evening
    expect(opensAt(hours, at('07:00'))).toBe(8 * 60) // the earliest of today's ranges still to come
    expect(opensAt(hours, at('19:00'))).toBe(24 * 60 + 9 * 60) // nothing later today: Sunday morning, past 1440
    expect(opensAt(hours, at('13:00', '2026-12-27'))).toBeNull() // Sunday afternoon: closed until next Saturday
    expect(opensAt(hours, at('08:30', '2026-12-25'))).toBe(24 * 60 + 8 * 60) // Friday 08:30: Saturday 08:00 is under a day away
    expect(opensAt(hours, at('07:30', '2026-12-25'))).toBeNull() // Friday 07:30: the same opening is over a day away
    expect(opensAt(null, at('12:00'))).toBeNull()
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
  it('stops the assumed 3 hours at the 03:00 that closes the trip day the event starts on', () => {
    const endOf = (hhmm: string, end?: string) => eventSpan({ start: `2026-12-27T${hhmm}:00+05:30`, end }).end
    const dec27 = (hhmm: string) => at(hhmm, '2026-12-27').getTime()
    expect(endOf('00:00')).toBe(dec27('03:00')) // three hours exactly
    expect(endOf('00:01')).toBe(dec27('03:00')) // not 03:01
    expect(endOf('01:00')).toBe(dec27('03:00')) // not 04:00
    expect(endOf('02:59')).toBe(dec27('03:00'))
    expect(endOf('03:00')).toBe(dec27('06:00')) // a new trip day, so the full three hours
    expect(endOf('01:00', '2026-12-27T04:00:00+05:30')).toBe(dec27('04:00')) // a real end is kept as given
  })
  it('survives an empty sun table with fixed times', () => {
    const bare = { ...meta, sun: [] }
    expect(sunFor('2026-12-26', bare)).toEqual({ sunrise: 7 * 60, sunset: 18 * 60 + 10 })
    expect(slotAt(at('12:00'), bare).current).toBe('day')
  })
  it('calls it soon from 45 minutes before opening, not 46', () => {
    const hours = week({ '6': [['18:00', '01:00']] })
    expect(openState(hours, at('17:14'))).toBe('closed')
    expect(openState(hours, at('17:15'))).toBe('soon')
    expect(openState(hours, at('17:59'))).toBe('soon')
    expect(openState(hours, at('18:00'))).toBe('open')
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
    expect([31, 60, 129].map(fmtDur)).toEqual(['31 min', '1 h', '2 h 9 min'])
  })
  it('lists every trip day, first to last', () => {
    const days = tripDays(meta)
    expect(days).toHaveLength(15)
    expect([days[0], days[1], days[14]]).toEqual(['2026-12-20', '2026-12-21', '2027-01-03'])
  })
  it('gives a day its weekday, 0 for Sunday', () => {
    expect(['2026-12-26', '2026-12-27', '2026-12-28'].map(weekday)).toEqual([6, 0, 1])
  })
  it('finds whether hours have the place open at any moment in a stretch', () => {
    const hours = week({ '6': [['12:00', '15:00'], ['19:00', '01:00']] }) // Saturday 26 Dec only
    const between = (from: Date, to: Date) => openBetween(hours, from.getTime(), to.getTime())
    expect(between(at('11:00'), at('16:30'))).toBe(true)
    expect(between(at('15:00'), at('19:00'))).toBe(false) // the close and the next open are not inside it
    expect(between(at('14:59'), at('15:30'))).toBe(true)
    expect(between(at('18:00'), at('19:01'))).toBe(true)
    expect(between(at('00:30', '2026-12-27'), at('03:00', '2026-12-27'))).toBe(true) // Saturday's range, past midnight
    expect(between(at('01:00', '2026-12-27'), at('03:00', '2026-12-27'))).toBe(false)
    expect(between(at('07:00', '2026-12-27'), at('03:00', '2026-12-28'))).toBe(false) // Sunday has no hours
    expect(between(at('22:30', '2026-12-25'), at('03:00'))).toBe(false) // Friday night ends before Saturday opens
    expect(between(at('14:00'), at('14:00'))).toBe(false) // no stretch at all
    expect(openBetween(hours, NaN, NaN)).toBe(false) // an unreadable day is not a reason to hang
  })
  it('runs a party or a festival with no end to the 03:00 that closes its trip day', () => {
    const endOf = (type: 'party' | 'festival', start: string) => eventSpan({ type, start: `${start}:00+05:30` }).end
    expect(endOf('party', '2026-12-31T18:30')).toBe(at('03:00', '2027-01-01').getTime())
    expect(endOf('festival', '2026-12-28T10:00')).toBe(at('03:00', '2026-12-29').getTime())
  })
  it('does not run a morning party for a day, or one after midnight for minutes (review F1)', () => {
    const endOf = (type: 'party' | 'festival', start: string) => eventSpan({ type, start: `${start}:00+05:30` }).end
    // A sunrise session that starts at 03:00 or 04:00 is a morning's party, six hours of it, not one that is still on at 9 pm.
    expect(endOf('party', '2027-01-02T03:00')).toBe(at('09:00', '2027-01-02').getTime())
    expect(endOf('party', '2026-12-20T04:00')).toBe(at('10:00', '2026-12-20').getTime())
    expect(endOf('party', '2026-12-27T11:59')).toBe(at('17:59', '2026-12-27').getTime())
    expect(endOf('party', '2026-12-27T12:00')).toBe(at('03:00', '2026-12-28').getTime()) // an afternoon start has the night
    // A festival's day is its own: one that opens in the morning runs till the night closes.
    expect(endOf('festival', '2026-12-27T04:00')).toBe(at('03:00', '2026-12-28').getTime())
    // Was 03:00 for the 01:00 start, and the rule gave a 02:30 start half an hour: after midnight it runs three hours.
    expect(endOf('party', '2026-12-27T01:00')).toBe(at('04:00', '2026-12-27').getTime())
    expect(endOf('party', '2026-12-27T02:30')).toBe(at('05:30', '2026-12-27').getTime())
    expect(endOf('festival', '2026-12-27T00:00')).toBe(at('03:00', '2026-12-27').getTime())
  })
  it('keeps three hours for any other type with no end, capped at that 03:00', () => {
    for (const type of ['gig', 'market', 'religious', 'other'] as const) {
      expect(eventSpan({ type, start: '2026-12-26T19:00:00+05:30' }).end, type).toBe(at('22:00').getTime())
      expect(eventSpan({ type, start: '2026-12-27T01:00:00+05:30' }).end, type).toBe(at('03:00', '2026-12-27').getTime())
    }
  })
  it('keeps a real end whatever the type', () => {
    const span = eventSpan({ type: 'party', start: '2026-12-26T22:00:00+05:30', end: '2026-12-27T06:00:00+05:30' })
    expect(span).toEqual({ start: at('22:00').getTime(), end: at('06:00', '2026-12-27').getTime() })
  })
  it('takes an event whose time is not announced as an evening event, from 18:00 on its date to the 03:00 that closes that night', () => {
    const span = (type: 'party' | 'religious' | 'market', start: string) => eventSpan({ type, timeTba: true, start: `${start}:00+05:30` })
    const evening = { start: at('18:00', '2026-12-23').getTime(), end: at('03:00', '2026-12-24').getTime() }
    expect(span('party', '2026-12-23T09:00')).toEqual(evening) // the 9:00 am is a placeholder
    expect(span('religious', '2026-12-23T18:00')).toEqual(evening) // a mass "held late at night" is not over at 21:00
    expect(span('market', '2026-12-23T00:00')).toEqual(evening) // the date is the calendar date written, not the night before
  })
  it('keeps a real end on an event whose time is not announced', () => {
    const span = eventSpan({ type: 'festival', timeTba: true, start: '2026-12-28T10:00:00+05:30', end: '2026-12-30T06:00:00+05:30' })
    expect(span).toEqual({ start: at('18:00', '2026-12-28').getTime(), end: at('06:00', '2026-12-30').getTime() })
  })
  it('names the weekdays a place operates, short for a column and in full for a page', () => {
    expect(fmtOpenDays([4])).toBe('Thu')
    expect(fmtOpenDays([6, 0, 3])).toBe('Sun, Wed, Sat')
    expect(fmtOpenDays([0, 2, 3, 4, 5, 6])).toBe('Tue to Sun')
    expect(fmtOpenDays([5, 6, 0])).toBe('Fri to Sun')
    expect(fmtOpenDays([4], true)).toBe('Thursdays')
    expect(fmtOpenDays([6, 3], true)).toBe('Wednesdays and Saturdays')
    expect(fmtOpenDays([6, 0, 3], true)).toBe('Sundays, Wednesdays and Saturdays')
    expect(fmtOpenDays([0, 2, 3, 4, 5, 6], true)).toBe('Tuesdays to Sundays')
  })
  it('has a place with open days open on those weekdays only, and any other place on every day', () => {
    const market = { openDays: [6, 3] } // Saturdays and Wednesdays
    expect(['2026-12-26', '2026-12-27', '2026-12-28', '2026-12-30'].map(day => openOn(market, day))).toEqual([true, false, false, true])
    expect(openOn({}, '2026-12-27')).toBe(true)
  })
  it('knows whether a place can still be visited tonight: open at some moment from now, or 18:00 if later, to 03:00', () => {
    const tonight = (hours: Hours | null, hhmm: string, date?: string, openDays?: number[]) => openTonight({ hours, openDays }, at(hhmm, date))
    const lunchAndDinner = week({ '6': [['12:00', '15:00'], ['19:00', '23:00']], '0': [['12:00', '15:00']] })
    expect(tonight(lunchAndDinner, '12:00')).toBe(true) // dinner is still to come
    expect(tonight(lunchAndDinner, '22:59')).toBe(true)
    expect(tonight(lunchAndDinner, '23:00')).toBe(false) // shut for the night; Sunday's noon opening is not tonight
    expect(tonight(lunchAndDinner, '02:00', '2026-12-27')).toBe(false)
    expect(tonight(week({ '6': [['08:00', '16:00']] }), '12:00')).toBe(false) // open now, but not this evening
    expect(tonight(week({ '6': [['18:00', '01:00']] }), '00:30', '2026-12-27')).toBe(true)
    expect(tonight(null, '23:30')).toBe(true) // unknown hours are not a closed sign
    expect(tonight(null, '19:00', '2026-12-27', [6])).toBe(false) // but a Saturday market is not on on Sunday
    expect(tonight(null, '01:00', '2026-12-27', [6])).toBe(true) // Sunday 1 am is still Saturday night
  })
  it('counts the minutes of a trip day past midnight, to 03:00', () => {
    expect([dayMinute(at('17:00')), dayMinute(at('00:30', '2026-12-27')), dayMinute(at('02:59', '2026-12-27')), dayMinute(at('03:00', '2026-12-27'))]).toEqual([1020, 1470, 1619, 180])
  })
  it('knows the public holidays: 25 December and 1 January all day, 31 December from 18:00 (W24)', () => {
    expect([isHoliday('2026-12-25', 180), isHoliday('2026-12-25', 600), isHoliday('2026-12-25', 1619)]).toEqual([true, true, true])
    expect([isHoliday('2027-01-01', 180), isHoliday('2027-01-01', 1200)]).toEqual([true, true])
    expect([isHoliday('2026-12-31', 600), isHoliday('2026-12-31', 1079), isHoliday('2026-12-31', 1080)]).toEqual([false, false, true])
    expect(isHoliday('2026-12-31', 1500)).toBe(true) // 1:00 am on New Year's Day is still the night of the 31st
    expect([isHoliday('2026-12-24', 1200), isHoliday('2026-12-26', 600), isHoliday('2027-01-02', 600)]).toEqual([false, false, false])
  })
  it('reads the holiday of an instant from its trip day', () => {
    const holiday = (hhmm: string, date: string) => isHoliday(tripDay(at(hhmm, date)), dayMinute(at(hhmm, date)))
    expect(holiday('10:00', '2026-12-25')).toBe(true)
    expect(holiday('02:00', '2026-12-25')).toBe(false) // the small hours of Christmas morning are Christmas Eve's night
    expect(holiday('02:00', '2026-12-26')).toBe(true)
    expect(holiday('17:59', '2026-12-31')).toBe(false)
    expect(holiday('18:00', '2026-12-31')).toBe(true)
    expect(holiday('02:00', '2027-01-02')).toBe(true)
    expect(holiday('03:00', '2027-01-02')).toBe(false)
  })
})

describe('closesAt', () => {
  const week = (ranges: [string, string][]): Hours => ({ 0: ranges, 1: ranges, 2: ranges, 3: ranges, 4: ranges, 5: ranges, 6: ranges })
  const sat = (hhmm: string) => goaInstant('2026-12-26', hhmm)
  it('is the minute the range that is open now shuts, past 1440 after midnight', () => {
    expect(closesAt(week([['19:00', '23:30']]), sat('20:00'))).toBe(23 * 60 + 30)
    expect(closesAt(week([['18:00', '01:00']]), sat('20:00'))).toBe(1440 + 60)
    expect(closesAt(week([['18:00', '01:00']]), sat('00:30'))).toBe(60) // last night's range
  })
  it('is null when shut or when the hours are unknown', () => {
    expect(closesAt(week([['19:00', '23:30']]), sat('12:00'))).toBeNull()
    expect(closesAt(null, sat('12:00'))).toBeNull()
  })
  it('runs through ranges that meet: lunch into dinner, and a place that never shuts', () => {
    expect(closesAt(week([['12:00', '15:00'], ['15:00', '23:00']]), sat('13:00'))).toBe(23 * 60)
    expect(closesAt(week([['00:00', '00:00']]), sat('13:00'))).toBe(Infinity)
  })
})
