'use client'
import { useEffect, useState } from 'react'
import { takePending, type Pending } from '@/lib/pending'
import type { GoaEvent, Place } from '@/lib/schema'
import { setBooking, setDone, toggleSaved } from '@/lib/store'
import { fmtDay, fmtTime, goaClock, tripDay } from '@/lib/time'
import { update, useStore } from '@/lib/use-store'
import { BookingSheet } from './booking-sheet'
import { Mark, markOf } from './mark'
import { PILL } from './pill'

type Item = Place | GoaEvent

/**
 * Asks "Mark as booked?" once, when the visitor comes back from WhatsApp, a booking page or a ticket page.
 * A bar above the tabs, so it is seen wherever the page was left scrolled. Renders nothing until there is something to ask.
 */
export function BookedPrompt({ item }: { item: Item }) {
  const [pending, setPending] = useState<Pending | null>(null)
  const [sheet, setSheet] = useState(false)

  useEffect(() => {
    const check = () => {
      if (document.visibilityState !== 'visible') return
      const found = takePending(item.id)
      if (found) setPending(found)
    }
    // Also on arrival: a phone may reload the page on the way back, and then no visibility event follows.
    check()
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [item.id])

  const yes = () => {
    // WhatsApp bookings already carry their time; a booking or ticket page does not, so the sheet asks for it.
    if (pending?.at) update(s => setBooking(s, item.id, { at: pending.at!, partySize: pending.partySize }))
    else setSheet(true)
    setPending(null)
  }

  return (
    <>
      {pending ? (
        <div role="status" className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 border-t-[1.5px] border-ink bg-raised">
          <div className="mx-auto flex max-w-lg items-center gap-1.5 px-5 py-2.5">
            <p className="mr-auto min-w-0 text-[0.9375rem] leading-[1.3] font-bold">
              Mark as booked?
              <span className="block truncate text-[0.8125rem] font-semibold">{'name' in item ? item.name : item.title}</span>
            </p>
            <button type="button" className={`${PILL.sm} ${PILL.on}`} onClick={yes}>
              Yes
            </button>
            <button type="button" className={`${PILL.sm} ${PILL.line}`} onClick={() => setPending(null)}>
              Not yet
            </button>
          </div>
        </div>
      ) : null}
      <BookingSheet item={item} open={sheet} via="manual" onClose={() => setSheet(false)} />
    </>
  )
}

/** The visitor's own state for one item: its mark in words, and the three things they can do to it. */
export function StatusControls({ item }: { item: Item }) {
  const mine = useStore().items[item.id] ?? {}
  const [sheet, setSheet] = useState(false)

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
        {facts.length ? facts.join('. ') : mine.saved ? 'Saved' : 'Not saved'}
      </p>
      <div className="mt-2.5 flex flex-wrap gap-x-1.5 gap-y-2">
        <button type="button" className={`${PILL.sm} ${mine.saved ? PILL.on : PILL.line}`} onClick={() => update(s => toggleSaved(s, item.id))}>
          {mine.saved ? 'Saved' : 'Save'}
        </button>
        {at ? (
          <>
            <button type="button" className={`${PILL.sm} ${PILL.line}`} onClick={() => setSheet(true)}>
              Change
            </button>
            <button type="button" className={`${PILL.sm} ${PILL.line}`} onClick={() => update(s => setBooking(s, item.id, null))}>
              Clear
            </button>
          </>
        ) : (
          <button type="button" className={`${PILL.sm} ${PILL.line}`} onClick={() => setSheet(true)}>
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
      <BookingSheet item={item} open={sheet} via="manual" onClose={() => setSheet(false)} />
      <BookedPrompt item={item} />
    </>
  )
}
