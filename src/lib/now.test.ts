import { describe, expect, it } from 'vitest'
import type { GoaEvent, Hours, Meta, Place } from './schema'
import { haversineKm, rideMinutes } from './geo'
import { bookAhead, flightRows, rankNow, slotTime, tripEndsToday, type Mode } from './now'
import { EMPTY, setBooking, setDay, setDone, toggleSaved, type Flight, type UserState } from './store'
import { goaInstant } from './time'

const meta: Meta = {
  destination: 'goa',
  window: { start: '2026-12-20', end: '2027-01-03' },
  generatedOn: '2026-11-30',
  eventsRefreshedOn: '2026-11-30',
  sun: [{ date: '2026-12-26', sunrise: '07:00', sunset: '18:11' }],
}
const pos = { lat: 15.6, lng: 73.73 }
const at = (hhmm: string, date = '2026-12-26') => goaInstant(date, hhmm)
const daily = (open: string, close: string): Hours =>
  ({ '0': [[open, close]], '1': [[open, close]], '2': [[open, close]], '3': [[open, close]], '4': [[open, close]], '5': [[open, close]], '6': [[open, close]] })

const place = (over: Partial<Place>): Place => ({
  id: 'p', name: 'P', category: 'eat', tags: [], area: 'vagator', lat: pos.lat, lng: pos.lng, tier: 3,
  why: 'w', tips: [], slots: ['day'], durationMin: 60, hours: null, price: null, bookAhead: false,
  links: { maps: 'https://example.com/m' }, signal: { score: 0, mentions: [] },
  verified: { on: '2026-11-30', sources: {}, unconfirmed: [] }, ...over,
})
const event = (over: Partial<GoaEvent>): GoaEvent => ({
  id: 'e', title: 'E', type: 'gig', venueName: 'V', area: 'vagator', lat: pos.lat, lng: pos.lng,
  start: '2026-12-26T22:30:00+05:30', lineup: [], sourceUrl: 'https://example.com/s', status: 'confirmed', tier: 3,
  why: 'w', verified: { on: '2026-11-30', sources: {}, unconfirmed: [] }, ...over,
})
const rank = (o: { now?: Date; mode?: Mode; places?: Place[]; events?: GoaEvent[]; state?: UserState }) =>
  rankNow({ now: at('17:00'), pos, mode: 'now', places: [], events: [], state: EMPTY, meta, ...o })
const ids = (o: Parameters<typeof rank>[0]) => rank(o).map(r => r.id)

