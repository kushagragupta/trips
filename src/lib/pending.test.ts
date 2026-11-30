import { describe, expect, it } from 'vitest'
import { clearPending, readPending, setPending } from './pending'

function fakeStore(initial: Record<string, string> = {}) {
  const rows = new Map(Object.entries(initial))
  return {
    rows,
    getItem: (k: string) => rows.get(k) ?? null,
    setItem: (k: string, v: string) => void rows.set(k, v),
    removeItem: (k: string) => void rows.delete(k),
  }
}

describe('pending booking', () => {
  it('names the item it was raised for, and is kept until it is answered', () => {
    const store = fakeStore()
    setPending({ id: 'a', at: '2026-12-26T19:00:00+05:30', partySize: 4 }, store)
    expect(readPending(store)).toEqual({ id: 'a', at: '2026-12-26T19:00:00+05:30', partySize: 4 })
    // A screen change or a re-ranked row does not lose it
    expect(readPending(store)).toEqual({ id: 'a', at: '2026-12-26T19:00:00+05:30', partySize: 4 })
    clearPending(store)
    expect(readPending(store)).toBeNull() // asked once: answered, it is gone
  })
  it('keeps only the latest', () => {
    const store = fakeStore()
    setPending({ id: 'a' }, store)
    setPending({ id: 'b' }, store)
    expect(readPending(store)).toEqual({ id: 'b' })
  })
  it('reads blocked or damaged storage as nothing pending', () => {
    expect(readPending(null)).toBeNull()
    expect(readPending(fakeStore({ 'goa.pending': '{not json' }))).toBeNull()
    expect(readPending(fakeStore({ 'goa.pending': 'null' }))).toBeNull()
    expect(readPending(fakeStore({ 'goa.pending': '{"at":"2026-12-26T19:00:00+05:30"}' }))).toBeNull()
    expect(() => setPending({ id: 'a' }, null)).not.toThrow()
    expect(() => clearPending(null)).not.toThrow()
  })
  it('says whether it was kept, so a refused write is not silent', () => {
    expect(setPending({ id: 'a' }, fakeStore())).toBe(true)
    expect(setPending({ id: 'a' }, null)).toBe(false)
    const full = { ...fakeStore(), setItem: () => { throw new DOMException('full', 'QuotaExceededError') } }
    expect(setPending({ id: 'a' }, full)).toBe(false)
  })
})
