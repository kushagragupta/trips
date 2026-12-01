import fs from 'node:fs'
import path from 'node:path'
import { CATEGORIES, type GoaEvent, type Place } from '../src/lib/schema'
import { canonicalUrl } from './url'

/** The share of each category that may be Must-do (tier 1). The owner set 10% on 1 December 2026. */
export const MUST_DO_SHARE = 0.1

const links = (p: Place) => new Set(p.signal.mentions.map(m => canonicalUrl(m.url))).size

/**
 * Must-do is the top tenth of each category by research score, among places with three or more
 * distinct mentions; a Must-do place past that cut becomes tier 2, and other tiers stay. Events at
 * a place never rank above it. Ties fall to more mentions, then to the id, so a re-run gives the same answer.
 */
export function retier(places: Place[], events: GoaEvent[]): { places: Place[]; events: GoaEvent[] } {
  const tier = new Map<string, Place['tier']>()
  for (const category of CATEGORIES) {
    const own = places.filter(p => p.category === category)
    const top = new Set(
      own
        .filter(p => links(p) >= 3)
        .sort((a, b) => b.signal.score - a.signal.score || links(b) - links(a) || a.id.localeCompare(b.id))
        .slice(0, Math.floor(own.length * MUST_DO_SHARE))
        .map(p => p.id),
    )
    for (const p of own) tier.set(p.id, top.has(p.id) ? 1 : p.tier === 1 ? 2 : p.tier)
  }
  return {
    places: places.map(p => ({ ...p, tier: tier.get(p.id)! })),
    events: events.map(e => {
      const floor = e.placeId ? tier.get(e.placeId) : undefined
      return floor && e.tier < floor ? { ...e, tier: floor } : e
    }),
  }
}

// pnpm tier [dir]: rewrites the place and event files in place (default data/goa).
if (process.argv[1]?.endsWith('retier.ts')) {
  const dir = path.resolve(process.argv[2] ?? 'data/goa')
  const read = <T>(f: string): T => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
  const write = (f: string, v: unknown) => fs.writeFileSync(path.join(dir, f), `${JSON.stringify(v, null, 2)}\n`)
  const files = CATEGORIES.map(c => `places/${c}.json`)
  const before = read<GoaEvent[]>('events.json')
  const out = retier(files.flatMap(f => read<Place[]>(f)), before)
  for (const [i, f] of files.entries()) write(f, out.places.filter(p => p.category === CATEGORIES[i]))
  write('events.json', out.events)
  const one = out.places.filter(p => p.tier === 1).length
  const moved = out.events.filter((e, i) => e.tier !== before[i].tier).length
  console.log(`must-do: ${one} of ${out.places.length} places; ${moved} events moved down with their place`)
}