describe('rankNow', () => {
  it('ranks what fits the hour above a higher tier', () => {
    // The dinner place is given hours that have it open at 17:00: with unknown hours it is now left out until its slot nears (W10).
    const places = [place({ id: 'dinner', slots: ['dinner'], tier: 1, hours: daily('10:00', '23:00') }), place({ id: 'sunset', slots: ['sunset'] })]
    expect(ids({ places })).toEqual(['sunset', 'dinner'])
  })
  it('counts the next slot once it starts within 90 minutes', () => {
    const places = [place({ id: 'sunset', slots: ['sunset'] }), place({ id: 'dinner', slots: ['dinner'], tier: 1 })]
    // Was read at 17:40, where the sunset spot now leads until the sun is down (W13). At 18:15 dinner is 45 minutes off.
    expect(ids({ now: at('18:15'), places })).toEqual(['dinner', 'sunset'])
    expect(ids({ now: at('17:40'), places })).toEqual(['sunset', 'dinner'])
  })
  it('puts saved places first', () => {
    const places = [place({ id: 'a' }), place({ id: 'b' })]
    expect(ids({ now: at('12:00'), places, state: toggleSaved(EMPTY, 'b') })).toEqual(['b', 'a'])
  })
  it('orders by tier when all else is equal', () => {
    const places = [place({ id: 't3', tier: 3 }), place({ id: 't1', tier: 1 }), place({ id: 't2', tier: 2 })]
    expect(ids({ now: at('12:00'), places })).toEqual(['t1', 't2', 't3'])
  })
  it('prefers open over unknown hours, and leaves out closed', () => {
    const places = [
      place({ id: 'closed', hours: daily('19:00', '23:00') }),
      place({ id: 'unknown' }),
      place({ id: 'open', hours: daily('10:00', '20:00') }),
    ]
    // Was ['open', 'unknown', 'closed']: a place shut now is no longer suggested for now (W10).
    expect(ids({ now: at('12:00'), places })).toEqual(['open', 'unknown'])
  })
  it('prefers the nearer of two equal places', () => {
    const places = [place({ id: 'far', lat: pos.lat + 0.09 }), place({ id: 'near' })]
    expect(ids({ now: at('12:00'), places })).toEqual(['near', 'far'])
  })
  it('lets Near me weigh distance above the slot', () => {
    // The breakfast place is given hours that have it open at noon: with unknown hours it is now left out past its slot (W10).
    const places = [
      place({ id: 'fits', lat: pos.lat - 0.108 }),
      place({ id: 'close', slots: ['breakfast'], lat: pos.lat + 0.009, hours: daily('08:00', '16:00') }),
    ]
    expect(ids({ now: at('12:00'), places })).toEqual(['fits', 'close'])
    expect(ids({ now: at('12:00'), mode: 'near', places })).toEqual(['close', 'fits'])
  })
  it('caps the distance penalty at 30 km and breaks ties on signal', () => {
    const places = [
      place({ id: 'forty', lat: pos.lat - 0.36 }),
      place({ id: 'sixty', lat: pos.lat - 0.54, signal: { score: 9, mentions: [] } }),
    ]
    // Was For now, which no longer lists anything over 30 km (W10). Tonight has no limit, and the same cap.
    expect(ids({ now: at('12:00'), mode: 'tonight', places })).toEqual(['sixty', 'forty'])
    expect(rank({ now: at('12:00'), mode: 'tonight', places }).map(r => r.score)).toEqual([-30, -30])
  })
  it('never shows done items', () => {
    expect(ids({ now: at('12:00'), places: [place({ id: 'a' })], state: setDone(EMPTY, 'a', '2026-12-25') })).toEqual([])
  })
  it('pins a booking in the next 3 hours first, with a leave-by time', () => {
    const places = [place({ id: 'sunset', slots: ['sunset'], tier: 1 }), place({ id: 'booked', slots: ['dinner'] })]
    const state = setBooking(EMPTY, 'booked', { at: '2026-12-26T19:00:00+05:30' })
    const [first, second] = rank({ places, state })
    expect(first).toMatchObject({ id: 'booked', pinned: true, travelMin: 0, leaveBy: at('18:50').toISOString() })
    expect(second).toMatchObject({ id: 'sunset', pinned: false })
  })
  it('takes the ride from rideMinutes, and leaves 10 minutes spare', () => {
    // Was 14 minutes and 18:36, at a flat 25 km/h. 4.16 km north is 5.8 road km: 15 minutes by the banded speeds (geo.test.ts).
    const places = [place({ id: 'booked', lat: pos.lat + 0.0374 })]
    const state = setBooking(EMPTY, 'booked', { at: '2026-12-26T19:00:00+05:30' })
    const [first] = rank({ places, state })
    expect(first.km).toBeCloseTo(4.16, 2)
    expect(first).toMatchObject({ pinned: true, travelMin: 15, at: '2026-12-26T19:00:00+05:30', leaveBy: at('18:35').toISOString() })
    // A cross-Goa table: 40 km is 84 minutes, not the 2 h 14 min that had the visitor leave an hour early.
    const far = rank({ places: [place({ id: 'booked', lat: pos.lat - 0.3597 })], state })[0]
    expect(far.km).toBeCloseTo(40, 1)
    expect(far).toMatchObject({ travelMin: 84, leaveBy: at('17:26').toISOString() })
  })
  it('orders two pins soonest first', () => {
    const places = [place({ id: 'later' }), place({ id: 'sooner' })]
    const state = setBooking(
      setBooking(EMPTY, 'later', { at: '2026-12-26T19:30:00+05:30' }), 'sooner', { at: '2026-12-26T18:30:00+05:30' },
    )
    expect(rank({ places, state }).map(r => [r.id, r.pinned])).toEqual([['sooner', true], ['later', true]])
  })
  it('pins a booking from 3 hours before it until 30 minutes after it starts', () => {
    const pinnedAt = (now: string) =>
      rank({ now: at(now), places: [place({})], state: setBooking(EMPTY, 'p', { at: '2026-12-26T19:00:00+05:30' }) })[0].pinned
    expect(pinnedAt('15:59')).toBe(false)
    expect(pinnedAt('16:01')).toBe(true)
    expect(pinnedAt('19:29')).toBe(true)
    expect(pinnedAt('19:31')).toBe(false)
  })
  it('does not pin a booking more than 3 hours away', () => {
    const state = setBooking(EMPTY, 'booked', { at: '2026-12-26T21:00:00+05:30' })
    expect(rank({ places: [place({ id: 'booked', slots: ['dinner'] })], state })[0].pinned).toBe(false)
  })
  it('never ranks cancelled or sold-out events', () => {
    const events = [event({ id: 'off', status: 'cancelled' }), event({ id: 'full', status: 'sold-out' }), event({ id: 'on' })]
    expect(ids({ now: at('18:00'), events })).toEqual(['on'])
  })
  it('never pins or ranks a cancelled event, even one the user booked', () => {
    const events = [event({ id: 'off', status: 'cancelled', start: '2026-12-26T19:00:00+05:30' })]
    const state = setBooking(EMPTY, 'off', { at: '2026-12-26T19:00:00+05:30' })
    expect(rank({ events, state })).toEqual([])
    expect(rank({ mode: 'tonight', events, state })).toEqual([])
  })
  it('keeps a sold-out event pinned for the user who holds a ticket, and hidden otherwise', () => {
    const events = [event({ id: 'full', status: 'sold-out', start: '2026-12-26T19:00:00+05:30' })]
    const state = setBooking(EMPTY, 'full', { at: '2026-12-26T19:00:00+05:30' })
    expect(rank({ events, state })).toMatchObject([{ id: 'full', pinned: true }])
    expect(rank({ events })).toEqual([])
  })
  it('shows events starting within 6 hours today, and tomorrow only in Tomorrow', () => {
    const events = [event({ id: 'tonight' }), event({ id: 'tomorrow', start: '2026-12-27T22:30:00+05:30' })]
    expect(ids({ now: at('18:00'), events })).toEqual(['tonight'])
    expect(ids({ now: at('12:00'), events })).toEqual([])
    expect(ids({ now: at('18:00'), mode: 'tomorrow', events })).toEqual(['tomorrow'])
  })
  it('fits an event starting up to 6 hours ahead, not later', () => {
    const events = [event({ id: 'e', start: '2026-12-26T22:30:00+05:30' })]
    expect(rank({ now: at('16:30'), events })[0].score).toBe(40)
    expect(rank({ now: at('16:29'), events })).toEqual([])
  })
  it('drops an event once it has ended, in every mode', () => {
    const events = [
      event({ id: 'ended', start: '2026-12-26T19:00:00+05:30', end: '2026-12-26T21:10:00+05:30' }),
      event({ id: 'running', start: '2026-12-26T19:00:00+05:30', end: '2026-12-26T21:11:00+05:30' }),
    ]
    for (const mode of ['now', 'near', 'tonight'] as const) expect(ids({ now: at('21:10'), mode, events })).toEqual(['running'])
    // Tomorrow can only hold a finished event in the small hours of the first trip day, when its range has already begun.
    const landed = [event({ id: 'ended', start: '2026-12-20T00:15:00+05:30', end: '2026-12-20T01:00:00+05:30' })]
    expect(ids({ now: at('01:30', '2026-12-20'), mode: 'tomorrow', events: landed })).toEqual([])
  })
  it('takes an event with no end to last 3 hours', () => {
    const events = [event({ id: 'open-ended', start: '2026-12-26T14:00:00+05:30' })]
    expect(ids({ now: at('16:59'), events })).toEqual(['open-ended'])
    expect(ids({ now: at('17:00'), events })).toEqual([])
    const late = (start: string) => [event({ id: 'open-ended', start })]
    expect(ids({ mode: 'tomorrow', events: late('2026-12-27T00:00:00+05:30') })).toEqual([])
    // Was ['open-ended']: the assumed end ran to 03:01 and put the event on a second trip day. It now stops at 03:00.
    expect(ids({ mode: 'tomorrow', events: late('2026-12-27T00:01:00+05:30') })).toEqual([])
  })
  it('keeps an event with no end on the trip day it starts, over at 03:00', () => {
    const events = [event({ id: 'open-ended', start: '2026-12-27T01:00:00+05:30' })]
    expect(ids({ mode: 'tonight', events })).toEqual(['open-ended'])
    expect(ids({ mode: 'tomorrow', events })).toEqual([])
    expect(ids({ now: at('02:59', '2026-12-27'), events })).toEqual(['open-ended'])
    expect(ids({ now: at('03:00', '2026-12-27'), events })).toEqual([])
    const real = [event({ id: 'to-four', start: '2026-12-27T01:00:00+05:30', end: '2026-12-27T04:00:00+05:30' })]
    // Was ['to-four'], for crossing 03:00. Tonight's party is not one of tomorrow's events unless it is still on at noon (W21).
    expect(ids({ mode: 'tomorrow', events: real })).toEqual([])
    expect(ids({ mode: 'tonight', events: real })).toEqual(['to-four'])
  })
  it('runs Tonight to 03:00 for bookings, and from 18:00 to 03:00 for events', () => {
    const pinned = (bookedFor: string) =>
      rank({ now: at('12:00'), mode: 'tonight', places: [place({})], state: setBooking(EMPTY, 'p', { at: `${bookedFor}:00+05:30` }) })[0]?.pinned
    // Was false: Tonight pinned nothing before 18:00, so a 5:30 pm table lost its Leave by. A booking later today is pinned whatever its hour (W29).
    expect(pinned('2026-12-26T17:59')).toBe(true)
    expect(pinned('2026-12-26T18:00')).toBe(true)
    expect(pinned('2026-12-27T02:59')).toBe(true)
    // Was false: not pinned, but listed. A 03:00 booking is the next trip day's, so with the day planner it waits for that day.
    expect(pinned('2026-12-27T03:00')).toBeUndefined()
    const events = [
      event({ id: 'over-by-six', start: '2026-12-26T16:00:00+05:30', end: '2026-12-26T18:00:00+05:30' }),
      event({ id: 'past-six', start: '2026-12-26T16:00:00+05:30', end: '2026-12-26T18:01:00+05:30' }),
      event({ id: 'before-three', start: '2026-12-27T02:59:00+05:30' }),
      event({ id: 'at-three', start: '2026-12-27T03:00:00+05:30' }),
    ]
    expect(ids({ now: at('12:00'), mode: 'tonight', events })).toEqual(['before-three', 'past-six'])
  })
  it('adds the open bonus in For now and Near me only', () => {
    const places = [
      place({ id: 'open', slots: ['dinner'], hours: daily('10:00', '23:00') }),
      place({ id: 'closed', slots: ['dinner'], hours: daily('19:00', '23:00'), signal: { score: 9, mentions: [] } }),
    ]
    const events = [event({ id: 'b-starting', start: '2026-12-26T18:30:00+05:30' }), event({ id: 'a-later', start: '2026-12-26T20:00:00+05:30' })]
    for (const mode of ['now', 'near'] as const) {
      expect(ids({ now: at('12:00'), mode, places })).toEqual(['open']) // was ['open', 'closed']: shut at noon, so left out (W10)
      expect(ids({ now: at('17:45'), mode, events })).toEqual(['b-starting', 'a-later']) // starts in 45 minutes
      expect(ids({ now: at('17:44'), mode, events })).toEqual(['a-later', 'b-starting']) // 46 minutes: no bonus, so by id
    }
    for (const mode of ['tonight', 'tomorrow'] as const) expect(ids({ now: at('12:00'), mode, places })).toEqual(['closed', 'open'])
    expect(ids({ now: at('17:45'), mode: 'tonight', events })).toEqual(['a-later', 'b-starting'])
  })
  it('counts an event toward Tomorrow when it starts then, or is still running at noon then', () => {
    const events = [
      event({ id: 'festival', start: '2026-12-25T16:00:00+05:30', end: '2026-12-28T23:00:00+05:30' }),
      event({ id: 'into-dawn', start: '2026-12-26T22:30:00+05:30', end: '2026-12-27T05:00:00+05:30' }),
      event({ id: 'over-by-three', start: '2026-12-26T22:30:00+05:30', end: '2026-12-27T03:00:00+05:30' }),
      event({ id: 'day-after', start: '2026-12-28T03:00:00+05:30' }),
    ]
    // Was ['festival', 'into-dawn']: a party that only runs into tomorrow's dawn is tonight's, not tomorrow's (W21).
    expect(ids({ now: at('18:00'), mode: 'tomorrow', events })).toEqual(['festival'])
  })
  it('starts the first trip day at midnight in Tomorrow, and every other day at 03:00', () => {
    const smallHours = (date: string) => [event({ id: 'small-hours', start: `${date}T01:00:00+05:30`, end: `${date}T02:00:00+05:30` })]
    expect(ids({ now: at('12:00', '2026-12-19'), mode: 'tomorrow', events: smallHours('2026-12-20') })).toEqual(['small-hours'])
    expect(ids({ now: at('12:00', '2026-12-25'), mode: 'tomorrow', events: smallHours('2026-12-26') })).toEqual([])
    const state = setBooking(EMPTY, 'p', { at: '2026-12-20T01:00:00+05:30' })
    expect(rank({ now: at('12:00', '2026-12-19'), mode: 'tomorrow', places: [place({})], state })[0].pinned).toBe(true)
  })
  it('keeps a Tonight booking pinned for 30 minutes after it starts, whatever its hour', () => {
    const pinnedAt = (now: string, bookedFor: string) =>
      rank({
        now: at(now), mode: 'tonight', places: [place({ id: 'booked', slots: ['dinner'] })],
        state: setBooking(EMPTY, 'booked', { at: `2026-12-26T${bookedFor}:00+05:30` }),
      })[0].pinned
    expect(pinnedAt('21:01', '21:00')).toBe(true)
    expect(pinnedAt('21:29', '21:00')).toBe(true)
    expect(pinnedAt('21:31', '21:00')).toBe(false)
    // Was false, for starting before 18:00. Tonight now pins as For now does, so the grace holds here too (W29).
    expect(pinnedAt('18:10', '17:50')).toBe(true)
    expect(pinnedAt('18:21', '17:50')).toBe(false)
  })
  it('scores Tonight against dinner and late', () => {
    const places = [place({ id: 'cafe', slots: ['breakfast'], tier: 1 }), place({ id: 'bar', slots: ['late'] })]
    expect(ids({ now: at('12:00'), mode: 'tonight', places })).toEqual(['bar', 'cafe'])
  })
})

