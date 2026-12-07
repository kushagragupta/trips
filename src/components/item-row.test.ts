import { describe, expect, it } from 'vitest'
import { getEvent, getPlace } from '@/lib/data'
import { goaInstant } from '@/lib/time'
import { when } from './item-row'

const noon = goaInstant('2026-12-26', '12:00')
const dinner = getPlace('sample-dinner-assagao')!
const gig = getEvent('sample-gig-anjuna-dec-26')!

describe('the when column of a Now row', () => {
  it('says "On your plan" in the small lines of a planned row, after the time and the ride', () => {
    const w = when({ id: dinner.id, kind: 'place', planned: true, travelMin: 12 }, dinner, { saved: true, day: '2026-12-26' }, noon)
    expect(w).toEqual({ big: '7:00', lines: ['pm, opens', 'about 12 min', 'On your plan'] })
  })
  it('says it on a planned event and on a booking not yet pinned', () => {
    expect(when({ id: gig.id, kind: 'event', planned: true }, gig, { saved: true, day: '2026-12-26' }, noon).lines).toEqual(['pm', 'On your plan'])
    const booked = { booking: { at: '2026-12-26T21:00:00+05:30' } }
    expect(when({ id: dinner.id, kind: 'place', planned: true }, dinner, booked, noon)).toEqual({ big: '9:00', lines: ['pm, booked', 'On your plan'] })
  })
  it('says nothing of the plan on a row that is not planned', () => {
    expect(when({ id: dinner.id, kind: 'place', travelMin: 12 }, dinner, {}, noon).lines).toEqual(['pm, opens', 'about 12 min'])
  })
})
