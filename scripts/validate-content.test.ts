import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { PlaceSchema, type Content } from '../src/lib/schema'
import { loadContent } from './load-content'
import { validateContent } from './validate-content'

const sample = (): Content => {
  const { content, errors } = loadContent(path.resolve(process.cwd(), 'data/goa'))
  if (!content) throw new Error(errors.join('\n'))
  return structuredClone(content)
}
const errorsAfter = (change: (c: Content) => void) => {
  const c = sample()
  change(c)
  return validateContent(c).join('\n')
}

describe('schema', () => {
  const place = () => sample().places[0]
  it('rejects unknown keys, long why-lines and tags outside the vocabulary', () => {
    expect(PlaceSchema.safeParse({ ...place(), extra: 1 }).success).toBe(false)
    expect(PlaceSchema.safeParse({ ...place(), why: 'x'.repeat(141) }).success).toBe(false)
    expect(PlaceSchema.safeParse({ ...place(), tags: ['not-a-tag'] }).success).toBe(false)
  })
})

describe('validateContent', () => {
  it('accepts the sample data', () => {
    expect(validateContent(sample())).toEqual([])
  })
  it('flags an unknown area', () => {
    expect(errorsAfter(c => { c.places[0].area = 'nowhere' })).toMatch(/unknown area/)
  })
  it('flags coordinates outside Goa unless outsideGoa is set', () => {
    expect(errorsAfter(c => { c.places[0].lat = 19.07 })).toMatch(/outside Goa/)
    expect(errorsAfter(c => { c.places[0].lat = 19.07; c.places[0].outsideGoa = true })).toBe('')
  })
  it('requires proof for tier 1', () => {
    expect(errorsAfter(c => { c.places[0].tier = 1 })).toMatch(/tier 1/)
  })
  it('flags duplicate ids across places and events', () => {
    expect(errorsAfter(c => { c.places.push(c.places[0]) })).toMatch(/duplicate id/)
    expect(errorsAfter(c => { c.events[0].id = c.places[0].id })).toMatch(/duplicate id/)
  })
  it('flags events outside the trip window but keeps the last late night', () => {
    expect(errorsAfter(c => { c.events[0].start = '2027-01-04T10:00:00+05:30'; delete c.events[0].end })).toMatch(/outside the trip window/)
    expect(errorsAfter(c => { c.events[0].start = '2027-01-04T01:00:00+05:30'; delete c.events[0].end })).toBe('')
  })
  it('flags an event that ends before it starts', () => {
    expect(errorsAfter(c => { c.events[0].end = '2026-12-26T20:00:00+05:30' })).toMatch(/ends before it starts/)
  })
  it('flags references to places that do not exist', () => {
    expect(errorsAfter(c => { c.events[0].placeId = 'missing' })).toMatch(/unknown place/)
    expect(errorsAfter(c => { c.lists[0].items.push('missing') })).toMatch(/unknown place/)
    expect(errorsAfter(c => { c.watchlist[0].placeId = 'missing' })).toMatch(/unknown place/)
  })
  it('requires one sun row per trip day', () => {
    expect(errorsAfter(c => { c.meta.sun.pop() })).toMatch(/sun table/)
  })
})
