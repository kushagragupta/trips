import { describe, expect, it } from 'vitest'
import { EvidenceSchema, assignTiers, scoreCandidates, type Evidence } from './evidence'

let n = 0
const line = (over: Partial<Evidence>): Evidence => ({
  candidate: 'Place', key: 'place', category: 'eat', source: 'web', url: `https://example.com/${n++}`,
  sentiment: 'pos', note: 'note', ...over,
})
const score = (lines: Evidence[]) => scoreCandidates(lines)[0].score

describe('evidence', () => {
  it('rejects a line with a missing link or a quote-length note', () => {
    expect(EvidenceSchema.safeParse({ ...line({}), url: 'not a url' }).success).toBe(false)
    expect(EvidenceSchema.safeParse({ ...line({}), note: 'x'.repeat(241) }).success).toBe(false)
    expect(EvidenceSchema.safeParse(line({})).success).toBe(true)
  })
  it('weights sources and counts a repeated link once', () => {
    expect(score([line({ source: 'list' })])).toBe(3)
    expect(score([line({ source: 'reddit' })])).toBe(2)
    expect(score([line({ source: 'youtube' })])).toBe(1.5)
    const same = 'https://example.com/same'
    expect(score([line({ source: 'reddit', url: same }), line({ source: 'reddit', url: same })])).toBe(2)
  })
  it('counts three spellings of one link as one mention, and keeps the link as written', () => {
    const [row] = scoreCandidates([
      line({ source: 'reddit', url: 'https://www.reddit.com/r/goa/comments/abc123/best_food/' }),
      line({ source: 'reddit', url: 'https://reddit.com/r/goa/comments/abc123/best_food?utm_source=share' }),
      line({ source: 'reddit', url: 'https://Reddit.com/r/goa/comments/abc123/best_food#comment-2' }),
    ])
    expect(row.score).toBe(2)
    expect(row.independent).toBe(1)
    expect(row.mentions).toHaveLength(1)
    expect(row.mentions[0].url).toMatch(/^https:\/\/(www\.)?reddit\.com\/r\/goa\/comments\/abc123\/best_food/i)
  })
  it('caps how many mentions count per source', () => {
    expect(score(Array.from({ length: 5 }, () => line({ source: 'reddit' })))).toBe(6)
    expect(score(Array.from({ length: 5 }, () => line({ source: 'web' })))).toBe(3)
  })
  it('subtracts for negative mentions, at most twice, and adds one for a recent mention', () => {
    expect(score([line({ source: 'reddit' }), line({ sentiment: 'neg' })])).toBe(0)
    expect(score([line({ source: 'list' }), ...Array.from({ length: 4 }, () => line({ sentiment: 'neg' }))])).toBe(-1)
    expect(score([line({ source: 'web', date: '2025-03-01' })])).toBe(2)
    expect(score([line({ source: 'web', date: '2023-03-01' })])).toBe(1)
  })
  it('groups by key, keeps every name used, and sorts by score', () => {
    const rows = scoreCandidates([
      line({ key: 'a', candidate: 'Alpha' }),
      line({ key: 'b', candidate: 'Beta', source: 'list' }),
      line({ key: 'a', candidate: 'Alpha Cafe' }),
    ])
    expect(rows.map(r => r.key)).toEqual(['b', 'a'])
    expect(rows[1].names).toEqual(['Alpha', 'Alpha Cafe'])
    expect(rows[1].independent).toBe(2)
  })
  it('assigns tiers by rank, mentions and score', () => {
    const many = (key: string, k: number, source: Evidence['source'] = 'reddit') => Array.from({ length: k }, () => line({ key, source }))
    const rows = scoreCandidates([
      ...many('top', 3), ...many('top', 1, 'list'), // 9, four mentions
      ...many('strong', 2), // 4
      ...many('ok', 1), // 2
      ...many('weak', 1, 'web'), // 1
      ...many('p5', 1), ...many('p6', 1), ...many('p7', 1), // 2 each
    ])
    const tiers = assignTiers(rows)
    expect(tiers.get('top')).toBe(1)
    expect(tiers.get('strong')).toBe(2)
    expect(tiers.get('ok')).toBe(3)
    expect(tiers.get('weak')).toBeNull()
    // a high score without three mentions cannot be tier 1
    const thin = assignTiers(scoreCandidates([...many('two-lists', 2, 'list'), ...many('f1', 1), ...many('f2', 1), ...many('f3', 1), ...many('f4', 1), ...many('f5', 1), ...many('f6', 1)]))
    expect(thin.get('two-lists')).toBe(2)
  })
})
