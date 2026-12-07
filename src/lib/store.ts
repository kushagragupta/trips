import { dayMinute, tripDay } from './time'

export type Booking = { at: string; partySize?: number; note?: string } // `at` is an ISO datetime ending +05:30
export type ItemState = { saved?: true; done?: string; booking?: Booking; day?: string } // `day` is a trip day, YYYY-MM-DD
export type Stay = {
  id: string; name: string; address: string
  lat?: number; lng?: number
  from: string; to: string // YYYY-MM-DD
  phone?: string; ref?: string
}
export type Flight = {
  id: string; dir: 'in' | 'out'; airport: 'GOI' | 'GOX'
  number: string; date: string; time: string; pnr?: string
}
export type Theme = 'system' | 'light' | 'dark'
export type UserState = {
  v: 1
  profile: { name: string; partySize: number }
  stays: Stay[]
  flights: Flight[]
  items: Record<string, ItemState> // keyed by Place id or GoaEvent id
  theme: Theme
}

export const KEY = 'goa.v1'
export const EMPTY: UserState = { v: 1, profile: { name: '', partySize: 2 }, stays: [], flights: [], items: {}, theme: 'system' }

type Store = { getItem(key: string): string | null; setItem(key: string, value: string): void }

const THEMES: Theme[] = ['system', 'light', 'dark']
const isRecord = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)

// ponytail: only v1 exists, so anything else loads as empty. Add one case per version when v2 ships.
// A field of the wrong shape loads as its empty value. Rows inside stays, flights and items are trusted as stored.
export function migrate(raw: unknown): UserState {
  if (!isRecord(raw) || raw.v !== 1) return EMPTY
  return {
    v: 1,
    profile: { ...EMPTY.profile, ...(isRecord(raw.profile) ? raw.profile : {}) },
    stays: Array.isArray(raw.stays) ? raw.stays : [],
    flights: Array.isArray(raw.flights) ? raw.flights : [],
    items: isRecord(raw.items) ? (raw.items as UserState['items']) : {},
    theme: THEMES.find(t => t === raw.theme) ?? 'system',
  }
}

export function load(store: Store): UserState {
  try {
    const text = store.getItem(KEY)
    return text ? migrate(JSON.parse(text)) : EMPTY
  } catch {
    return EMPTY
  }
}

/** False when the write failed (storage full or blocked); the caller shows the error. */
export function save(store: Store, state: UserState): boolean {
  try {
    store.setItem(KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

function patchItem(state: UserState, id: string, change: (item: ItemState) => ItemState): UserState {
  const next = change(state.items[id] ?? {})
  const items = { ...state.items }
  if (Object.keys(next).length) items[id] = next
  else delete items[id]
  return { ...state, items }
}

/** Unsaving also takes the item off its day: a plan holds only what is kept. A booking stays, and still decides its own day. */
export const toggleSaved = (s: UserState, id: string) =>
  patchItem(s, id, ({ saved, day, ...rest }) => (saved ? rest : { ...rest, ...(day && { day }), saved: true }))

export const setDone = (s: UserState, id: string, date: string | null) =>
  patchItem(s, id, ({ done: _old, ...rest }) => (date ? { ...rest, done: date } : rest))

export const setBooking = (s: UserState, id: string, booking: Booking | null) =>
  patchItem(s, id, ({ booking: _old, ...rest }) => (booking ? { ...rest, booking } : rest))

/** Plan an item for a trip day, or clear the day with null. Planning keeps the item: it also saves it. */
export const setDay = (s: UserState, id: string, day: string | null) =>
  patchItem(s, id, ({ day: _old, ...rest }) => (day ? { ...rest, saved: true, day } : rest))

const upsert = <T extends { id: string }>(rows: T[], row: T) =>
  rows.some(r => r.id === row.id) ? rows.map(r => (r.id === row.id ? row : r)) : [...rows, row]

export const upsertStay = (s: UserState, stay: Stay): UserState => ({ ...s, stays: upsert(s.stays, stay) })
export const removeStay = (s: UserState, id: string): UserState => ({ ...s, stays: s.stays.filter(x => x.id !== id) })
export const upsertFlight = (s: UserState, flight: Flight): UserState => ({ ...s, flights: upsert(s.flights, flight) })
export const removeFlight = (s: UserState, id: string): UserState => ({ ...s, flights: s.flights.filter(x => x.id !== id) })
export const setProfile = (s: UserState, profile: UserState['profile']): UserState => ({ ...s, profile })
export const setTheme = (s: UserState, theme: Theme): UserState => ({ ...s, theme })

/** The stay covering a day, else the first stay. On a changeover day that is the one being checked into. */
export const currentStay = (s: UserState, day: string): Stay | undefined =>
  s.stays.filter(x => x.from <= day && day <= x.to).sort((a, b) => b.from.localeCompare(a.from))[0] ?? s.stays[0]

/** The stay in use at an instant: the stay for its trip day, except that on a changeover day the stay being left is in use until 12:00. */
export function stayAt(s: UserState, now: Date): Stay | undefined {
  const day = tripDay(now)
  const leaving = dayMinute(now) < 12 * 60 ? s.stays.find(x => x.to === day && x.from < day) : undefined
  return leaving ?? currentStay(s, day)
}
