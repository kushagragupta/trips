import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  EventSchema, GuideSchema, ListSchema, MentionSchema, MetaSchema, PlaceSchema, VerifiedSchema, type Content,
} from '../src/lib/schema'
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
const placeById = (c: Content, id: string) => c.places.find(p => p.id === id)!
const eventById = (c: Content, id: string) => c.events.find(e => e.id === id)!
const SUNSET = 'sample-sunset-point-vagator' // tier 1, three mentions, no hours, no price
const DINNER = 'sample-dinner-assagao' // hours, price with a note, phone and whatsapp
const GIG = 'sample-gig-anjuna-dec-26' // confirmed
const MARKET_NIGHT = 'sample-market-night-dec-27' // rumoured, no end

describe('schema', () => {
  const place = () => sample().places[0]
  it('rejects unknown keys, long why-lines and tags outside the vocabulary', () => {
    expect(PlaceSchema.safeParse({ ...place(), extra: 1 }).success).toBe(false)
    expect(PlaceSchema.safeParse({ ...place(), why: 'x'.repeat(141) }).success).toBe(false)
    expect(PlaceSchema.safeParse({ ...place(), tags: ['not-a-tag'] }).success).toBe(false)
  })

  const ok = (schema: { safeParse: (v: unknown) => { success: boolean } }, value: unknown) => schema.safeParse(value).success
  const verified = (over: object = {}) => ({ on: '2026-11-30', sources: {}, unconfirmed: [], ...over })

  it.each(['javascript:alert(1)', 'tel:+910000000000', 'htps://example.com', 'ftp://example.com/file'])('rejects the link %s in every URL field', bad => {
    const c = sample()
    const [p, e, l, g] = [c.places[0], c.events[0], c.lists[0], c.guides[0]]
    expect(ok(MentionSchema, { source: 'web', url: bad })).toBe(false)
    expect(ok(VerifiedSchema, verified({ sources: { location: bad } }))).toBe(false)
    for (const key of ['maps', 'booking', 'website', 'instagram']) {
      expect(ok(PlaceSchema, { ...p, links: { ...p.links, [key]: bad } })).toBe(false)
    }
    expect(ok(EventSchema, { ...e, ticketUrl: bad })).toBe(false)
    expect(ok(EventSchema, { ...e, sourceUrl: bad })).toBe(false)
    expect(ok(ListSchema, { ...l, source: { ...l.source, url: bad } })).toBe(false)
    expect(ok(GuideSchema, { ...g, steps: [{ text: 'step', link: { label: 'label', url: bad } }] })).toBe(false)
  })
  it('accepts http and https links', () => {
    expect(ok(MentionSchema, { source: 'web', url: 'http://example.com/a' })).toBe(true)
    expect(ok(MentionSchema, { source: 'web', url: 'https://example.com/a?b=1#c' })).toBe(true)
  })

  it.each(['2026-12-32', '2026-02-30', '2027-02-29', '2026-13-01', '2026-00-10'])('rejects the date %s, which does not exist', bad => {
    const c = sample()
    expect(ok(VerifiedSchema, verified({ on: bad }))).toBe(false)
    expect(ok(MetaSchema, { ...c.meta, window: { ...c.meta.window, end: bad } })).toBe(false)
    expect(ok(MetaSchema, { ...c.meta, generatedOn: bad })).toBe(false)
    expect(ok(MetaSchema, { ...c.meta, sun: [{ ...c.meta.sun[0], date: bad }] })).toBe(false)
    expect(ok(EventSchema, { ...c.events[0], start: `${bad}T22:30:00+05:30` })).toBe(false)
    expect(ok(EventSchema, { ...c.events[0], end: `${bad}T23:30:00+05:30` })).toBe(false)
  })
  it('accepts real dates, leap day included', () => {
    expect(ok(VerifiedSchema, verified({ on: '2028-02-29' }))).toBe(true)
    expect(ok(EventSchema, { ...sample().events[0], start: '2026-12-31T23:59:59+05:30', end: undefined })).toBe(true)
  })

  it('takes unconfirmed only from the five fact names', () => {
    expect(ok(VerifiedSchema, verified({ unconfirmed: ['location', 'hours', 'contact', 'price', 'dates'] }))).toBe(true)
    expect(ok(VerifiedSchema, verified({ unconfirmed: ['opening times'] }))).toBe(false)
    expect(ok(VerifiedSchema, verified({ unconfirmed: ['Hours'] }))).toBe(false)
    expect(ok(VerifiedSchema, verified({ unconfirmed: 'hours' }))).toBe(false)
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
  it('requires a location source for tier 1', () => {
    const errors = errorsAfter(c => { delete placeById(c, SUNSET).verified.sources.location })
    expect(errors).toMatch(/place sample-sunset-point-vagator: tier 1 needs a confirmed location source/)
    expect(errors).not.toMatch(/independent mentions/)
  })
  it('requires three mentions for tier 1', () => {
    const errors = errorsAfter(c => { placeById(c, SUNSET).signal.mentions.pop() })
    expect(errors).toBe('place sample-sunset-point-vagator: tier 1 needs 3 independent mentions')
  })
  it('counts three spellings of one link as one tier 1 mention', () => {
    const spell = (urls: string[]) => errorsAfter(c => { placeById(c, SUNSET).signal.mentions.forEach((m, i) => { m.url = urls[i] }) })
    expect(spell([
      'https://www.reddit.com/r/goa/comments/abc123/sunset/',
      'https://reddit.com/r/goa/comments/abc123/sunset?utm_source=share',
      'https://Reddit.com/r/goa/comments/abc123/sunset#comment-2',
    ])).toBe('place sample-sunset-point-vagator: tier 1 needs 3 independent mentions')
    expect(spell([
      'https://www.reddit.com/r/goa/comments/abc123/sunset/',
      'https://www.reddit.com/r/goa/comments/def456/hilltop/',
      'https://www.reddit.com/r/goa/comments/ghi789/views/',
    ])).toBe('')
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