describe('rankNow and events with no end (W8)', () => {
  it('still lists an open-ended party hours in, in For now, Near me and Tonight, until its night closes at 03:00', () => {
    const events = [event({ id: 'nye', type: 'party', start: '2026-12-26T18:30:00+05:30' })]
    for (const mode of ['now', 'near', 'tonight'] as const) {
      expect(ids({ now: at('20:30'), mode, events }), mode).toEqual(['nye'])
      expect(ids({ now: at('21:30'), mode, events }), mode).toEqual(['nye']) // was gone: three hours after it began
      expect(ids({ now: at('02:59', '2026-12-27'), mode, events }), mode).toEqual(['nye'])
      expect(ids({ now: at('03:00', '2026-12-27'), mode, events }), mode).toEqual([])
    }
    expect(ids({ now: at('21:30'), events: [event({ id: 'festival', type: 'festival', start: '2026-12-26T10:00:00+05:30' })] })).toEqual(['festival'])
  })
  it('still takes a gig with no end to be over after three hours', () => {
    const events = [event({ id: 'gig', start: '2026-12-26T18:30:00+05:30' })]
    expect(ids({ now: at('21:29'), events })).toEqual(['gig'])
    expect(ids({ now: at('21:30'), events })).toEqual([])
  })
})

describe('rankNow and events whose time is not announced (W1)', () => {
  const tba = (over: Partial<GoaEvent> = {}) => [event({ id: 'tba', type: 'party', timeTba: true, start: '2026-12-26T09:00:00+05:30', ...over })]

  it('leaves it out of For now and Near me before 18:00, whatever clock time it carries, and lists it from then', () => {
    for (const mode of ['now', 'near'] as const) {
      expect(ids({ now: at('08:30'), mode, events: tba() }), mode).toEqual([]) // was third in Near me, as "9:00 am"
      expect(ids({ now: at('12:30'), mode, events: tba() }), mode).toEqual([]) // 18:00 is under six hours off, and still not a start time
      expect(ids({ now: at('17:59'), mode, events: tba() }), mode).toEqual([])
      expect(ids({ now: at('18:00'), mode, events: tba() }), mode).toEqual(['tba'])
      expect(ids({ now: at('02:59', '2026-12-27'), mode, events: tba() }), mode).toEqual(['tba'])
      expect(ids({ now: at('03:00', '2026-12-27'), mode, events: tba() }), mode).toEqual([])
    }
  })
  it('treats a mass or a market with no time the same way', () => {
    for (const type of ['religious', 'market', 'gig', 'other'] as const) {
      expect(ids({ now: at('17:00'), events: tba({ type, start: '2026-12-26T18:00:00+05:30' }) }), type).toEqual([])
      expect(ids({ now: at('22:30'), events: tba({ type, start: '2026-12-26T18:00:00+05:30' }) }), type).toEqual(['tba'])
    }
  })
  it('lists it in Tonight all day, and in Tomorrow the day before', () => {
    expect(ids({ now: at('10:00'), mode: 'tonight', events: tba() })).toEqual(['tba'])
    expect(ids({ now: at('10:00', '2026-12-25'), mode: 'tomorrow', events: tba() })).toEqual(['tba'])
    expect(ids({ now: at('10:00', '2026-12-25'), mode: 'tonight', events: tba() })).toEqual([])
  })
  it('never ranks it by its clock time: no starting-soon bonus, and no time on its row', () => {
    const soon = tba({ start: '2026-12-26T18:30:00+05:30' })
    const [row] = rank({ now: at('18:10'), events: soon })
    expect(row.score).toBe(40) // an event with a real 18:30 start scores 55 at 18:10
    expect(row.at).toBeUndefined()
    expect(rank({ now: at('18:10'), events: [event({ start: '2026-12-26T18:30:00+05:30' })] })[0]).toMatchObject({ score: 55, at: '2026-12-26T18:30:00+05:30' })
  })
})

describe('rankNow and places that open on set weekdays (W3)', () => {
  const market = [place({ id: 'market', category: 'shop', slots: ['dinner', 'late'], openDays: [6] })] // Saturdays

  it('lists a Saturday market on Saturday, and through the small hours of Sunday', () => {
    for (const mode of ['now', 'near', 'tonight'] as const) expect(ids({ now: at('19:00'), mode, places: market }), mode).toEqual(['market'])
    expect(ids({ now: at('01:00', '2026-12-27'), places: market })).toEqual(['market'])
  })
  it('leaves it out of every mode on any other weekday', () => {
    for (const mode of ['now', 'near', 'tonight'] as const) {
      expect(ids({ now: at('19:00', '2026-12-27'), mode, places: market }), mode).toEqual([]) // Sunday: was second for Tonight
      expect(ids({ now: at('19:00', '2026-12-29'), mode, places: market }), mode).toEqual([]) // Tuesday
    }
    expect(ids({ now: at('01:00'), places: market })).toEqual([]) // Saturday 1 am is still Friday night
  })
  it('lists it in Tomorrow only on the day before it opens', () => {
    expect(ids({ now: at('12:00', '2026-12-25'), mode: 'tomorrow', places: market })).toEqual(['market'])
    expect(ids({ now: at('12:00'), mode: 'tomorrow', places: market })).toEqual([])
  })
  it('gives it no slot time on a day it does not open', () => {
    expect(slotTime(market[0], at('18:00'), meta)).toEqual({ at: at('19:00').toISOString(), slot: 'dinner' })
    expect(slotTime(market[0], at('18:00', '2026-12-27'), meta)).toBeNull()
  })
})

