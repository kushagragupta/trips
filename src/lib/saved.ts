import type { ItemState } from './store'

export type Kept = { id: string; mine: ItemState }

const byId = (a: Kept, b: Kept) => a.id.localeCompare(b.id)

/**
 * The three Saved views over the stored items. Shortlist: saved and not done. Booked: every booking, soonest first.
 * Done: newest first. `held` are ids ticked done while the shortlist is open: they stay on it until it is left.
 */
export function savedViews(items: Record<string, ItemState>, held: string[] = []): { shortlist: Kept[]; booked: Kept[]; done: Kept[] } {
  const all = Object.entries(items).map(([id, mine]) => ({ id, mine }))
  return {
    shortlist: all.filter(e => e.mine.saved && (!e.mine.done || held.includes(e.id))),
    booked: all.filter(e => e.mine.booking).sort((a, b) => Date.parse(a.mine.booking!.at) - Date.parse(b.mine.booking!.at) || byId(a, b)),
    done: all.filter(e => e.mine.done).sort((a, b) => b.mine.done!.localeCompare(a.mine.done!) || byId(a, b)),
  }
}
