import { describe, expect, it } from 'vitest'
import { EVENTS, GUIDES, LISTS, PLACES, getPlace } from './data'
import { applyFilters, fold, hiddenLine, matches, search } from './browse'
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

describe('search folds case and accents (W22)', () => {
  it('reads an accented letter as its plain one, both ways', () => {
    expect(fold('Palácio do Deão')).toBe('palacio do deao')
    expect(fold('Praça CAFÉ')).toBe('praca cafe')
    expect(matches('palacio deao', 'Palácio do Deão')).toBe(true)
    expect(matches('café', 'Sample Breakfast Cafe')).toBe(true)
    expect(matches('cafe', 'Sample Café')).toBe(true)
  })
  it('reads past an apostrophe', () => {
    expect(matches('titos', "Sample Tito's")).toBe(true)
    expect(matches("tito's", 'Sample Titos')).toBe(true)
  })
})

describe('search over everything (W22)', () => {
  const ids = (rows: { id: string }[]) => rows.map(r => r.id)
  const falls = getPlace('sample-waterfall-day-trip')!
  const dinner = getPlace('sample-dinner-assagao')!

  it('finds nothing for an empty search', () => {
    expect(search('  ')).toEqual({ places: [], events: [], lists: [], guides: [] })
  })
  it('finds a place by its name, area, own town, tags, why, tips and price note', () => {
    expect(ids(search('breakfast cafe').places)).toEqual(['sample-breakfast-cafe-assagao'])
    expect(ids(search('morjim').places)).toEqual(['sample-beach-shack-morjim'])
    expect(ids(search('collem').places)).toEqual([falls.id]) // its locality; the listed area is Mollem
    expect(ids(search('mollem').places)).toEqual([falls.id])
    expect(ids(search('night-market').places)).toEqual(['sample-night-market-anjuna'])
    expect(ids(search('hilltop').places)).toEqual(['sample-sunset-point-vagator']) // why
    expect(ids(search('carry cash').places)).toEqual(['sample-night-market-anjuna']) // a tip
    expect(ids(search('price note').places)).toEqual([dinner.id])
  })
  it('finds a tag by the label it is shown with', () => {
    const veg = { ...dinner, id: 'sample-veg', name: 'Sample Thali Kitchen', tags: ['vegetarian' as const] }
    const pool = { places: [veg, falls], events: [], lists: [], guides: [] }
    expect(ids(search('veg-friendly', pool).places)).toEqual(['sample-veg'])
    expect(ids(search('vegetarian', pool).places)).toEqual(['sample-veg'])
  })
  it('finds an accented name typed plain', () => {
    const palace = { ...falls, id: 'sample-palace', name: 'Sample Palácio do Deão', locality: 'Sampleçao' }
    const pool = { places: [palace, dinner], events: [], lists: [], guides: [] }
    expect(ids(search('palacio deao', pool).places)).toEqual(['sample-palace'])
    expect(ids(search('PALÁCIO', pool).places)).toEqual(['sample-palace'])
    expect(ids(search('samplecao', pool).places)).toEqual(['sample-palace'])
  })
  it('puts a place named for the search ahead of one that only mentions it, then the most worth doing', () => {
    // Every sample place says "Sample entry" in its why; only this one is named for it.
    const named = { ...falls, id: 'sample-named', name: 'Sample Entry Gate', tier: 3 as const }
    const found = ids(search('sample entry', { places: [...PLACES, named], events: [], lists: [], guides: [] }).places)
    expect(found[0]).toBe('sample-named')
    expect(found[1]).toBe('sample-sunset-point-vagator') // the only tier 1
    expect(found).toHaveLength(PLACES.length + 1)
  })
  it('finds an event by its title, venue and line-up', () => {
    expect(ids(search('live gig').events)).toEqual(['sample-gig-anjuna-dec-26'])
    expect(ids(search('sample venue').events)).toEqual(['sample-nye-party-vagator'])
    expect(ids(search('dj two').events)).toEqual(['sample-nye-party-vagator'])
    expect(ids(search("new year's").events)).toEqual(['sample-nye-party-vagator'])
  })
  it('finds a list by its title and its source', () => {
    expect(ids(search('award').lists)).toEqual(['sample-award-list'])
    expect(ids(search('sample source').lists)).toEqual(['sample-award-list'])
    expect(search('award').places).toEqual([])
  })
  it('finds a guide by its title and the text of its steps', () => {
    expect(ids(search('getting around').guides)).toEqual(['getting-around'])
    expect(ids(search('research fills').guides)).toEqual(['getting-around'])
    expect(ids(search('sample link').guides)).toEqual(['getting-around'])
  })
  it('returns the four groups together, each in its own order', () => {
    const all = search('sample')
    expect(all.places).toHaveLength(PLACES.length)
    expect(ids(all.events)).toEqual(ids(EVENTS)) // soonest first, as the data module holds them
    expect(all.lists).toEqual(LISTS)
    expect(all.guides).toEqual(GUIDES)
  })
})

describe('what a filter hid for lack of data (W28)', () => {
  it('counts the places with unknown hours that Open now dropped', () => {
    const open = applyFilters(PLACES, { openNow: true }, noon)
    expect(open.hidden).toEqual({ hours: 2, price: 0 }) // the sunset point and the waterfall trip
  })
  it('does not count a place that is known to be shut that day', () => {
    const monday = goaInstant('2026-12-28', '12:00') // the waterfall trip does not run on Mondays
    expect(applyFilters(PLACES, { openNow: true }, monday).hidden).toEqual({ hours: 1, price: 0 })
  })
  it('counts the places with no price that a price cap dropped', () => {
    expect(applyFilters(PLACES, { maxPrice: 2 }, noon).hidden).toEqual({ hours: 0, price: 2 })
  })
  it('counts only among the places the other filters keep', () => {
    expect(applyFilters(PLACES, { area: 'assagao', maxPrice: 2, openNow: true }, noon).hidden).toEqual({ hours: 0, price: 0 })
    expect(applyFilters(PLACES, { area: 'vagator', maxPrice: 2, openNow: true }, noon).hidden).toEqual({ hours: 1, price: 1 })
    expect(applyFilters(PLACES, { maxTier: 1, maxPrice: 3 }, noon).hidden).toEqual({ hours: 0, price: 1 })
  })
  it('hides nothing when no filter needs the data', () => {
    expect(applyFilters(PLACES, { area: 'vagator' }, noon).hidden).toEqual({ hours: 0, price: 0 })
    expect(applyFilters(PLACES, {}, noon)).toHaveLength(PLACES.length)
  })
})

describe('what a filter hid for want of data (W28)', () => {
  it('says nothing when nothing was hidden', () => {
    expect(hiddenLine({ hours: 0, price: 0 })).toBeNull()
  })
  it('gives the count and the reason', () => {
    expect(hiddenLine({ hours: 42, price: 0 })).toBe('42 more not shown: hours not confirmed.')
    expect(hiddenLine({ hours: 0, price: 1 })).toBe('1 more not shown: no price recorded.')
  })
  it('gives each reason its own count when both apply', () => {
    expect(hiddenLine({ hours: 3, price: 5 })).toBe('Not shown: 3 with hours not confirmed, 5 with no price recorded.')
  })
})