describe('rankNow leaves out what cannot be done now (W10)', () => {
  const live = ['now', 'near'] as const
  const km = (n: number) => pos.lat - n / 111.19 // a latitude n km south

  it('leaves a place whose confirmed hours show it closed now out of For now and Near me', () => {
    const places = [
      place({ id: 'restaurant', slots: ['dinner', 'late'], hours: daily('12:00', '23:00') }),
      place({ id: 'club', slots: ['late'], hours: daily('22:00', '03:00') }),
    ]
    for (const mode of live) {
      expect(ids({ now: at('23:30'), mode, places }), mode).toEqual(['club'])
      expect(ids({ now: at('02:00', '2026-12-27'), mode, places }), mode).toEqual(['club'])
      expect(ids({ now: at('03:00', '2026-12-27'), mode, places }), mode).toEqual([])
    }
  })
  it('keeps a closed place that opens within 45 minutes, not one that opens later', () => {
    const places = [place({ id: 'at-seven', slots: ['dinner'], hours: daily('19:00', '23:00') }), place({ id: 'half-past', slots: ['dinner'], hours: daily('19:30', '23:00') })]
    for (const mode of live) {
      expect(ids({ now: at('18:15'), mode, places }), mode).toEqual(['at-seven'])
      expect(ids({ now: at('18:45'), mode, places }), mode).toEqual(['at-seven', 'half-past'])
    }
  })
  it('keeps a place that is open now, whatever its slots say', () => {
    const places = [place({ slots: ['breakfast'], hours: daily('08:00', '22:00') })]
    for (const mode of live) expect(ids({ now: at('20:00'), mode, places }), mode).toEqual(['p'])
  })
  it('leaves a place with unknown hours out of For now and Near me unless its slot is on, or starts within 90 minutes', () => {
    const places = [place({ id: 'kayaking', slots: ['day'] }), place({ id: 'beach', slots: ['breakfast', 'day', 'sunset'] }), place({ id: 'bar', slots: ['dinner', 'late'] })]
    for (const mode of live) {
      const shown = (hhmm: string, date?: string) => ids({ now: at(hhmm, date), mode, places }).sort()
      expect(shown('12:00'), mode).toEqual(['beach', 'kayaking'])
      expect(shown('17:29'), mode).toEqual(['beach']) // sunset is on; dinner is 91 minutes off
      expect(shown('17:30'), mode).toEqual(['bar', 'beach']) // 90 minutes
      expect(shown('23:30'), mode).toEqual(['bar']) // was kayaking, in the lead
      expect(shown('02:00', '2026-12-27'), mode).toEqual(['bar'])
      expect(shown('04:00', '2026-12-27'), mode).toEqual([]) // no slot is on, and breakfast is three hours off
      expect(shown('05:30', '2026-12-27'), mode).toEqual(['beach'])
    }
  })
  it('leaves anything over 15 km out of Near me', () => {
    const places = [place({ id: 'at-14', lat: km(14) }), place({ id: 'at-16', lat: km(16) })]
    const events = [event({ id: 'gig-14', lat: km(14), start: '2026-12-26T13:00:00+05:30' }), event({ id: 'gig-16', lat: km(16), start: '2026-12-26T13:00:00+05:30' })]
    expect(ids({ now: at('12:00'), mode: 'near', places, events }).sort()).toEqual(['at-14', 'gig-14'])
  })
  it('leaves anything over 30 km out of For now', () => {
    const places = [place({ id: 'at-16', lat: km(16) }), place({ id: 'at-29', lat: km(29) }), place({ id: 'at-31', lat: km(31), tier: 1 })]
    const events = [event({ id: 'gig-29', lat: km(29), start: '2026-12-26T13:00:00+05:30' }), event({ id: 'gig-67', lat: km(67), tier: 1, start: '2026-12-26T13:00:00+05:30' })]
    expect(ids({ now: at('12:00'), places, events }).sort()).toEqual(['at-16', 'at-29', 'gig-29'])
  })
  it('sets no distance limit on Tonight or Tomorrow', () => {
    const places = [place({ id: 'far', lat: km(67), slots: ['dinner'] })]
    const events = [event({ id: 'far-gig', lat: km(67) }), event({ id: 'far-gig-tomorrow', lat: km(67), start: '2026-12-27T20:00:00+05:30' })]
    expect(ids({ now: at('12:00'), mode: 'tonight', places, events }).sort()).toEqual(['far', 'far-gig'])
    expect(ids({ now: at('12:00'), mode: 'tomorrow', places, events }).sort()).toEqual(['far', 'far-gig-tomorrow'])
  })
  it('leaves a place closed for the rest of the night out of Tonight', () => {
    const places = [
      place({ id: 'cafe', slots: ['breakfast', 'day'], hours: daily('08:00', '16:00') }),
      place({ id: 'restaurant', slots: ['dinner'], hours: daily('12:00', '23:00') }),
      place({ id: 'bar', slots: ['dinner', 'late'], hours: daily('18:00', '01:00') }),
      place({ id: 'unknown', slots: ['dinner'] }),
    ]
    const tonight = (hhmm: string, date?: string) => ids({ now: at(hhmm, date), mode: 'tonight', places }).sort()
    expect(tonight('12:00')).toEqual(['bar', 'restaurant', 'unknown']) // the cafe is open now, but not this evening
    expect(tonight('22:59')).toEqual(['bar', 'restaurant', 'unknown'])
    expect(tonight('23:30')).toEqual(['bar', 'unknown']) // was listed with tomorrow's "12:00 pm, opens"
    expect(tonight('02:00', '2026-12-27')).toEqual(['unknown'])
  })
  it('stops counting the dinner slot in Tonight once it is over, so a late place outranks a dinner one at 2 am', () => {
    const places = [place({ id: 'dinner-only', slots: ['sunset', 'dinner'], tier: 2 }), place({ id: 'late', slots: ['late'] })]
    expect(ids({ now: at('22:29'), mode: 'tonight', places })).toEqual(['dinner-only', 'late'])
    expect(ids({ now: at('22:30'), mode: 'tonight', places })).toEqual(['late', 'dinner-only'])
    expect(ids({ now: at('02:00', '2026-12-27'), mode: 'tonight', places })).toEqual(['late', 'dinner-only']) // was the lead in Palolem
  })
  it('keeps a pinned booking and the plan for today, whatever the hour and however far', () => {
    const places = [
      place({ id: 'planned-shut', slots: ['breakfast'], hours: daily('08:00', '11:00') }),
      place({ id: 'planned-far', lat: km(40) }),
      place({ id: 'planned-off-day', openDays: [0] }), // Sundays, planned for a Saturday
      place({ id: 'booked-far', lat: km(40), hours: daily('08:00', '11:00') }),
    ]
    let state = setBooking(EMPTY, 'booked-far', { at: '2026-12-26T21:00:00+05:30' })
    for (const id of ['planned-shut', 'planned-far', 'planned-off-day']) state = setDay(state, id, '2026-12-26')
    for (const mode of ['now', 'near', 'tonight'] as const) {
      const rows = rank({ now: at('20:00'), mode, places, state })
      expect(rows.map(r => r.id).sort(), mode).toEqual(['booked-far', 'planned-far', 'planned-off-day', 'planned-shut'])
      expect(rows.map(r => r.pinned || r.planned), mode).toEqual([true, true, true, true])
    }
  })
})

