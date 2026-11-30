import { describe, expect, it } from 'vitest'
import { setPending, takePending } from './pending'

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
  it('is handed back once, and only to the item it belongs to', () => {
    const store = fakeStore()
    setPending({ id: 'a', at: '2026-12-26T19:00:00+05:30', partySize: 4 }, store)
    expect(takePending('b', store)).toBeNull()
    expect(takePending('a', store)).toEqual({ id: 'a', at: '2026-12-26T19:00:00+05:30', partySize: 4 })
    expect(takePending('a', store)).toBeNull() // asked once
  })
  it('keeps only the latest', () => {
    const store = fakeStore()
    setPending({ id: 'a' }, store)
    setPending({ id: 'b' }, store)
    expect(takePending('a', store)).toBeNull()
    expect(takePending('b', store)).toEqual({ id: 'b' })
  })
  it('reads blocked or damaged storage as nothing pending', () => {
    expect(takePending('a', null)).toBeNull()
    expect(takePending('a', fakeStore({ 'goa.pending': '{not json' }))).toBeNull()
    expect(takePending('a', fakeStore({ 'goa.pending': 'null' }))).toBeNull()
    expect(() => setPending({ id: 'a' }, null)).not.toThrow()
  })
})
