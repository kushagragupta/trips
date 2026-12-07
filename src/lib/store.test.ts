import { describe, expect, it } from 'vitest'
import {
  EMPTY, KEY, currentStay, load, migrate, removeFlight, removeStay, save, setBooking, setDay, setDone, setProfile, setTheme,
  stayAt, toggleSaved, upsertFlight, upsertStay,
  type Flight, type Stay, type UserState,
} from './store'

const memory = (initial: Record<string, string> = {}) => {
  const data = { ...initial }
  return { data, getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => { data[k] = v } }
}
const stay = (over: Partial<Stay>): Stay => ({ id: 's1', name: 'Stay', address: 'Addr', from: '2026-12-20', to: '2026-12-27', ...over })
const flight = (over: Partial<Flight>): Flight => ({ id: 'f1', dir: 'in', airport: 'GOX', number: 'AI 1', date: '2026-12-20', time: '00:40', ...over })
const deepFreeze = <T>(x: T): T => {
  if (x && typeof x === 'object') Object.values(Object.freeze(x)).forEach(deepFreeze)
  return x
}

describe('store', () => {
  it('loads the empty state from nothing, from junk and from an unknown version', () => {
    expect(load(memory())).toEqual(EMPTY)
    expect(load(memory({ [KEY]: '{not json' }))).toEqual(EMPTY)
    expect(migrate({ v: 99, items: { a: { saved: true } } })).toEqual(EMPTY)
  })
  it('round-trips through storage', () => {
    const m = memory()
    const s = toggleSaved(EMPTY, 'a')
    expect(save(m, s)).toBe(true)
    expect(load(m)).toEqual(s)
  })
  it('fills gaps in an older stored shape', () => {
    expect(migrate({ v: 1, items: { a: { saved: true } } })).toEqual({ ...EMPTY, items: { a: { saved: true } } })
  })
  it('loads a wrong-shaped field as its empty value, and keeps the good fields beside it', () => {
    expect(migrate({ v: 1, profile: 'Sam', stays: 'x', flights: {}, items: [1], theme: 'neon' })).toEqual(EMPTY)
    expect(migrate({ v: 1, profile: null, stays: null, flights: null, items: null, theme: null })).toEqual(EMPTY)
    expect(migrate({ v: 1, profile: ['Sam'], items: 'abc' })).toEqual(EMPTY)
    expect(migrate({ v: 1, stays: 7, items: { a: { saved: true } }, theme: 'dark' })).toEqual({ ...EMPTY, items: { a: { saved: true } }, theme: 'dark' })
    const stored = load(memory({ [KEY]: JSON.stringify({ v: 1, stays: {}, items: [] }) }))
    expect(currentStay(stored, '2026-12-26')).toBeUndefined()
    expect(toggleSaved(stored, 'a').items).toEqual({ a: { saved: true } })
  })
  it('reports a failed write instead of throwing', () => {
    const full = { getItem: () => null, setItem: () => { throw new Error('quota') } }
    expect(save(full, EMPTY)).toBe(false)
  })
  it('toggles saved and drops empty entries', () => {
    const on = toggleSaved(EMPTY, 'a')
    expect(on.items).toEqual({ a: { saved: true } })
    expect(toggleSaved(on, 'a').items).toEqual({})
    expect(EMPTY.items).toEqual({})
  })
  it('takes an item off its day when it is unsaved: nothing is on a plan that is not kept (review F5)', () => {
    const planned = setDay(EMPTY, 'a', '2026-12-27')
    expect(toggleSaved(planned, 'a').items).toEqual({})
    const booked = setBooking(planned, 'a', { at: '2026-12-27T20:00:00+05:30' })
    expect(toggleSaved(booked, 'a').items).toEqual({ a: { booking: { at: '2026-12-27T20:00:00+05:30' } } })
  })
  it('sets and clears done and booking without touching other flags', () => {
    let s = toggleSaved(EMPTY, 'a')
    s = setBooking(s, 'a', { at: '2026-12-26T21:00:00+05:30', partySize: 4 })
    s = setDone(s, 'a', '2026-12-26')
    expect(s.items.a).toEqual({ saved: true, booking: { at: '2026-12-26T21:00:00+05:30', partySize: 4 }, done: '2026-12-26' })
    s = setBooking(setDone(s, 'a', null), 'a', null)
    expect(s.items.a).toEqual({ saved: true })
  })
  it('never writes to the state it is given', () => {
    const booking = { at: '2026-12-26T21:00:00+05:30', partySize: 4 }
    const s: UserState = deepFreeze({
      v: 1, profile: { name: 'Sam', partySize: 2 }, theme: 'dark',
      stays: [stay({}), stay({ id: 's2', from: '2026-12-27', to: '2027-01-03' })],
      flights: [flight({}), flight({ id: 'f2', dir: 'out', date: '2027-01-03' })],
      items: { a: { saved: true, done: '2026-12-25', booking }, b: { saved: true } },
    })
    const before = JSON.stringify(s)
    const updates: Record<string, () => UserState> = {
      saveNew: () => toggleSaved(s, 'c'),
      unsave: () => toggleSaved(s, 'a'),
      unsaveLast: () => toggleSaved(s, 'b'),
      done: () => setDone(s, 'b', '2026-12-26'),
      undone: () => setDone(s, 'a', null),
      book: () => setBooking(s, 'b', deepFreeze({ ...booking })),
      unbook: () => setBooking(s, 'a', null),
      editStay: () => upsertStay(s, deepFreeze(stay({ name: 'Renamed' }))),
      addStay: () => upsertStay(s, deepFreeze(stay({ id: 's3' }))),
      removeStay: () => removeStay(s, 's1'),
      editFlight: () => upsertFlight(s, deepFreeze(flight({ number: 'AI 2' }))),
      addFlight: () => upsertFlight(s, deepFreeze(flight({ id: 'f3' }))),
      removeFlight: () => removeFlight(s, 'f1'),
      profile: () => setProfile(s, deepFreeze({ name: 'Alex', partySize: 3 })),
      theme: () => setTheme(s, 'light'),
    }
    for (const [name, update] of Object.entries(updates)) {
      expect(update, name).not.toThrow()
      expect(update(), name).not.toEqual(s)
    }
    expect(() => currentStay(s, '2026-12-27')).not.toThrow()
    expect(() => migrate(s)).not.toThrow()
    expect(JSON.stringify(s)).toBe(before)
  })
  it('picks the stay being checked into on a changeover day, whatever order they were added in', () => {
    const first = stay({})
    const second = stay({ id: 's2', from: '2026-12-27', to: '2027-01-03' })
    for (const stays of [[first, second], [second, first]]) {
      const s = { ...EMPTY, stays }
      expect(currentStay(s, '2026-12-26')?.id).toBe('s1')
      expect(currentStay(s, '2026-12-27')?.id).toBe('s2')
      expect(currentStay(s, '2026-12-28')?.id).toBe('s2')
      expect(currentStay(s, '2026-12-01')).toBe(stays[0])
    }
  })
  it('keeps stays and the profile, and picks the stay for a day', () => {
    let s = upsertStay(EMPTY, stay({}))
    s = upsertStay(s, stay({ id: 's2', name: 'Second', from: '2026-12-27', to: '2027-01-03' }))
    s = upsertStay(s, stay({ name: 'Renamed' }))
    expect(s.stays.map(x => x.name)).toEqual(['Renamed', 'Second'])
    expect(currentStay(s, '2026-12-30')?.id).toBe('s2')
    expect(currentStay(s, '2026-12-01')?.id).toBe('s1')
    expect(currentStay(EMPTY, '2026-12-26')).toBeUndefined()
    expect(removeStay(s, 's1').stays.map(x => x.id)).toEqual(['s2'])
    expect(setProfile(s, { name: 'Sam', partySize: 4 }).profile).toEqual({ name: 'Sam', partySize: 4 })
  })
  it('plans an item for a day, and planning saves it', () => {
    expect(setDay(EMPTY, 'a', '2026-12-27').items).toEqual({ a: { saved: true, day: '2026-12-27' } })
    const moved = setDay(setDay(EMPTY, 'a', '2026-12-27'), 'a', '2026-12-29')
    expect(moved.items.a).toEqual({ saved: true, day: '2026-12-29' })
  })
  it('clears the day and leaves the item saved', () => {
    expect(setDay(setDay(EMPTY, 'a', '2026-12-27'), 'a', null).items).toEqual({ a: { saved: true } })
    const booked = setBooking(EMPTY, 'a', { at: '2026-12-26T21:00:00+05:30' })
    expect(setDay(booked, 'a', null).items.a).toEqual({ booking: { at: '2026-12-26T21:00:00+05:30' } })
  })
  it('drops an item with nothing left once its day is cleared', () => {
    expect(setDay(EMPTY, 'a', null).items).toEqual({})
    expect(toggleSaved(setDay(setDay(EMPTY, 'a', '2026-12-27'), 'a', null), 'a').items).toEqual({})
  })
  it('keeps a stored day through migrate and storage', () => {
    expect(migrate({ v: 1, items: { a: { saved: true, day: '2026-12-27' } } }).items).toEqual({ a: { saved: true, day: '2026-12-27' } })
    const m = memory()
    save(m, setDay(EMPTY, 'a', '2026-12-27'))
    expect(load(m).items.a.day).toBe('2026-12-27')
  })
  it('sets the day without writing to the state it is given', () => {
    const s = deepFreeze(toggleSaved(EMPTY, 'a'))
    expect(() => setDay(s, 'a', '2026-12-27')).not.toThrow()
    expect(s.items).toEqual({ a: { saved: true } })
  })
  it('on a changeover day keeps the stay being left in use until 12:00 (W29)', () => {
    const first = stay({})
    const second = stay({ id: 's2', from: '2026-12-27', to: '2027-01-03' })
    const at = (date: string, hhmm: string) => new Date(`${date}T${hhmm}:00+05:30`)
    for (const stays of [[first, second], [second, first]]) {
      const s = { ...EMPTY, stays }
      expect(stayAt(s, at('2026-12-26', '23:00'))?.id).toBe('s1')
      expect(stayAt(s, at('2026-12-27', '01:00'))?.id).toBe('s1') // still the night of the 26th
      expect(stayAt(s, at('2026-12-27', '09:00'))?.id).toBe('s1') // was s2: the visitor has not left Anjuna yet
      expect(stayAt(s, at('2026-12-27', '11:59'))?.id).toBe('s1')
      expect(stayAt(s, at('2026-12-27', '12:00'))?.id).toBe('s2')
      expect(stayAt(s, at('2026-12-28', '01:00'))?.id).toBe('s2') // the first night in the new stay
      expect(stayAt(s, at('2026-12-28', '09:00'))?.id).toBe('s2')
    }
  })
  it('is the stay for the day at any other time, as currentStay gives it', () => {
    const s = { ...EMPTY, stays: [stay({}), stay({ id: 's2', from: '2026-12-27', to: '2027-01-03' })] }
    const noon = (date: string) => new Date(`${date}T12:00:00+05:30`)
    expect(stayAt(s, new Date('2026-12-20T08:00:00+05:30'))?.id).toBe('s1') // the first morning: nothing is being left
    expect(stayAt(s, new Date('2027-01-03T08:00:00+05:30'))?.id).toBe('s2') // the last morning: still there
    expect(stayAt(s, noon('2026-12-01'))?.id).toBe('s1')
    expect(stayAt(EMPTY, noon('2026-12-27'))).toBeUndefined()
  })
})