describe('rankNow in the last hour of a slot (review F8)', () => {
  const places = [place({ id: 'a-dinner', slots: ['day', 'dinner'], hours: daily('12:00', '23:00') }), place({ id: 'b-late', slots: ['late'], hours: daily('18:00', '03:00') })]
  it('ranks a place for the slot about to begin above one for the slot that is ending', () => {
    expect(ids({ now: at('20:00'), places })).toEqual(['a-dinner', 'b-late']) // late night is two and a half hours off
    expect(ids({ now: at('21:29'), places })).toEqual(['a-dinner', 'b-late']) // both fit, and nothing sets them apart
    expect(ids({ now: at('21:30'), places })).toEqual(['b-late', 'a-dinner']) // dinner has an hour left: the night leads
    expect(ids({ now: at('21:30'), mode: 'near', places })).toEqual(['b-late', 'a-dinner'])
  })
  it('still counts the ending slot for half, so a place for it stays above one for neither', () => {
    const neither = place({ id: 'c-breakfast', slots: ['breakfast'], hours: daily('07:00', '23:00') })
    expect(ids({ now: at('21:30'), places: [neither, places[0]] })).toEqual(['a-dinner', 'c-breakfast'])
  })
  it('does the same in the last hour of breakfast, as daytime comes up', () => {
    const cafe = place({ id: 'a-cafe', slots: ['breakfast'], hours: daily('07:00', '23:00') })
    const lunch = place({ id: 'b-lunch', slots: ['day'], hours: daily('07:00', '23:00') })
    expect(ids({ now: at('09:59'), places: [cafe, lunch] })).toEqual(['a-cafe', 'b-lunch']) // breakfast has 61 minutes left: both fit
    expect(ids({ now: at('10:00'), places: [cafe, lunch] })).toEqual(['b-lunch', 'a-cafe'])
  })
})

describe('rankNow mixes the first three (W11)', () => {
  const km = (n: number) => pos.lat - n / 111.19
  const gig = (over: Partial<GoaEvent>) => event({ id: 'gig', start: '2026-12-26T14:00:00+05:30', ...over })
  // Three places of three kinds, each outscoring any tier 3 event
  const trio = [place({ id: 'eat', tier: 1 }), place({ id: 'drink', category: 'drink', tier: 1 }), place({ id: 'beach', category: 'beach', tier: 1 })]

  it('holds at most two of one category in the first three', () => {
    const places = [
      place({ id: 'eat-1', tier: 1 }), place({ id: 'eat-2', tier: 1 }), place({ id: 'eat-3', tier: 1 }), place({ id: 'eat-4', tier: 2 }),
      place({ id: 'beach', category: 'beach' }), place({ id: 'shop', category: 'shop' }),
    ]
    for (const mode of ['now', 'near', 'tonight', 'tomorrow'] as const) {
      expect(ids({ now: at('12:00'), mode, places }), mode).toEqual(['eat-1', 'eat-2', 'beach', 'eat-3', 'eat-4', 'shop'])
    }
  })
  it('keeps the order by score when everything is of one category', () => {
    const places = [place({ id: 'c', tier: 3 }), place({ id: 'a', tier: 1 }), place({ id: 'b', tier: 2 }), place({ id: 'd', tier: 3 })]
    expect(ids({ now: at('12:00'), places })).toEqual(['a', 'b', 'c', 'd'])
  })
  it('counts events as one kind, so three parties do not fill the first three', () => {
    const events = ['a', 'b', 'c'].map(id => event({ id, type: 'party', tier: 1, start: '2026-12-26T20:00:00+05:30' }))
    const places = [place({ id: 'dinner', slots: ['dinner'] })]
    expect(ids({ now: at('19:30'), mode: 'tonight', places, events })).toEqual(['a', 'b', 'dinner', 'c'])
  })
  it('counts a pinned booking among the first three', () => {
    const places = [place({ id: 'booked' }), place({ id: 'eat-1', tier: 1 }), place({ id: 'eat-2', tier: 1 }), place({ id: 'beach', category: 'beach' })]
    const state = setBooking(EMPTY, 'booked', { at: '2026-12-26T13:00:00+05:30' })
    expect(ids({ now: at('12:00'), places, state })).toEqual(['booked', 'eat-1', 'beach', 'eat-2'])
  })
  it('puts an event in the first three when one within 15 km starts inside the window', () => {
    for (const mode of ['now', 'near'] as const) {
      expect(ids({ now: at('12:00'), mode, places: trio, events: [gig({ lat: km(5) })] }), mode).toEqual(['beach', 'drink', 'gig', 'eat'])
    }
    const dinners = trio.map(p => ({ ...p, slots: ['dinner' as const] }))
    expect(ids({ now: at('12:00'), mode: 'tonight', places: dinners, events: [gig({ lat: km(5), start: '2026-12-26T22:30:00+05:30' })] })).toEqual(['beach', 'drink', 'gig', 'eat'])
    expect(ids({ now: at('12:00'), mode: 'tomorrow', places: trio, events: [gig({ lat: km(5), start: '2026-12-27T22:30:00+05:30' })] })).toEqual(['beach', 'drink', 'gig', 'eat'])
  })
  it('puts an event that is on now in the first three', () => {
    const events = [gig({ lat: km(5), start: '2026-12-26T10:00:00+05:30', end: '2026-12-26T15:00:00+05:30' })]
    expect(ids({ now: at('12:00'), places: trio, events })).toEqual(['beach', 'drink', 'gig', 'eat'])
  })
  it('puts the best such event there, and only one', () => {
    const events = [gig({ id: 'gig-b', lat: km(5) }), gig({ id: 'gig-a', lat: km(2) }), gig({ id: 'gig-c', lat: km(9) })]
    expect(ids({ now: at('12:00'), places: trio, events })).toEqual(['beach', 'drink', 'gig-a', 'eat', 'gig-b', 'gig-c'])
  })
  it('leaves the order alone when the event is over 15 km away, or starts after the window', () => {
    expect(ids({ now: at('12:00'), places: trio, events: [gig({ lat: km(16) })] })).toEqual(['beach', 'drink', 'eat', 'gig'])
    expect(ids({ now: at('12:00'), places: trio, events: [gig({ lat: km(5), start: '2026-12-26T15:01:00+05:30' })] })).toEqual(['beach', 'drink', 'eat', 'gig'])
    expect(ids({ now: at('12:00'), places: trio, events: [gig({ lat: km(5), start: '2026-12-26T15:00:00+05:30' })] })).toEqual(['beach', 'drink', 'eat', 'gig']) // the window ends at three hours
    expect(ids({ now: at('12:00'), places: trio, events: [gig({ lat: km(5), start: '2026-12-26T14:59:00+05:30' })] })).toEqual(['beach', 'drink', 'gig', 'eat'])
  })
  it('does not lift an event whose time is not announced: when it is on is not known', () => {
    const events = [gig({ lat: km(5), timeTba: true, start: '2026-12-26T18:00:00+05:30' })]
    expect(ids({ now: at('19:30'), places: trio.map(p => ({ ...p, slots: ['dinner' as const] })), events })).toEqual(['beach', 'drink', 'eat', 'gig'])
  })
  it('leaves the first three alone when an event is already among them', () => {
    const events = [gig({ id: 'top', tier: 1, lat: km(20) }), gig({ id: 'near', lat: km(5) })]
    expect(ids({ now: at('12:00'), places: trio, events, state: toggleSaved(EMPTY, 'top') })).toEqual(['top', 'beach', 'drink', 'eat', 'near'])
  })
  it('never moves a planned row out of the first three', () => {
    let state = EMPTY
    for (const p of trio) state = setDay(state, p.id, '2026-12-26')
    expect(ids({ now: at('12:00'), places: trio, events: [gig({ lat: km(5) })], state })).toEqual(['beach', 'drink', 'eat', 'gig'])
    const eats = [place({ id: 'eat-1' }), place({ id: 'eat-2' }), place({ id: 'eat-3' }), place({ id: 'beach', category: 'beach', tier: 1 })]
    let all = EMPTY
    for (const p of eats.slice(0, 3)) all = setDay(all, p.id, '2026-12-26')
    expect(ids({ now: at('12:00'), places: eats, state: all })).toEqual(['eat-1', 'eat-2', 'eat-3', 'beach'])
  })
})

