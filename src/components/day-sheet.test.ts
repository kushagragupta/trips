import { describe, expect, it } from 'vitest'
import { META, getEvent, getPlace } from '@/lib/data'
import { tripDays } from '@/lib/time'
import { allowedDays, planChoice, planLine } from './day-sheet'

const dinner = getPlace('sample-dinner-assagao')!
const waterfall = getPlace('sample-waterfall-day-trip')! // operates every weekday but Monday
const gig = getEvent('sample-gig-anjuna-dec-26')! // 26 Dec, 10:30 pm to 1 am
const twoDays = { ...gig, start: '2026-12-26T18:00:00+05:30', end: '2026-12-27T18:00:00+05:30' }

describe('the days an item can be planned for', () => {
  it('offers a place every trip day', () => {
    expect(allowedDays(dinner, META)).toEqual(tripDays(META))
    expect(allowedDays(dinner, META)).toHaveLength(15)
  })
  it('leaves out the weekdays a place does not operate (W3)', () => {
    const days = allowedDays(waterfall, META)
    expect(days).toHaveLength(13)
    expect(days).not.toContain('2026-12-21')
    expect(days).not.toContain('2026-12-28')
  })
  it('offers an event only the days it runs', () => {
    expect(allowedDays(gig, META)).toEqual(['2026-12-26'])
    expect(allowedDays(twoDays, META)).toEqual(['2026-12-26', '2026-12-27'])
  })
})

describe('the day control on a page or a row', () => {
  it('asks which day when there is more than one', () => {
    expect(planChoice(dinner, {}, META)).toEqual({ label: 'Plan for a day' })
    expect(planChoice(twoDays, { saved: true }, META)).toEqual({ label: 'Plan for a day' })
  })
  it('names the day and sets it in one tap when there is only one', () => {
    expect(planChoice(gig, {}, META)).toEqual({ label: 'Plan for Sat 26 Dec', day: '2026-12-26' })
  })
  it('offers to change a day once one is set', () => {
    expect(planChoice(dinner, { saved: true, day: '2026-12-27' }, META)).toEqual({ label: 'Change day' })
    expect(planChoice(gig, { saved: true, day: '2026-12-26' }, META)).toEqual({ label: 'Change day' })
  })
  it('is absent on a booked item: the booking decides the day', () => {
    expect(planChoice(dinner, { booking: { at: '2026-12-27T20:00:00+05:30' } }, META)).toBeNull()
    expect(planChoice(dinner, { day: '2026-12-22', booking: { at: '2026-12-27T20:00:00+05:30' } }, META)).toBeNull()
  })
  it('is absent when no trip day is open to it', () => {
    expect(planChoice({ ...waterfall, openDays: [] }, {}, META)).toBeNull()
  })
})

describe('the line that says which day an item is on', () => {
  it('says Planned for the day it was given', () => {
    expect(planLine({ saved: true, day: '2026-12-27' })).toBe('Planned for Sun 27 Dec')
  })
  it('says On your plan for the trip day of a booking, so a 1 am table reads the night before', () => {
    expect(planLine({ booking: { at: '2026-12-28T01:00:00+05:30' } })).toBe('On your plan for Sun 27 Dec')
    expect(planLine({ day: '2026-12-22', booking: { at: '2026-12-28T01:00:00+05:30' } })).toBe('On your plan for Sun 27 Dec')
  })
  it('says nothing with neither', () => {
    expect(planLine({ saved: true })).toBeNull()
    expect(planLine({})).toBeNull()
  })
})
