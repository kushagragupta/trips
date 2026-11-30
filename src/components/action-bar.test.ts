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