describe('rankNow near sunset (W13)', () => {
  // Sunset on 26 Dec is 18:11. Three open, saved Must-do places of three kinds outscore any sunset spot.
  const km = (n: number) => pos.lat - n / 111.19
  const open = daily('10:00', '23:00')
  const trio = [
    place({ id: 'eat', tier: 1, slots: ['dinner'], hours: open }),
    place({ id: 'drink', category: 'drink', tier: 1, slots: ['dinner'], hours: open }),
    place({ id: 'shop', category: 'shop', tier: 1, slots: ['dinner'], hours: open }),
  ]
  const state = trio.reduce((s, p) => toggleSaved(s, p.id), EMPTY)
  const spot = (over: Partial<Place> = {}) => place({ id: 'spot', category: 'beach', slots: ['sunset'], lat: km(10), ...over })
  const order = (hhmm: string, places: Place[], o: { mode?: Mode; events?: GoaEvent[]; state?: UserState } = {}) =>
    ids({ now: at(hhmm), places: [...trio, ...places], state, ...o })

  it('brings the best sunset place within 12 km into the first three from 90 minutes before sunset', () => {
    for (const mode of ['now', 'near'] as const) {
      expect(order('16:40', [spot()], { mode }), mode).toEqual(['drink', 'eat', 'shop', 'spot']) // 91 minutes: all three were dinner places
      expect(order('16:41', [spot()], { mode }), mode).toEqual(['drink', 'eat', 'spot', 'shop'])
      expect(order('17:25', [spot()], { mode }), mode).toEqual(['drink', 'eat', 'spot', 'shop'])
    }
  })
  it('has it lead inside 45 minutes, until the sun is down', () => {
    for (const mode of ['now', 'near'] as const) {
      expect(order('17:26', [spot()], { mode }), mode).toEqual(['spot', 'drink', 'eat', 'shop'])
      expect(order('18:10', [spot()], { mode }), mode).toEqual(['spot', 'drink', 'eat', 'shop'])
      expect(order('18:11', [spot()], { mode }), mode).toEqual(['drink', 'eat', 'shop', 'spot'])
    }
  })
  it('prefers a place tagged sunset-view to a better one without the tag', () => {
    const places = [spot({ id: 'better', tier: 1 }), spot({ id: 'view', tags: ['sunset-view'] })]
    expect(order('17:00', places)).toEqual(['drink', 'eat', 'view', 'shop', 'better'])
    expect(order('17:00', [places[0]])).toEqual(['drink', 'eat', 'better', 'shop'])
  })
  it('takes the best of several tagged places', () => {
    const places = [spot({ id: 'far-view', tags: ['sunset-view'], lat: km(11) }), spot({ id: 'near-view', tags: ['sunset-view'], lat: km(2) })]
    expect(order('17:00', places).slice(0, 3)).toEqual(['drink', 'eat', 'near-view'])
  })
  it('weighs the ride as Near me does: a Great view two minutes away is offered before a Must-do one 10 km off', () => {
    const places = [spot({ id: 'must-far', tier: 1, tags: ['sunset-view'] }), spot({ id: 'great-near', tier: 2, tags: ['sunset-view'], lat: km(0.4) })]
    const far = rank({ now: at('17:30'), places }).find(r => r.id === 'must-far')!
    const near = rank({ now: at('17:30'), places }).find(r => r.id === 'great-near')!
    expect(far.score).toBeGreaterThan(near.score) // by For now's own score the far one is ahead: it was the lead from Anjuna
    for (const mode of ['now', 'near'] as const) expect(order('17:30', places, { mode })[0], mode).toBe('great-near')
  })
  it('looks no farther than 12 km', () => {
    expect(order('17:30', [spot({ lat: km(13) })])).toEqual(['drink', 'eat', 'shop', 'spot'])
    expect(order('17:30', [spot({ lat: km(11.9) })])).toEqual(['spot', 'drink', 'eat', 'shop'])
  })
  it('does not offer a sunset place that is shut', () => {
    expect(order('17:30', [spot({ hours: daily('08:00', '16:00') })])).toEqual(['drink', 'eat', 'shop'])
  })
  it('leaves Tonight and Tomorrow as they are', () => {
    expect(order('17:30', [spot()], { mode: 'tonight' })).toEqual(['drink', 'eat', 'shop', 'spot'])
    expect(order('17:30', [spot()], { mode: 'tomorrow' })).toEqual(['drink', 'eat', 'shop', 'spot'])
  })
  it('keeps an event in the first three beside it', () => {
    const events = [event({ id: 'gig', lat: km(5), start: '2026-12-26T18:00:00+05:30' })]
    expect(order('17:00', [spot()], { events })).toEqual(['drink', 'gig', 'spot', 'eat', 'shop'])
    expect(order('17:30', [spot()], { events })).toEqual(['spot', 'drink', 'gig', 'eat', 'shop'])
  })
  it('still holds at most two of one category: a sunset place of a kind already there twice takes the place of one of those', () => {
    const churches = [
      place({ id: 'church-1', category: 'culture', tier: 1, hours: open }),
      place({ id: 'church-2', category: 'culture', tier: 1, hours: open }),
      place({ id: 'eat', tier: 2, hours: open }),
      place({ id: 'hill', category: 'culture', slots: ['sunset'], lat: km(10) }),
    ]
    // Without the cap in mind the hill would take the restaurant's place, and the three would all be culture.
    expect(ids({ now: at('17:00'), places: churches })).toEqual(['church-1', 'hill', 'eat', 'church-2'])
    expect(ids({ now: at('17:30'), places: churches })).toEqual(['hill', 'church-1', 'eat', 'church-2'])
  })
  it('keeps a pinned booking ahead of it', () => {
    const booked = setBooking(state, 'eat', { at: '2026-12-26T19:00:00+05:30' })
    expect(order('17:30', [spot()], { state: booked })).toEqual(['eat', 'spot', 'drink', 'shop'])
  })
})

describe('rankNow for Tomorrow (W12)', () => {
  const week = (over: Partial<Hours>): Hours => ({ '0': [], '1': [], '2': [], '3': [], '4': [], '5': [], '6': [], ...over })
  const tomorrow = (o: Parameters<typeof rank>[0]) => rank({ mode: 'tomorrow', ...o })

  it('leaves out a place that is shut all day tomorrow, whatever it is today', () => {
    const places = [
      place({ id: 'shut-mondays', hours: { ...daily('11:00', '23:00'), '1': [] } }),
      place({ id: 'mondays-only', hours: week({ '1': [['11:00', '23:00']] }) }),
      place({ id: 'unknown' }),
    ]
    // Sunday 27 Dec, looking at Monday: was listed third, marked "Closed"
    expect(tomorrow({ now: at('13:00', '2026-12-27'), places }).map(r => r.id).sort()).toEqual(['mondays-only', 'unknown'])
    expect(tomorrow({ now: at('13:00', '2026-12-26'), places }).map(r => r.id).sort()).toEqual(['shut-mondays', 'unknown'])
  })
  it('leaves out a place shut tomorrow in every slot it is good for', () => {
    const breakfastOnly = place({ slots: ['dinner'], hours: daily('07:00', '11:00') })
    expect(tomorrow({ places: [breakfastOnly] })).toEqual([])
  })
  it('reads each place at tomorrow\'s hours: the first of its slots it is open for', () => {
    const places = [
      place({ id: 'club', slots: ['late'], hours: daily('22:00', '04:00') }), // open at 03:00, when tomorrow begins: it read "Open"
      place({ id: 'restaurant', slots: ['day', 'dinner'], hours: week({ '0': [['19:00', '23:00']] }) }),
      place({ id: 'viewpoint', slots: ['sunset'] }),
    ]
    const rows = Object.fromEntries(tomorrow({ places }).map(r => [r.id, [r.at, r.slot]]))
    expect(rows).toEqual({
      club: [at('22:30', '2026-12-27').toISOString(), 'late'],
      restaurant: [at('19:00', '2026-12-27').toISOString(), 'dinner'],
      viewpoint: [at('18:11', '2026-12-27').toISOString(), 'sunset'], // the nearest row of the sun table
    })
    expect(rank({ now: at('12:00'), places: [place({})] })[0].slot).toBeUndefined() // only Tomorrow's rows carry it
  })
  it('lists tomorrow\'s events and tomorrow\'s plan with it', () => {
    const places = [place({ id: 'good' }), place({ id: 'planned', tier: 3 })]
    const events = [event({ id: 'christmas', start: '2026-12-27T20:00:00+05:30' }), event({ id: 'tonight' })]
    const rows = tomorrow({ places, events, state: setDay(EMPTY, 'planned', '2026-12-27') })
    expect(rows.map(r => [r.id, r.planned])).toEqual([['planned', true], ['christmas', undefined], ['good', undefined]])
  })
  it('is empty on the last trip day, and the screen can ask whether the trip ends today', () => {
    const places = [place({})]
    const events = [event({ start: '2027-01-04T01:00:00+05:30' })]
    const state = setBooking(EMPTY, 'p', { at: '2027-01-04T13:00:00+05:30' })
    expect(tomorrow({ now: at('11:00', '2027-01-03'), places, events, state })).toEqual([]) // it listed 4 Jan, after the trip
    expect(tomorrow({ now: at('01:00', '2027-01-04'), places, events })).toEqual([]) // still the last night
    expect(tomorrow({ now: at('11:00', '2027-01-02'), places }).map(r => r.id)).toEqual(['p'])
    expect([tripEndsToday(at('11:00', '2027-01-02'), meta), tripEndsToday(at('02:59', '2027-01-03'), meta)]).toEqual([false, false])
    expect([tripEndsToday(at('03:00', '2027-01-03'), meta), tripEndsToday(at('01:00', '2027-01-04'), meta)]).toEqual([true, true])
  })
})

