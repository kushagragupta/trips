import { describe, expect, it } from 'vitest'
import { getEvent, getPlace } from '@/lib/data'
import type { GoaEvent } from '@/lib/schema'
import { actionsFor } from './action-bar'

const gig = getEvent('sample-gig-anjuna-dec-26')!
const keys = (event: GoaEvent) => actionsFor(event, {}).actions.map(a => a.key)

describe('the actions an event offers', () => {
  it('offers Tickets only while there are tickets to buy', () => {
    expect(keys(gig)).toContain('tickets')
    expect(keys({ ...gig, status: 'sold-out' })).not.toContain('tickets')
    expect(keys({ ...gig, status: 'cancelled' })).not.toContain('tickets')
  })
  it('never leads with Tickets for a sold-out or cancelled event', () => {
    expect(actionsFor(gig, { primary: 'tickets', onMap: true }).lead?.key).toBe('tickets')
    expect(actionsFor({ ...gig, status: 'sold-out' }, { primary: 'tickets', onMap: true }).lead?.key).not.toBe('tickets')
    expect(actionsFor({ ...gig, status: 'cancelled' }, { primary: 'tickets', few: true }).lead?.key).not.toBe('tickets')
  })
})

describe('Cab', () => {
  it('carries the item to the getting-around guide, so its destination can be copied there', () => {
    const sunset = getPlace('sample-sunset-point-vagator')!
    expect(actionsFor(sunset, {}).actions.find(a => a.key === 'cab')?.href).toBe('/goa/guides/getting-around/?to=sample-sunset-point-vagator')
    expect(actionsFor(gig, {}).actions.find(a => a.key === 'cab')?.href).toBe('/goa/guides/getting-around/?to=sample-gig-anjuna-dec-26')
  })
})

describe('a book-ahead place with no booking page (W16)', () => {
  const dinner = getPlace('sample-dinner-assagao')!
  const { maps, phone, whatsapp } = dinner.links
  const lead = (place: typeof dinner) => actionsFor(place, { primary: 'book' }).lead
  it('leads with Book when it has a booking page', () => {
    expect(lead(dinner)?.key).toBe('book')
  })
  it('leads with WhatsApp, else Call, which then asks "Mark as booked?" on the way back', () => {
    expect(lead({ ...dinner, links: { maps, phone, whatsapp } })?.key).toBe('whatsapp')
    expect(lead({ ...dinner, links: { maps, phone } })).toMatchObject({ key: 'call', books: true })
  })
  it('leads with Directions when no way to book is on record', () => {
    expect(lead({ ...dinner, links: { maps } })?.key).toBe('directions')
  })
  it('does not lead with a call at a place that needs no booking', () => {
    expect(lead({ ...dinner, bookAhead: false, links: { maps, phone, whatsapp } })?.key).toBe('directions')
  })
  it('keeps the way to book first on a Now row', () => {
    expect(actionsFor({ ...dinner, links: { maps, phone } }, { primary: 'book', few: true }).actions.map(a => a.key)).toEqual(['call', 'directions'])
  })
})

describe('an event that is over (W30)', () => {
  it('offers no Tickets and does not lead with them', () => {
    expect(actionsFor(gig, { ended: true }).actions.map(a => a.key)).not.toContain('tickets')
    expect(actionsFor(gig, { ended: true, primary: 'tickets' }).lead?.key).toBe('directions')
  })
})
