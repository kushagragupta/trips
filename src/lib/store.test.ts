import { describe, expect, it } from 'vitest'
import {
  EMPTY, KEY, currentStay, load, migrate, save, setBooking, setDone, setProfile, toggleSaved, upsertStay, removeStay,
  type Stay,
} from './store'

const memory = (initial: Record<string, string> = {}) => {
  const data = { ...initial }
  return { data, getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => { data[k] = v } }
}
const stay = (over: Partial<Stay>): Stay => ({ id: 's1', name: 'Stay', address: 'Addr', from: '2026-12-20', to: '2026-12-27', ...over })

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
  it('sets and clears done and booking without touching other flags', () => {
    let s = toggleSaved(EMPTY, 'a')
    s = setBooking(s, 'a', { at: '2026-12-26T21:00:00+05:30', partySize: 4 })
    s = setDone(s, 'a', '2026-12-26')
    expect(s.items.a).toEqual({ saved: true, booking: { at: '2026-12-26T21:00:00+05:30', partySize: 4 }, done: '2026-12-26' })
    s = setBooking(setDone(s, 'a', null), 'a', null)
    expect(s.items.a).toEqual({ saved: true })
  })
  it('keeps stays and the profile, and picks the stay for a day', () => {
    let s = upsertStay(EMPTY, stay({}))
    s = upsertStay(s, stay({ id: 's2', name: 'Second', from: '2026-12-27', to: '2027-01-03' }))
    s = upsertStay(s, stay({ name: 'Renamed' }))
    expect(s.stays.map(x => x.name)).toEqual(['Renamed', 'Second'])
    expect(currentStay(s, '2026-12-30')?.id).toBe('s2')
    expect(currentStay(s, '2026-12-01')?.id).toBe('s1')
    expect(removeStay(s, 's1').stays.map(x => x.id)).toEqual(['s2'])
    expect(setProfile(s, { name: 'Sam', partySize: 4 }).profile).toEqual({ name: 'Sam', partySize: 4 })
  })
})
