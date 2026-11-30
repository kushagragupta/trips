import { afterEach, describe, expect, it, vi } from 'vitest'
import { newId } from './trip-parts'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('newId', () => {
  it('works on plain http, where the browser leaves out crypto.randomUUID', () => {
    vi.stubGlobal('crypto', { getRandomValues: crypto.getRandomValues.bind(crypto) })
    const a = newId()
    const b = newId()
    expect(a).toMatch(/^[\w-]{8,}$/)
    expect(a).not.toBe(b)
  })
})