describe('rankNow with a plan', () => {
  it('lets a tier 2 place planned for today outrank an unplanned tier 1 place in the same slot', () => {
    const places = [place({ id: 'must', tier: 1 }), place({ id: 'planned', tier: 2 })]
    expect(ids({ now: at('12:00'), places })).toEqual(['must', 'planned'])
    const [first, second] = rank({ now: at('12:00'), places, state: setDay(EMPTY, 'planned', '2026-12-26') })
    expect(first).toMatchObject({ id: 'planned', planned: true, pinned: false })
    expect(second.id).toBe('must')
    expect(second.planned).toBeUndefined()
  })
  it('gives what is planned for the day in view 50 points', () => {
    const score = (state: UserState) => rank({ now: at('12:00'), places: [place({})], state })[0].score
    expect(score(setDay(EMPTY, 'p', '2026-12-26')) - score(toggleSaved(EMPTY, 'p'))).toBe(50)
  })
  it('leaves a place planned for tomorrow out of For now, Near me and Tonight today, and marks it planned in Tomorrow', () => {
    const places = [place({ id: 'planned', slots: ['day', 'dinner'] }), place({ id: 'other', slots: ['day', 'dinner'], tier: 1 })]
    const state = setDay(EMPTY, 'planned', '2026-12-27')
    for (const mode of ['now', 'near', 'tonight'] as const) expect(ids({ now: at('12:00'), mode, places, state })).toEqual(['other'])
    const tomorrow = rank({ now: at('12:00'), mode: 'tomorrow', places, state })
    expect(tomorrow.map(r => [r.id, r.planned])).toEqual([['planned', true], ['other', undefined]])
  })
  it('leaves a planned event out on other days too', () => {
    const events = [event({ id: 'festival', start: '2026-12-26T16:00:00+05:30', end: '2026-12-27T23:00:00+05:30' })]
    const state = setDay(EMPTY, 'festival', '2026-12-27')
    expect(ids({ now: at('17:00'), events })).toEqual(['festival'])
    expect(ids({ now: at('17:00'), events, state })).toEqual([])
    expect(rank({ now: at('17:00'), mode: 'tomorrow', events, state })).toMatchObject([{ id: 'festival', planned: true }])
  })
  it('still pins a booking within 3 hours, whatever its day says', () => {
    const state = setBooking(setDay(EMPTY, 'p', '2026-12-30'), 'p', { at: '2026-12-26T19:00:00+05:30' })
    const [first] = rank({ places: [place({})], state })
    expect(first).toMatchObject({ id: 'p', pinned: true, leaveBy: at('18:50').toISOString() })
    expect(first.planned).toBeUndefined()
  })
  it('counts a booking later today as planned for today, and one for another day as planned for that day', () => {
    const places = [place({ id: 'tonight', slots: ['dinner'] }), place({ id: 'next-week', slots: ['day'] })]
    const state = setBooking(
      setBooking(EMPTY, 'tonight', { at: '2026-12-26T21:30:00+05:30' }), 'next-week', { at: '2026-12-30T13:00:00+05:30' },
    )
    expect(rank({ now: at('12:00'), places, state }).map(r => [r.id, r.pinned, r.planned])).toEqual([['tonight', false, true]])
  })
  it('reads the day in view as the trip day, so a plan for Saturday still counts at 1 am on Sunday', () => {
    const state = setDay(EMPTY, 'p', '2026-12-26')
    expect(rank({ now: at('01:00', '2026-12-27'), places: [place({ slots: ['late'] })], state })).toMatchObject([{ id: 'p', planned: true }])
    expect(rank({ now: at('03:00', '2026-12-27'), places: [place({ slots: ['late'] })], state })).toEqual([])
  })
})

describe('bookAhead', () => {
  it('lists ticketed events and book-ahead places by tier, then date, and drops booked ones', () => {
    const places = [place({ id: 'table', bookAhead: true, tier: 1 }), place({ id: 'walk-in' })]
    const events = [
      event({ id: 'nye', ticketUrl: 'https://example.com/t', tier: 1, start: '2026-12-31T21:00:00+05:30' }),
      event({ id: 'gig', ticketUrl: 'https://example.com/t', tier: 2 }),
      event({ id: 'free' }),
    ]
    expect(bookAhead(places, events, EMPTY).map(r => r.id)).toEqual(['nye', 'table', 'gig'])
    const state = setBooking(EMPTY, 'nye', { at: '2026-12-31T21:00:00+05:30' })
    expect(bookAhead(places, events, state).map(r => r.id)).toEqual(['table', 'gig'])
  })
  it('drops what is done, cancelled or sold out', () => {
    const places = [place({ id: 'table', bookAhead: true }), place({ id: 'been', bookAhead: true })]
    const events = [
      event({ id: 'on', ticketUrl: 'https://example.com/t' }),
      event({ id: 'off', ticketUrl: 'https://example.com/t', status: 'cancelled' }),
      event({ id: 'full', ticketUrl: 'https://example.com/t', status: 'sold-out' }),
      event({ id: 'seen', ticketUrl: 'https://example.com/t' }),
    ]
    const state = setDone(setDone(EMPTY, 'been', '2026-12-21'), 'seen', '2026-12-21')
    expect(bookAhead(places, events, state).map(r => r.id)).toEqual(['on', 'table'])
  })
})

