export type Booking = { at: string; partySize?: number; note?: string } // `at` is an ISO datetime ending +05:30
export type ItemState = { saved?: true; done?: string; booking?: Booking }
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

// ponytail: only v1 exists, so anything else loads as empty. Add one case per version when v2 ships.
export function migrate(raw: unknown): UserState {
  if (!raw || typeof raw !== 'object' || (raw as { v?: unknown }).v !== 1) return EMPTY
  const r = raw as Partial<UserState>
  return {
    v: 1,
    profile: { ...EMPTY.profile, ...r.profile },
    stays: r.stays ?? [],
    flights: r.flights ?? [],
    items: r.items ?? {},
    theme: r.theme ?? 'system',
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

export const toggleSaved = (s: UserState, id: string) =>
  patchItem(s, id, ({ saved, ...rest }) => (saved ? rest : { ...rest, saved: true }))

export const setDone = (s: UserState, id: string, date: string | null) =>
  patchItem(s, id, ({ done: _old, ...rest }) => (date ? { ...rest, done: date } : rest))

export const setBooking = (s: UserState, id: string, booking: Booking | null) =>
  patchItem(s, id, ({ booking: _old, ...rest }) => (booking ? { ...rest, booking } : rest))

const upsert = <T extends { id: string }>(rows: T[], row: T) =>
  rows.some(r => r.id === row.id) ? rows.map(r => (r.id === row.id ? row : r)) : [...rows, row]

export const upsertStay = (s: UserState, stay: Stay): UserState => ({ ...s, stays: upsert(s.stays, stay) })
export const removeStay = (s: UserState, id: string): UserState => ({ ...s, stays: s.stays.filter(x => x.id !== id) })
export const upsertFlight = (s: UserState, flight: Flight): UserState => ({ ...s, flights: upsert(s.flights, flight) })
export const removeFlight = (s: UserState, id: string): UserState => ({ ...s, flights: s.flights.filter(x => x.id !== id) })
export const setProfile = (s: UserState, profile: UserState['profile']): UserState => ({ ...s, profile })
export const setTheme = (s: UserState, theme: Theme): UserState => ({ ...s, theme })

/** The stay covering a day, else the first stay. */
export const currentStay = (s: UserState, day: string) => s.stays.find(x => x.from <= day && day <= x.to) ?? s.stays[0]
