/**
 * A booking the visitor left the app to make (WhatsApp, a booking page, a ticket page) and has not confirmed yet.
 * `at` is known when the booking sheet asked for it first; a tap on Book or Tickets leaves it out.
 * `over` is the time the item was already booked for when it was raised, if it was.
 */
export type Pending = { id: string; at?: string; partySize?: number; over?: string }

/** The item's booking is not the one it had when the question was raised: it was booked another way since, so it is not asked. */
export const bookedSince = (pending: Pending, items: Record<string, { booking?: { at: string } }>) =>
  items[pending.id]?.booking?.at !== pending.over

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

/** Remember it for this tab. Only the latest is kept. False when storage is full or blocked, so the caller can say so. */
export function setPending(pending: Pending, store: Store | null = tab()): boolean {
  try {
    store!.setItem(KEY, JSON.stringify(pending))
    return true
  } catch {
    return false
  }
}

/**
 * The booking waiting for an answer, whichever item it was raised for. It is kept until `clearPending`,
 * so the question survives a re-ranked row, a closed panel or a reload on the way back.
 */
export function readPending(store: Store | null = tab()): Pending | null {
  try {
    const pending = JSON.parse(store?.getItem(KEY) ?? 'null') as Pending | null
    return typeof pending?.id === 'string' ? pending : null
  } catch {
    return null
  }
}

/** The question was answered: it is not asked again. */
export function clearPending(store: Store | null = tab()) {
  try {
    store?.removeItem(KEY)
  } catch {
    // Blocked storage held nothing to clear.
  }
}
