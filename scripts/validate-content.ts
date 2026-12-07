import { inGoa } from '../src/lib/geo'
import type { Content } from '../src/lib/schema'
import { addDays, eventSpan } from '../src/lib/time'
import { canonicalUrl } from './url'

/** Cross-file rules. Returns one message per problem; an empty list means the content is sound. */
export function validateContent(c: Content): string[] {
  const errors: string[] = []
  const areaIds = new Set<string>()
  for (const a of c.areas) {
    if (areaIds.has(a.id)) errors.push(`area ${a.id}: duplicate id`)
    areaIds.add(a.id)
    if (!inGoa(a)) errors.push(`area ${a.id}: centre outside Goa`)
  }
  const placeIds = new Set(c.places.map(p => p.id))
  const seen = new Set<string>()
  const unique = (id: string, what: string) => {
    if (seen.has(id)) errors.push(`${what} ${id}: duplicate id`)
    seen.add(id)
  }

  for (const p of c.places) {
    unique(p.id, 'place')
    if (!areaIds.has(p.area)) errors.push(`place ${p.id}: unknown area "${p.area}"`)
    if (!p.outsideGoa && !inGoa(p)) errors.push(`place ${p.id}: coordinates outside Goa`)
    if (p.openDays && (p.openDays.some(d => d < 0 || d > 6) || new Set(p.openDays).size < p.openDays.length)) {
      errors.push(`place ${p.id}: openDays must be weekdays 0 to 6, each once`)
    }
    if (p.tier === 1) {
      if (!p.verified.sources.location) errors.push(`place ${p.id}: tier 1 needs a confirmed location source`)
      if (new Set(p.signal.mentions.map(m => canonicalUrl(m.url))).size < 3) errors.push(`place ${p.id}: tier 1 needs 3 independent mentions`)
    }

    // Never guess: a fact is either sourced or listed as unconfirmed and left empty.
    const { sources, unconfirmed } = p.verified
    const bad = (message: string) => errors.push(`place ${p.id}: ${message}`)
    if (!sources.location) bad('location needs a source in verified.sources.location')
    if (unconfirmed.includes('location')) bad('location may not be listed as unconfirmed')
    if (unconfirmed.includes('hours') && p.hours) bad('hours are listed as unconfirmed, so hours must be null')
    if (p.hours && !sources.hours) bad('hours need a source in verified.sources.hours')
    if (unconfirmed.includes('price') && p.price !== null) bad('price is listed as unconfirmed, so price must be null')
    if (unconfirmed.includes('price') && p.priceNote !== undefined) bad('price is listed as unconfirmed, so there must be no priceNote')
    if (p.price === null && p.priceNote !== undefined) bad('price is null, so there must be no priceNote')
    if (p.price !== null && !sources.price) bad('price needs a source in verified.sources.price')
    const contact = p.links.phone !== undefined || p.links.whatsapp !== undefined
    if (unconfirmed.includes('contact') && contact) bad('contact is listed as unconfirmed, so there must be no phone or whatsapp')
    if (contact && !sources.contact) bad('phone and whatsapp need a source in verified.sources.contact')
  }

  const { start, end } = c.meta.window
  const windowOk = start <= end
  if (!windowOk) errors.push(`meta: window start ${start} is after its end ${end}`)
  const opens = Date.parse(`${start}T00:00:00+05:30`)
  const closes = Date.parse(`${addDays(end, 1)}T03:00:00+05:30`) // the last night runs to 03:00
  for (const e of c.events) {
    unique(e.id, 'event')
    if (!areaIds.has(e.area)) errors.push(`event ${e.id}: unknown area "${e.area}"`)
    if (!inGoa(e)) errors.push(`event ${e.id}: coordinates outside Goa`)
    if (e.placeId && !placeIds.has(e.placeId)) errors.push(`event ${e.id}: unknown place "${e.placeId}"`)
    const { start: begins, end: finishes } = eventSpan(e) // how long an event with no end lasts is decided there, once
    if (windowOk && (begins >= closes || finishes <= opens)) errors.push(`event ${e.id}: falls outside the trip window`)
    if (e.end && e.end <= e.start) errors.push(`event ${e.id}: ends before it starts`)

    const { sources, unconfirmed } = e.verified
    if (unconfirmed.includes('dates') && e.status !== 'rumoured') errors.push(`event ${e.id}: dates are listed as unconfirmed, so status must be rumoured`)
    if (e.status === 'confirmed' && !sources.dates) errors.push(`event ${e.id}: status confirmed needs a source in verified.sources.dates`)
    if (unconfirmed.includes('price') && e.price !== undefined) errors.push(`event ${e.id}: price is listed as unconfirmed, so there must be no price`)
  }

  const listIds = new Set<string>()
  for (const l of c.lists) {
    if (listIds.has(l.id)) errors.push(`list ${l.id}: duplicate id`)
    listIds.add(l.id)
    for (const id of l.items) if (!placeIds.has(id)) errors.push(`list ${l.id}: unknown place "${id}"`)
    if (l.ranks && l.ranks.length !== l.items.length) errors.push(`list ${l.id}: ranks must be one per item, ${l.ranks.length} given for ${l.items.length}`)
  }

  const guideIds = new Set<string>()
  for (const g of c.guides) {
    if (guideIds.has(g.id)) errors.push(`guide ${g.id}: duplicate id`)
    guideIds.add(g.id)
    for (const id of g.related ?? []) if (!placeIds.has(id)) errors.push(`guide ${g.id}: unknown place "${id}"`)
    for (const day of g.relatedDays ?? []) {
      if (windowOk && (day < start || day > end)) errors.push(`guide ${g.id}: related day ${day} is outside the trip window`)
    }
  }

  for (const w of c.watchlist) {
    if (w.placeId && !placeIds.has(w.placeId)) errors.push(`watchlist ${w.handle}: unknown place "${w.placeId}"`)
  }

  const days: string[] = []
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(d)
  if (windowOk && c.meta.sun.map(r => r.date).join() !== days.join()) {
    errors.push(`meta: sun table must have one row per trip day, ${days[0]} to ${days[days.length - 1]}`)
  }

  return errors
}
