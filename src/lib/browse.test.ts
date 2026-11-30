import { describe, expect, it } from 'vitest'
import { PLACES } from './data'
import { applyFilters, matches } from './browse'
import { goaInstant } from './time'

const noon = goaInstant('2026-12-26', '12:00') // a Saturday

describe('browse', () => {
  it('matches every typed word, in any order and case', () => {
    expect(matches('market night', 'Sample Night Market', 'Anjuna')).toBe(true)
    expect(matches('ANJUNA', 'Sample Night Market', 'Anjuna')).toBe(true)
    expect(matches('night palolem', 'Sample Night Market', 'Anjuna')).toBe(false)
    expect(matches('  ', 'anything')).toBe(true)
  })
  it('filters by area, price and tier', () => {
    expect(applyFilters(PLACES, { area: 'assagao' }, noon).map(p => p.id).sort())
      .toEqual(['sample-breakfast-cafe-assagao', 'sample-dinner-assagao'])
    expect(applyFilters(PLACES, { maxPrice: 2 }, noon).every(p => p.price !== null && p.price <= 2)).toBe(true)
    expect(applyFilters(PLACES, { maxTier: 1 }, noon).map(p => p.id)).toEqual(['sample-sunset-point-vagator'])
  })
  it('keeps only places open at the given moment', () => {
    const open = applyFilters(PLACES, { openNow: true }, noon).map(p => p.id).sort()
    expect(open).toEqual(['sample-beach-shack-morjim', 'sample-breakfast-cafe-assagao'])
  })
})
