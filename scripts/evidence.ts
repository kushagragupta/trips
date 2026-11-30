import { z } from 'zod'
import type { Tier } from '../src/lib/schema'
import { CATEGORIES } from '../src/lib/vocab'
import { canonicalUrl } from './url'

export const EvidenceSchema = z
  .object({
    candidate: z.string().min(1), // the name as the source wrote it
    key: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), // the same place always gets the same key
    category: z.enum(CATEGORIES),
    area: z.string().optional(),
    source: z.enum(['reddit', 'instagram', 'x', 'youtube', 'quora', 'web', 'list']),
    url: z.string().url(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), // when the source said it
    sentiment: z.enum(['pos', 'neg', 'mixed']),
    note: z.string().min(1).max(240), // own words
    handle: z.string().optional(), // an Instagram handle the source gave, without the @
  })
  .strict()
export type Evidence = z.infer<typeof EvidenceSchema>

const WEIGHT = { list: 3, reddit: 2, youtube: 1.5, instagram: 1, x: 1, quora: 1, web: 1 } as const
const CAP = { list: 2, reddit: 3, youtube: 2, instagram: 3, x: 2, quora: 2, web: 3 } as const
const SOURCES = Object.keys(WEIGHT) as (keyof typeof WEIGHT)[]

export type Scored = {
  key: string
  category: Evidence['category']
  names: string[]
  score: number
  independent: number // distinct non-negative links
  negatives: number
  mentions: Evidence[] // one per distinct link
}

export function scoreCandidates(lines: Evidence[]): Scored[] {
  const groups = new Map<string, Evidence[]>()
  for (const l of lines) groups.set(l.key, [...(groups.get(l.key) ?? []), l])

  const out: Scored[] = []
  for (const [key, rows] of groups) {
    const mentions = [...new Map(rows.map(r => [canonicalUrl(r.url), r])).values()]
    const good = mentions.filter(m => m.sentiment !== 'neg')
    const negatives = mentions.length - good.length
    let score = 0
    for (const source of SOURCES) score += Math.min(good.filter(m => m.source === source).length, CAP[source]) * WEIGHT[source]
    score -= Math.min(negatives, 2) * 2
    if (good.some(m => (m.date ?? '') >= '2025-01-01')) score += 1 // a recent complaint earns nothing
    out.push({ key, category: rows[0].category, names: [...new Set(rows.map(r => r.candidate))], score, independent: good.length, negatives, mentions })
  }
  return out.sort((a, b) => b.score - a.score || a.key.localeCompare(b.key))
}

/** Tier per candidate key for one category's scored list (already sorted by score). Null means dropped. */
export function assignTiers(scored: Scored[]): Map<string, Tier | null> {
  const kept = scored.filter(s => s.score >= 2).length // the rest are dropped, so they earn no tier 1 places
  const topCount = kept >= 7 ? Math.max(1, Math.floor(kept * 0.15)) : 0
  const tiers = new Map<string, Tier | null>()
  scored.forEach((s, rank) => {
    if (rank < topCount && s.independent >= 3 && s.score >= 4) tiers.set(s.key, 1)
    else if (s.score >= 4) tiers.set(s.key, 2)
    else if (s.score >= 2) tiers.set(s.key, 3)
    else tiers.set(s.key, null)
  })
  return tiers
}
