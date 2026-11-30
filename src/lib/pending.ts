/**
 * A booking the visitor left the app to make (WhatsApp, a booking page, a ticket page) and has not confirmed yet.
 * `at` is known when the booking sheet asked for it first; a tap on Book or Tickets leaves it out.
 */
export type Pending = { id: string; at?: string; partySize?: number }

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const KEY = 'goa.pending'

/** This tab's storage, or null when the browser blocks it. */
function tab(): Store | null {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

/** Remember it for this tab. Only the latest is kept. */
export function setPending(pending: Pending, store: Store | null = tab()) {
  try {
    store?.setItem(KEY, JSON.stringify(pending))
  } catch {
    // Storage is full or blocked: the question is simply not asked.
  }
}

/** The pending booking for this item, removed as it is read so the question is asked once. */
export function takePending(id: string, store: Store | null = tab()): Pending | null {
  try {
    const pending = JSON.parse(store?.getItem(KEY) ?? 'null') as Pending | null
    if (pending?.id !== id) return null
    store?.removeItem(KEY)
    return pending
  } catch {
    return null
  }
}
