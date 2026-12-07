import path from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import {
  EventSchema, GuideSchema, ListSchema, MentionSchema, MetaSchema, PlaceSchema, VerifiedSchema, type Content,
} from '../src/lib/schema'
import { eventSpan } from '../src/lib/time'
import { loadContent } from './load-content'
import { validateContent } from './validate-content'

// eventSpan runs as written, behind a spy, so one test can show the validator asks it how long an event lasts.
vi.mock('../src/lib/time', async original => {
  const time = await original<typeof import('../src/lib/time')>()
  return { ...time, eventSpan: vi.fn(time.eventSpan) }
})

const sample = (): Content => {
  const { content, errors } = loadContent(path.resolve(process.cwd(), 'scripts/fixtures/goa'))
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
const WATERFALL = 'sample-waterfall-day-trip' // no hours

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

  // The optional fields the walkthrough asked for. Each is left out when it does not apply, never set to false or ''.
  const event = () => sample().events[0]
  it('takes timeTba on an event, as true only: the clock time in start is a placeholder', () => {
    expect(ok(EventSchema, { ...event(), timeTba: true })).toBe(true)
    expect(ok(EventSchema, { ...event(), timeTba: false })).toBe(false)
    expect(ok(PlaceSchema, { ...place(), timeTba: true })).toBe(false) // a place has no start
  })
  it('takes approx on a place and on an event, as true only: the pin is a street or village centre', () => {
    expect(ok(PlaceSchema, { ...place(), approx: true })).toBe(true)
    expect(ok(PlaceSchema, { ...place(), approx: false })).toBe(false)
    expect(ok(EventSchema, { ...event(), approx: true })).toBe(true)
    expect(ok(EventSchema, { ...event(), approx: false })).toBe(false)
  })
  it('takes a locality and a meeting point on a place, never empty', () => {
    expect(ok(PlaceSchema, { ...place(), locality: 'Dandeli, Karnataka' })).toBe(true)
    expect(ok(PlaceSchema, { ...place(), locality: '' })).toBe(false)
    expect(ok(PlaceSchema, { ...place(), meetAt: 'Collem jeep counter' })).toBe(true)
    expect(ok(PlaceSchema, { ...place(), meetAt: '' })).toBe(false)
  })
  it('takes openDays on a place as whole numbers, at least one', () => {
    expect(ok(PlaceSchema, { ...place(), openDays: [3] })).toBe(true)
    expect(ok(PlaceSchema, { ...place(), openDays: [0, 6] })).toBe(true)
    expect(ok(PlaceSchema, { ...place(), openDays: [] })).toBe(false) // open on no day is not a fact about a place
    expect(ok(PlaceSchema, { ...place(), openDays: [1.5] })).toBe(false)
    expect(ok(PlaceSchema, { ...place(), openDays: ['wed'] })).toBe(false)
    expect(ok(PlaceSchema, { ...place(), openDays: 3 })).toBe(false)
  })
  it('takes ranks on a list as whole numbers from 1', () => {
    const list = sample().lists[0]
    expect(ok(ListSchema, { ...list, ranks: [28, 49] })).toBe(true)
    expect(ok(ListSchema, { ...list, ranks: [0, 1] })).toBe(false)
    expect(ok(ListSchema, { ...list, ranks: [1.5, 2] })).toBe(false)
    expect(ok(ListSchema, { ...list, ranks: ['1', '2'] })).toBe(false)
  })
  it('takes related place ids and related days on a guide', () => {
    const guide = sample().guides[0]
    expect(ok(GuideSchema, { ...guide, related: ['a-place', 'another-place'], relatedDays: ['2026-12-24', '2026-12-25'] })).toBe(true)
    expect(ok(GuideSchema, { ...guide, related: ['Not A Slug'] })).toBe(false)
    expect(ok(GuideSchema, { ...guide, relatedDays: ['31 December'] })).toBe(false)
    expect(ok(GuideSchema, { ...guide, relatedDays: ['2026-12-32'] })).toBe(false)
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
  it('flags a duplicate area id', () => {
    const c = sample()
    expect(errorsAfter(x => { x.areas.push({ ...x.areas[0] }) })).toBe(`area ${c.areas[0].id}: duplicate id`)
  })
  it('flags an area whose centre is outside Goa', () => {
    const outside = `area ${sample().areas[0].id}: centre outside Goa`
    expect(errorsAfter(c => { c.areas[0].lat = 19.07 })).toBe(outside)
    expect(errorsAfter(c => { c.areas[0].lng = 72.87 })).toBe(outside)
  })
  it('flags an event in an unknown area', () => {
    expect(errorsAfter(c => { c.events[0].area = 'nowhere' })).toBe(`event ${GIG}: unknown area "nowhere"`)
  })
  it('flags an event outside Goa', () => {
    expect(errorsAfter(c => { c.events[0].lat = 19.07 })).toBe(`event ${GIG}: coordinates outside Goa`)
    expect(errorsAfter(c => { c.events[0].lng = 72.87 })).toBe(`event ${GIG}: coordinates outside Goa`)
  })
  it('flags a duplicate list id', () => {
    expect(errorsAfter(c => { c.lists.push({ ...c.lists[0] }) })).toBe('list sample-award-list: duplicate id')
  })
  it('flags a duplicate guide id', () => {
    expect(errorsAfter(c => { c.guides.push({ ...c.guides[0] }) })).toBe('guide getting-around: duplicate id')
  })
  it('flags duplicate ids across places and events', () => {
    expect(errorsAfter(c => { c.places.push(c.places[0]) })).toMatch(/duplicate id/)
    expect(errorsAfter(c => { c.events[0].id = c.places[0].id })).toMatch(/duplicate id/)
  })
  it('flags events outside the trip window but keeps the last late night', () => {
    expect(errorsAfter(c => { c.events[0].start = '2027-01-04T10:00:00+05:30'; delete c.events[0].end })).toMatch(/outside the trip window/)
    expect(errorsAfter(c => { c.events[0].start = '2027-01-04T01:00:00+05:30'; delete c.events[0].end })).toBe('')
  })
  it('accepts an event that began before the window and is still running inside it', () => {
    expect(errorsAfter(c => { c.events[0].start = '2026-12-19T22:00:00+05:30'; c.events[0].end = '2026-12-20T02:00:00+05:30' })).toBe('')
  })
  it('flags an event wholly outside the window, on either side', () => {
    const outside = `event ${GIG}: falls outside the trip window`
    const run = (start: string, end: string) => errorsAfter(c => { c.events[0].start = start; c.events[0].end = end })
    expect(run('2026-12-19T18:00:00+05:30', '2026-12-19T23:00:00+05:30')).toBe(outside)
    expect(run('2026-12-19T18:00:00+05:30', '2026-12-20T00:00:00+05:30')).toBe(outside) // over as the first day begins
    expect(run('2026-12-19T18:00:00+05:30', '2026-12-20T00:00:01+05:30')).toBe('')
    expect(run('2027-01-04T02:59:59+05:30', '2027-01-04T06:00:00+05:30')).toBe('')
    expect(run('2027-01-04T03:00:00+05:30', '2027-01-04T06:00:00+05:30')).toBe(outside) // the last night is over at 03:00
  })
  it('gives an event with no end three hours', () => {
    const startAt = (start: string) => errorsAfter(c => { c.events[0].start = start; delete c.events[0].end })
    expect(startAt('2026-12-19T21:00:01+05:30')).toBe('') // still on one second into the first day
    expect(startAt('2026-12-19T21:00:00+05:30')).toBe(`event ${GIG}: falls outside the trip window`)
  })
  it('flags a trip window that ends before it starts, once, without blaming the events or the sun table', () => {
    const reversed = 'meta: window start 2027-01-03 is after its end 2026-12-20'
    expect(errorsAfter(c => { c.meta.window = { start: '2027-01-03', end: '2026-12-20' }; c.meta.sun = []; c.events = [] })).toBe(reversed)
    expect(errorsAfter(c => { c.meta.window = { start: '2027-01-03', end: '2026-12-20' } })).toBe(reversed)
    expect(errorsAfter(c => { c.meta.window = { start: '2026-12-26', end: '2026-12-26' }; c.meta.sun = c.meta.sun.filter(r => r.date === '2026-12-26'); c.events = [c.events[0]] })).toBe('')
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

  it('takes an event\'s stretch from eventSpan, the one place that says how long an open-ended event lasts', () => {
    const before = Date.parse('2026-12-19T10:00:00+05:30')
    vi.mocked(eventSpan).mockReturnValueOnce({ start: before, end: before + 3_600_000 })
    expect(errorsAfter(c => { c.events = [c.events[0]] })).toBe(`event ${GIG}: falls outside the trip window`)
    expect(errorsAfter(c => { c.events = [c.events[0]] })).toBe('') // its own dates are inside
  })
  it('wants one rank for each item of a ranked list', () => {
    const ranked = (ranks: number[]) => errorsAfter(c => { c.lists[0].ranks = ranks })
    expect(ranked([28, 49])).toBe('')
    expect(ranked([28])).toBe('list sample-award-list: ranks must be one per item, 1 given for 2')
    expect(ranked([1, 2, 3])).toBe('list sample-award-list: ranks must be one per item, 3 given for 2')
    expect(ranked([])).toBe('list sample-award-list: ranks must be one per item, 0 given for 2')
    expect(errorsAfter(c => { delete c.lists[0].ranks })).toBe('') // most lists are not ranked
  })
  it('wants a guide to relate only to places that exist', () => {
    const related = (...ids: string[]) => errorsAfter(c => { c.guides[0].related = ids })
    expect(related(SUNSET, DINNER)).toBe('')
    expect(related(SUNSET, 'missing')).toBe('guide getting-around: unknown place "missing"')
    expect(related(GIG)).toBe(`guide getting-around: unknown place "${GIG}"`) // an event is reached through its day
  })
  it('wants a guide\'s related days inside the trip window', () => {
    const days = (...list: string[]) => errorsAfter(c => { c.guides[0].relatedDays = list })
    expect(days('2026-12-20', '2027-01-03')).toBe('')
    expect(days('2026-12-19')).toBe('guide getting-around: related day 2026-12-19 is outside the trip window')
    expect(days('2026-12-31', '2027-01-04')).toBe('guide getting-around: related day 2027-01-04 is outside the trip window')
  })
  it('wants openDays to be weekdays 0 to 6, each once', () => {
    const open = (...days: number[]) => errorsAfter(c => { placeById(c, WATERFALL).openDays = days })
    const wrong = `place ${WATERFALL}: openDays must be weekdays 0 to 6, each once`
    expect(open(3)).toBe('')
    expect(open(0, 1, 2, 3, 4, 5, 6)).toBe('')
    expect(open(7)).toBe(wrong)
    expect(open(-1, 3)).toBe(wrong)
    expect(open(3, 3)).toBe(wrong)
  })
})

describe('never guess: a fact is sourced or it is left empty', () => {
  type Place = Content['places'][number]
  type GoaEvent = Content['events'][number]
  const dinner = (change: (p: Place) => void) => errorsAfter(c => change(placeById(c, DINNER)))
  const gig = (change: (e: GoaEvent) => void) => errorsAfter(c => change(eventById(c, GIG)))
  const at = `place ${DINNER}`
  const nullNote = `${at}: price is null, so there must be no priceNote`

  it('needs a location source on every place, whatever its tier', () => {
    expect(dinner(p => { delete p.verified.sources.location })).toBe(`${at}: location needs a source in verified.sources.location`)
  })
  it('does not let a place list its location as unconfirmed', () => {
    expect(dinner(p => { p.verified.unconfirmed.push('location') })).toBe(`${at}: location may not be listed as unconfirmed`)
  })

  it('wants hours left null when they are listed as unconfirmed', () => {
    expect(dinner(p => { p.verified.unconfirmed.push('hours') })).toBe(`${at}: hours are listed as unconfirmed, so hours must be null`)
    expect(dinner(p => { p.verified.unconfirmed.push('hours'); p.hours = null })).toBe('')
  })
  it('needs an hours source when hours are given', () => {
    expect(dinner(p => { delete p.verified.sources.hours })).toBe(`${at}: hours need a source in verified.sources.hours`)
    expect(dinner(p => { delete p.verified.sources.hours; p.hours = null })).toBe('')
  })

  it('wants price left null, with no note, when price is listed as unconfirmed', () => {
    const noPrice = `${at}: price is listed as unconfirmed, so price must be null`
    const noNote = `${at}: price is listed as unconfirmed, so there must be no priceNote`
    expect(dinner(p => { p.verified.unconfirmed.push('price') })).toBe(`${noPrice}\n${noNote}`)
    expect(dinner(p => { p.verified.unconfirmed.push('price'); delete p.priceNote })).toBe(noPrice)
    // Was noNote alone: a null price with a note left behind now also breaks the null-price rule.
    expect(dinner(p => { p.verified.unconfirmed.push('price'); p.price = null })).toBe(`${noNote}\n${nullNote}`)
    expect(dinner(p => { p.verified.unconfirmed.push('price'); p.price = null; delete p.priceNote })).toBe('')
  })
  it('wants no priceNote on a place whose price is null', () => {
    expect(dinner(p => { p.price = null })).toBe(nullNote)
    expect(dinner(p => { p.price = null; delete p.priceNote })).toBe('')
    expect(dinner(p => { delete p.priceNote })).toBe('') // a price needs no note
  })
  it('needs a price source when a price is given', () => {
    expect(dinner(p => { delete p.verified.sources.price })).toBe(`${at}: price needs a source in verified.sources.price`)
    // Was '': with the price gone the source is no longer missed, but the note left behind now is.
    expect(dinner(p => { delete p.verified.sources.price; p.price = null })).toBe(nullNote)
    expect(dinner(p => { delete p.verified.sources.price; p.price = null; delete p.priceNote })).toBe('')
  })

  it('wants no phone and no whatsapp when contact is listed as unconfirmed', () => {
    const none = `${at}: contact is listed as unconfirmed, so there must be no phone or whatsapp`
    expect(dinner(p => { p.verified.unconfirmed.push('contact') })).toBe(none)
    expect(dinner(p => { p.verified.unconfirmed.push('contact'); delete p.links.phone })).toBe(none)
    expect(dinner(p => { p.verified.unconfirmed.push('contact'); delete p.links.whatsapp })).toBe(none)
    expect(dinner(p => { p.verified.unconfirmed.push('contact'); delete p.links.phone; delete p.links.whatsapp })).toBe('')
  })
  it('needs a contact source when a phone or a whatsapp number is given', () => {
    const needs = `${at}: phone and whatsapp need a source in verified.sources.contact`
    expect(dinner(p => { delete p.verified.sources.contact })).toBe(needs)
    expect(dinner(p => { delete p.verified.sources.contact; delete p.links.phone })).toBe(needs)
    expect(dinner(p => { delete p.verified.sources.contact; delete p.links.whatsapp })).toBe(needs)
    expect(dinner(p => { delete p.verified.sources.contact; delete p.links.phone; delete p.links.whatsapp })).toBe('')
  })

  it('lets only a rumoured event list its dates as unconfirmed', () => {
    const rumour = `event ${GIG}: dates are listed as unconfirmed, so status must be rumoured`
    expect(gig(e => { e.verified.unconfirmed.push('dates') })).toBe(rumour)
    expect(gig(e => { e.verified.unconfirmed.push('dates'); e.status = 'sold-out' })).toBe(rumour)
    expect(gig(e => { e.verified.unconfirmed.push('dates'); e.status = 'cancelled' })).toBe(rumour)
    expect(gig(e => { e.verified.unconfirmed.push('dates'); e.status = 'rumoured' })).toBe('')
  })
  it('needs a dates source on a confirmed event', () => {
    expect(gig(e => { delete e.verified.sources.dates })).toBe(`event ${GIG}: status confirmed needs a source in verified.sources.dates`)
    expect(errorsAfter(c => { eventById(c, MARKET_NIGHT).status = 'confirmed' })).toBe([
      `event ${MARKET_NIGHT}: dates are listed as unconfirmed, so status must be rumoured`,
      `event ${MARKET_NIGHT}: status confirmed needs a source in verified.sources.dates`,
    ].join('\n'))
  })
  it('wants no price on an event that lists price as unconfirmed', () => {
    expect(gig(e => { e.price = 'Rs 500' })).toBe(`event ${GIG}: price is listed as unconfirmed, so there must be no price`)
    expect(gig(e => { e.price = 'Rs 500'; e.verified.unconfirmed = [] })).toBe('')
  })

  it('keeps the two deliberate unconfirmed examples and the rumoured one in the sample data', () => {
    const c = sample()
    const listed = [...c.places, ...c.events].filter(x => x.verified.unconfirmed.length).map(x => [x.id, x.verified.unconfirmed])
    expect(listed).toEqual([
      ['sample-waterfall-day-trip', ['price']],
      [GIG, ['price']],
      [MARKET_NIGHT, ['dates']],
    ])
    expect(placeById(c, 'sample-waterfall-day-trip').price).toBeNull()
    expect(eventById(c, GIG).price).toBeUndefined()
    expect(eventById(c, MARKET_NIGHT).status).toBe('rumoured')
    expect(placeById(c, SUNSET).verified.sources.location).toBe('https://example.com/location-proof')
  })
})

describe('the sample data', () => {
  it('holds one example of each optional field, on entries the Saturday 26 December tests do not lean on', () => {
    const c = sample()
    expect(eventById(c, MARKET_NIGHT)).toMatchObject({ timeTba: true, approx: true })
    expect(placeById(c, 'sample-beach-shack-morjim').approx).toBe(true)
    expect(placeById(c, WATERFALL)).toMatchObject({
      locality: 'Collem', // filed under Mollem
      openDays: [0, 2, 3, 4, 5, 6], // not on Mondays: 21 and 28 December
      meetAt: 'Sample Jeep Counter, Collem',
    })
    expect(placeById(c, WATERFALL).hours).toBeNull() // openDays is for a place whose hours are not confirmed
    expect(c.lists[0]).toMatchObject({ items: [DINNER, 'sample-cocktail-bar-anjuna'], ranks: [4, 17] })
    expect(c.guides[0]).toMatchObject({ related: [WATERFALL], relatedDays: ['2026-12-26'] })
    expect(validateContent(c)).toEqual([])
  })
})
