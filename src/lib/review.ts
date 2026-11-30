import type { GoaEvent, Place } from './schema'

export type ReviewRow = { id: string; kind: 'place' | 'event'; name: string; reasons: string[] }

/** Everything the owner should glance at before the data ships, with the reason for each. */
export function needsReview(places: Place[], events: GoaEvent[]): ReviewRow[] {
  const rows: ReviewRow[] = []
  for (const p of places) {
    const reasons: string[] = []
    if (p.verified.unconfirmed.length) reasons.push(`Not confirmed: ${p.verified.unconfirmed.join(', ')}`)
    if (!p.signal.mentions.length) reasons.push('No mentions')
    if (p.signal.score < 3) reasons.push(`Weak signal (${p.signal.score})`)
    if (reasons.length) rows.push({ id: p.id, kind: 'place', name: p.name, reasons })
  }
  for (const e of events) {
    const reasons: string[] = []
    if (e.verified.unconfirmed.length) reasons.push(`Not confirmed: ${e.verified.unconfirmed.join(', ')}`)
    if (e.status === 'rumoured') reasons.push('Rumoured')
    if (reasons.length) rows.push({ id: e.id, kind: 'event', name: e.title, reasons })
  }
  return rows
}

export const tierOneShare = (places: Place[]) => (places.length ? places.filter(p => p.tier === 1).length / places.length : 0)