describe('bookAhead, two weeks out (W14)', () => {
  const ticket = (id: string, start: string, over: Partial<GoaEvent> = {}) =>
    event({ id, ticketUrl: 'https://example.com/t', tier: 2, start: `${start}:00+05:30`, ...over })
  const table = (id: string, over: Partial<Place> = {}) => place({ id, bookAhead: true, tier: 2, ...over })
  const when = { now: at('10:30', '2026-12-07'), meta }
  const list = (places: Place[], events: GoaEvent[], w = when) => bookAhead(places, events, EMPTY, w).map(r => r.id)

  it('alternates events and places inside a tier, so neither buries the other', () => {
    const events = [ticket('e-22', '2026-12-22T21:00'), ticket('e-21', '2026-12-21T21:00'), ticket('e-23', '2026-12-23T21:00'), ticket('e-24', '2026-12-24T21:00')]
    const places = [table('p-b'), table('p-a')]
    expect(list(places, events)).toEqual(['e-21', 'p-a', 'e-22', 'p-b', 'e-23', 'e-24']) // the places were rows 5 and 6
    expect(list([table('p-a'), table('p-b'), table('p-c')], [events[0]])).toEqual(['e-22', 'p-a', 'p-b', 'p-c'])
  })
  it('lists Must-do first, each tier alternating in turn', () => {
    const events = [ticket('great-gig', '2026-12-21T21:00'), ticket('nye', '2026-12-31T21:00', { tier: 1 }), ticket('nearby-gig', '2026-12-20T21:00', { tier: 3 })]
    const places = [table('great-table'), table('must-table', { tier: 1 }), table('must-walk', { tier: 1 })]
    expect(list(places, events)).toEqual(['nye', 'must-table', 'must-walk', 'great-gig', 'great-table', 'nearby-gig'])
  })
  it('orders the places of a tier by research score', () => {
    const places = [table('a-low', { signal: { score: 2, mentions: [] } }), table('b-high', { signal: { score: 9, mentions: [] } })]
    expect(list(places, [])).toEqual(['b-high', 'a-low'])
  })
  it('lists only events that start inside the trip window', () => {
    const events = [
      ticket('day-before', '2026-12-19T20:00', { end: '2026-12-21T10:00:00+05:30' }), // runs into the trip, but begins before it
      ticket('first-minutes', '2026-12-20T00:30'),
      ticket('last-night', '2027-01-04T01:00'),
      ticket('after', '2027-01-04T03:00'),
    ]
    expect(list([], events)).toEqual(['first-minutes', 'last-night'])
  })
  it('drops an event that is past, and keeps one still running', () => {
    const events = [ticket('over', '2026-12-26T21:00'), ticket('running', '2026-12-26T20:00', { end: '2026-12-28T10:00:00+05:30' }), ticket('to-come', '2026-12-28T21:00')]
    expect(list([], events, { now: at('13:00', '2026-12-27'), meta })).toEqual(['running', 'to-come'])
  })
})

describe('bookings and flights on the day (W29)', () => {
  it('pins a booking later today in Tonight whatever its hour, with its time to leave', () => {
    const state = setBooking(EMPTY, 'p', { at: '2026-12-26T17:30:00+05:30' })
    const [row] = rank({ now: at('10:00'), mode: 'tonight', places: [place({})], state })
    expect(row).toMatchObject({ id: 'p', pinned: true, leaveBy: at('17:20').toISOString() })
    expect(rank({ now: at('10:00'), places: [place({})], state })[0].pinned).toBe(false) // For now still pins only three hours ahead
    expect(rank({ now: at('18:01'), mode: 'tonight', places: [place({})], state })[0].pinned).toBe(false) // half an hour past
  })

  const DABOLIM = { lat: 15.3808, lng: 73.8314 }
  const MOPA = { lat: 15.744, lng: 73.8606 }
  const anjuna = { lat: 15.576, lng: 73.74 }
  const flight = (over: Partial<Flight>): Flight => ({ id: 'f', dir: 'out', airport: 'GOI', number: 'AI 2', date: '2027-01-03', time: '15:40', ...over })
  const minutes = (iso: string) => (Date.parse(iso) - at('00:00', '2027-01-03').getTime()) / 60_000

  it('gives a flight out a leave-by: the flight time less two hours less the ride to the airport', () => {
    const [row] = flightRows([flight({})], at('11:00', '2027-01-03'), anjuna)
    const ride = rideMinutes(haversineKm(anjuna, DABOLIM))
    expect(ride).toBeGreaterThan(40) // about 24 km south of Anjuna
    expect(ride).toBeLessThan(60)
    expect(row).toEqual({
      id: 'f', dir: 'out', airport: 'GOI', number: 'AI 2', at: '2027-01-03T15:40:00+05:30',
      travelMin: ride, leaveBy: new Date(at('13:40', '2027-01-03').getTime() - ride * 60_000).toISOString(),
    })
  })
  it('measures the ride to Mopa for a Mopa flight, and to Dabolim for a Dabolim one', () => {
    const leave = (airport: Flight['airport']) => minutes(flightRows([flight({ airport })], at('11:00', '2027-01-03'), anjuna)[0].leaveBy!)
    expect(leave('GOX')).toBe(15 * 60 + 40 - 120 - rideMinutes(haversineKm(anjuna, MOPA)))
    expect(leave('GOI')).toBe(15 * 60 + 40 - 120 - rideMinutes(haversineKm(anjuna, DABOLIM)))
    expect(leave('GOX')).not.toBe(leave('GOI'))
  })
  it('gives a flight in its landing time, and no time to leave', () => {
    const rows = flightRows([flight({ dir: 'in', airport: 'GOX', number: 'AI 1', date: '2026-12-20', time: '13:05' })], at('09:00', '2026-12-20'), anjuna)
    expect(rows).toEqual([{ id: 'f', dir: 'in', airport: 'GOX', number: 'AI 1', at: '2026-12-20T13:05:00+05:30' }])
  })
  it('lists a flight only on its day, until half an hour after its time', () => {
    const flights = [flight({})]
    expect(flightRows(flights, at('20:00', '2027-01-02'), anjuna)).toEqual([])
    expect(flightRows(flights, at('03:00', '2027-01-03'), anjuna)).toHaveLength(1)
    expect(flightRows(flights, at('16:09', '2027-01-03'), anjuna)).toHaveLength(1)
    expect(flightRows(flights, at('16:10', '2027-01-03'), anjuna)).toEqual([])
  })
  it('counts a flight in the small hours toward the night before, when the leaving is done', () => {
    const flights = [flight({ time: '01:30' })]
    const [row] = flightRows(flights, at('20:00', '2027-01-02'), anjuna)
    expect(minutes(row.leaveBy!)).toBe(90 - 120 - rideMinutes(haversineKm(anjuna, DABOLIM))) // before midnight on the 2nd
    expect(flightRows(flights, at('11:00', '2027-01-03'), anjuna)).toEqual([])
  })
  it('lists a dawn departure from the trip day of its time to leave, which is the night before (review F2)', () => {
    const flights = [flight({ date: '2026-12-28', time: '05:00' })] // leave by about 02:10, on the night of the 27th
    const leaveBy = (now: Date) => flightRows(flights, now, anjuna)[0]?.leaveBy
    const due = new Date(at('03:00', '2026-12-28').getTime() - rideMinutes(haversineKm(anjuna, DABOLIM)) * 60_000).toISOString()
    expect(flightRows(flights, at('02:59', '2026-12-27'), anjuna)).toEqual([]) // the night of the 26th
    expect(leaveBy(at('22:00', '2026-12-27'))).toBe(due)
    expect(leaveBy(at('01:30', '2026-12-28'))).toBe(due)
    expect(leaveBy(at('03:01', '2026-12-28'))).toBe(due)
    expect(flightRows(flights, at('05:30', '2026-12-28'), anjuna)).toEqual([])
  })
  it('still lists a flight on the morning after the last trip day', () => {
    const flights = [flight({ date: '2027-01-04', time: '05:00' })]
    for (const [hhmm, date] of [['22:00', '2027-01-03'], ['02:59', '2027-01-04'], ['03:01', '2027-01-04'], ['05:29', '2027-01-04']]) {
      expect(flightRows(flights, at(hhmm, date), anjuna), `${date} ${hhmm}`).toHaveLength(1)
    }
  })
  it('orders the day\'s flights soonest first, and skips one it cannot read', () => {
    const flights = [flight({ id: 'late', time: '21:00' }), flight({ id: 'bad', time: '' }), flight({ id: 'early', time: '09:00' })]
    expect(flightRows(flights, at('04:00', '2027-01-03'), anjuna).map(r => r.id)).toEqual(['early', 'late'])
  })
})

describe('slotTime', () => {
  it('gives a sunset spot the sunset, and nothing once it has passed or is over 90 minutes off', () => {
    const p = place({ slots: ['sunset'] })
    expect(slotTime(p, at('17:00'), meta)).toEqual({ at: at('18:11').toISOString(), slot: 'sunset' })
    expect(slotTime(p, at('16:30'), meta)).toBeNull()
    expect(slotTime(p, at('18:20'), meta)).toBeNull()
  })
  it('gives any other slot its start, unless the place is shut then', () => {
    expect(slotTime(place({ slots: ['dinner'] }), at('18:00'), meta)).toEqual({ at: at('19:00').toISOString(), slot: 'dinner' })
    expect(slotTime(place({ slots: ['dinner'], hours: daily('20:00', '23:00') }), at('18:00'), meta)).toBeNull()
  })
})
