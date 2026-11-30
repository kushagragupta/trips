'use client'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { getEvent, getPlace } from '@/lib/data'
import { bookedSince, clearPending, readPending, type Pending } from '@/lib/pending'
import type { GoaEvent, Place } from '@/lib/schema'
import { setBooking, setDone, toggleSaved } from '@/lib/store'
import { fmtDay, fmtTime, goaClock, tripDay } from '@/lib/time'
import { snapshot, update, useStore } from '@/lib/use-store'
import { BookingSheet } from './booking-sheet'
import { Mark, markOf } from './mark'
import { PILL } from './pill'

type Item = Place | GoaEvent

const itemOf = (id: string): Item | undefined => getPlace(id) ?? getEvent(id)

/**
 * For a control that has just removed itself: once React has redrawn, focus goes to the first of `targets` still on the
 * page, else to the screen's title, so it never falls to the page body.
 */
export function refocus(...targets: (() => Element | null | undefined)[]) {
  requestAnimationFrame(() => {
    const found = [...targets, () => document.querySelector('main h1')].map(t => t()).find(el => el instanceof HTMLElement && el.isConnected && el !== document.body)
    if (!(found instanceof HTMLElement)) return
    if (found.tagName === 'H1') found.tabIndex = -1 // a title takes focus from a script, not from Tab
    found.focus()
  })
}

/**
 * A ref for a line taken away once its news is in, such as "Waiting for your location". It fills `ref`, and if the line
 * holds focus as it goes, focus moves on to the first of `targets` still on the page.
 */
export function handOver<T extends HTMLElement>(ref: RefObject<T | null>, ...targets: (() => Element | null | undefined)[]) {
  return (el: T | null) => {
    ref.current = el
    // React lets go of a ref before it takes the element away, so focus is still on it here. A ref only swapped on a
    // redraw leaves the line on the page, and focus stays where it is.
    return () => {
      if (document.activeElement === el) refocus(() => el, ...targets)
    }
  }
}

/**
 * Asks "Mark as booked?" when the visitor comes back from WhatsApp, a booking page or a ticket page.
 * One per screen, for whichever item the question was raised for, so it does not hang on a row that a mode switch,
 * a re-rank or a closed map panel takes away. The record stays until it is answered, or until the item is booked
 * another way (Mark booked, Yes on another screen, another tab), after which it is not asked again.
 * A bar above the tabs, so it is seen wherever the page was left scrolled. It is drawn inside a status region that is
 * on the page from the start, so a screen reader announces the question when it arrives.
 */
export function BookedPrompt() {
  const { items } = useStore()
  const [pending, setPending] = useState<Pending | null>(null)
  const [sheet, setSheet] = useState<Item | null>(null)
  // Where the visitor was when the question came: focus goes back there once it is answered.
  const was = useRef<Element | null>(null)
  const region = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const check = () => {
      if (document.visibilityState !== 'visible') return
      const found = readPending()
      if (!found) return
      // An item the content no longer holds, or one booked since: nothing to ask.
      if (!itemOf(found.id) || bookedSince(found, snapshot().items)) return clearPending()
      if (!region.current?.contains(document.activeElement)) was.current = document.activeElement
      setPending(found)
    }
    // Also on arrival: a phone may reload the page on the way back, and then no visibility event follows.
    check()
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [])

  // Booked another way while the question is up: it goes, and its record with it (removing it twice does no harm).
  if (pending && bookedSince(pending, items)) {
    setPending(null)
    clearPending()
  }

  const item = pending ? itemOf(pending.id) : undefined
  const back = (id: string) => refocus(() => was.current, () => document.querySelector(`main a[href*="/${id}/"]`))

  const answer = (yes: boolean) => {
    if (!pending || !item) return
    clearPending()
    setPending(null)
    // WhatsApp bookings already carry their time; a booking or ticket page does not, so the sheet asks for it.
    if (yes && pending.at) update(s => setBooking(s, item.id, { at: pending.at!, partySize: pending.partySize }))
    if (yes && !pending.at) setSheet(item) // the sheet takes focus, and hands it back when it closes
    else back(item.id)
  }

  return (
    <>
      <div ref={region} role="status" data-testid="booked-prompt">
        {item ? (
          <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 border-t-[1.5px] border-ink bg-raised">
            <div className="mx-auto flex max-w-lg items-center gap-1.5 px-5 py-2.5">
              <p className="mr-auto min-w-0 text-[0.9375rem] leading-[1.3] font-bold">
                Mark as booked?
                <span className="block truncate text-[0.8125rem] font-semibold">{'name' in item ? item.name : item.title}</span>
              </p>
              <button type="button" className={`${PILL.sm} ${PILL.on}`} onClick={() => answer(true)}>
                Yes
              </button>
              <button type="button" className={`${PILL.sm} ${PILL.line}`} onClick={() => answer(false)}>
                Not yet
              </button>
            </div>
          </div>
        ) : null}
      </div>
      {sheet ? (
        <BookingSheet
          item={sheet}
          open
          via="manual"
          onClose={() => {
            setSheet(null)
            back(sheet.id)
          }}
        />
      ) : null}
    </>
  )
}

