import path from 'node:path'
import { describe, expect, it } from 'vitest'
import type { GoaEvent, Place } from '../src/lib/schema'
import { loadContent } from './load-content'
import { retier } from './retier'

const { content } = loadContent(path.resolve(process.cwd(), 'scripts/fixtures/goa'))
const base = content!.places[0]
const ev = content!.events[0]
const urls = (n: number) => Array.from({ length: n }, (_, i) => ({ source: 'reddit' as const, url: `https://example.com/${i}` }))
const place = (id: string, score: number, tier: Place['tier'], mentions = 3): Place =>
  ({ ...base, id, category: 'eat', tier, signal: { score, mentions: urls(mentions) } })

describe('retier', () => {
  // 20 eat places: a tenth is 2.
  const places = Array.from({ length: 20 }, (_, i) => place(`p${String(i).padStart(2, '0')}`, 100 - i, i < 6 ? 1 : 2))

  it('keeps Must-do for the top tenth of a category by score and moves the rest of tier 1 down', () => {
    const { places: out } = retier(places, [])
    expect(out.filter(p => p.tier === 1).map(p => p.id)).toEqual(['p00', 'p01'])
    expect(out.find(p => p.id === 'p05')!.tier).toBe(2)
    expect(out.find(p => p.id === 'p10')!.tier).toBe(2)
  })

  it('passes over a place with fewer than three distinct mentions', () => {
    const thin = [place('p00', 100, 1, 2), ...places.slice(1)]
    expect(retier(thin, []).places.filter(p => p.tier === 1).map(p => p.id)).toEqual(['p01', 'p02'])
  })

  it('breaks a score tie by mentions, then by id', () => {
    const tied = [place('b', 200, 2, 3), place('a', 200, 2, 3), place('c', 200, 2, 4), ...places.slice(3)]
    expect(retier(tied, []).places.filter(p => p.tier === 1).map(p => p.id).sort()).toEqual(['a', 'c'])
  })

  it('never ranks an event above its place, and leaves other events alone', () => {
    const events: GoaEvent[] = [{ ...ev, id: 'e1', placeId: 'p05', tier: 1 }, { ...ev, id: 'e2', placeId: undefined, tier: 1 }]
    const out = retier(places, events).events
    expect(out.map(e => e.tier)).toEqual([2, 1])
  })
})
