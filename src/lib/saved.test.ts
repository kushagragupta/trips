import { expect, test } from 'vitest'
import { savedViews } from './saved'
import type { ItemState } from './store'

const at = (day: string, time: string) => ({ at: `2026-12-${day}T${time}:00+05:30` })
const items: Record<string, ItemState> = {
  cafe: { saved: true },
  dinner: { saved: true, booking: at('26', '21:00') },
  gig: { booking: at('26', '19:30') },
  market: { saved: true, booking: at('23', '19:00'), done: '2026-12-23' },
  shack: { done: '2026-12-25' },
  fort: { saved: true, done: '2026-12-25' },
}
const ids = (rows: { id: string }[]) => rows.map(r => r.id)

test('the shortlist is what is saved and not yet done', () => {
  expect(ids(savedViews(items).shortlist)).toEqual(['cafe', 'dinner'])
})

test('an item ticked done while the shortlist is open stays on it', () => {
  expect(ids(savedViews(items, ['fort', 'shack']).shortlist)).toEqual(['cafe', 'dinner', 'fort']) // shack was never saved
})

test('booked lists every booking, soonest first', () => {
  expect(ids(savedViews(items).booked)).toEqual(['market', 'gig', 'dinner'])
})

test('done is newest first, and the same day reads in id order', () => {
  expect(ids(savedViews(items).done)).toEqual(['fort', 'shack', 'market'])
})