/** The visitor's own state for one item: its mark in words, and the three things they can do to it. */
export function StatusControls({ item }: { item: Item }) {
  const mine = useStore().items[item.id] ?? {}
  const [sheet, setSheet] = useState(false)
  // Mark booked and Change take each other's place, so focus is put on whichever is drawn once a booking is saved or cleared.
  const booking = useRef<HTMLButtonElement>(null)
  const toBooking = () => refocus(() => booking.current)

  const at = mine.booking ? new Date(mine.booking.at) : null
  const people = mine.booking?.partySize
  const facts = [
    mine.done ? `Done ${fmtDay(mine.done)}` : null,
    at ? `Booked ${fmtDay(goaClock(at).date)}, ${fmtTime(at)}${people ? `, ${people === 1 ? '1 person' : `${people} people`}` : ''}` : null,
  ].filter(Boolean)

  return (
    <>
      <p className="flex gap-2 pt-3 text-[0.9375rem] leading-[1.35] font-bold">
        {/* The words beside it say the same thing, so the mark's own label is kept from being read twice. */}
        <span aria-hidden className="mt-px text-lg leading-none">
          <Mark state={markOf(mine)} />
        </span>
        <span>
          {facts.length ? facts.join('. ') : mine.saved ? 'Saved' : 'Not saved'}
          {mine.booking?.note ? <span className="mt-0.5 block text-sm leading-normal font-semibold">Note: {mine.booking.note}</span> : null}
        </span>
      </p>
      <div className="mt-2.5 flex flex-wrap gap-x-1.5 gap-y-2">
        <button type="button" className={`${PILL.sm} ${mine.saved ? PILL.on : PILL.line}`} onClick={() => update(s => toggleSaved(s, item.id))}>
          {mine.saved ? 'Saved' : 'Save'}
        </button>
        {at ? (
          <>
            <button ref={booking} type="button" className={`${PILL.sm} ${PILL.line}`} onClick={() => setSheet(true)}>
              Change
            </button>
            <button
              type="button"
              className={`${PILL.sm} ${PILL.line}`}
              onClick={() => {
                update(s => setBooking(s, item.id, null))
                toBooking()
              }}
            >
              Clear
            </button>
          </>
        ) : (
          <button ref={booking} type="button" className={`${PILL.sm} ${PILL.line}`} onClick={() => setSheet(true)}>
            Mark booked
          </button>
        )}
        <button
          type="button"
          aria-pressed={!!mine.done}
          className={`${PILL.sm} ${mine.done ? PILL.on : PILL.line}`}
          onClick={() => update(s => setDone(s, item.id, s.items[item.id]?.done ? null : tripDay(new Date())))}
        >
          Done
        </button>
      </div>
      <BookingSheet
        item={item}
        open={sheet}
        via="manual"
        onClose={() => {
          setSheet(false)
          toBooking()
        }}
      />
      <BookedPrompt />
    </>
  )
}
