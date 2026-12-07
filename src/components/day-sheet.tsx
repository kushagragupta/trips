'use client'
import { use, useEffect, useId, useRef, useState } from 'react'
import { META } from '@/lib/data'
import { dayCounts, eventDays, plannedDay } from '@/lib/plan'
import type { GoaEvent, Meta, Place } from '@/lib/schema'
import { setDay, type ItemState } from '@/lib/store'
import { fmtDay, openOn, tripDay, tripDays } from '@/lib/time'
import { useClock } from '@/lib/use-now'
import { update, useStore } from '@/lib/use-store'
import { DAY_CELL, DayFace } from './date-strip'
import { PILL } from './pill'
import { RowTitle } from './row-title'
import { refocus } from './status-controls'

type Item = Place | GoaEvent

/** The days an item can be planned for: the trip days a place operates on, and the days an event runs. */
export const allowedDays = (item: Item, meta: Meta): string[] =>
  'name' in item ? tripDays(meta).filter(day => openOn(item, day)) : eventDays(item, meta)

/**
 * What an item's day control says. With `day` a tap sets that day at once: it is the only one open to the item, so
 * there is nothing to ask. Null when there is no control: a booking decides its own day, and so does having no day to offer.
 */
export function planChoice(item: Item, mine: ItemState, meta: Meta): { label: string; day?: string } | null {
  if (mine.booking) return null
  if (mine.day) return { label: 'Change day' }
  const days = allowedDays(item, meta)
  if (!days.length) return null
  return days.length === 1 ? { label: `Plan for ${fmtDay(days[0])}`, day: days[0] } : { label: 'Plan for a day' }
}

/** The line that says which day an item is on: the day it was given, or the trip day of its booking. */
export function planLine(mine: ItemState): string | null {
  const day = plannedDay(mine)
  return day ? `${mine.booking ? 'On your plan for' : 'Planned for'} ${fmtDay(day)}` : null
}

/** Where focus goes when a control leaves with its row (a row moves to its new day): to the item's name, wherever it now is. */
export const nameOf = (id: string) => () => document.querySelector(`main a[href*="/${id}/"]`)

/** An item's day control: Plan for a day, the day itself when only one is open to it, or Change day. Nothing once it is booked. */
export function DayButton({ item }: { item: Item }) {
  const mine = useStore().items[item.id] ?? {}
  const [open, setOpen] = useState(false)
  const row = use(RowTitle)
  const choice = planChoice(item, mine, META)
  if (!choice) return null
  const { label, day } = choice
  return (
    <>
      <button
        type="button"
        aria-describedby={row}
        className={`${PILL.sm} ${PILL.line}`}
        onClick={e => {
          if (!day) return setOpen(true)
          const button = e.currentTarget
          update(s => setDay(s, item.id, day))
          refocus(() => button, nameOf(item.id))
        }}
      >
        {label}
      </button>
      <DaySheet item={item} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

/** The sheet that asks which day. Mounted only while open, as the booking sheet is, so it always shows the latest counts. */
export function DaySheet({ open, ...rest }: { item: Item; open: boolean; onClose(): void }) {
  return open ? <Sheet {...rest} /> : null
}

function Sheet({ item, onClose }: { item: Item; onClose(): void }) {
  const { items } = useStore()
  const now = useClock()
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<Element | null>(null)
  const titleId = useId()
  const id = useId()
  const days = allowedDays(item, META)
  const counts = dayCounts(items)
  const current = items[item.id]?.day

  useEffect(() => {
    const el = dialog.current
    if (!el || el.open) return
    opener.current = document.activeElement
    el.showModal()
    // The day already chosen is where the visitor starts, not the first day of the trip.
    el.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus()
  }, [])

  const pick = (day: string | null) => {
    update(s => setDay(s, item.id, day))
    dialog.current?.close()
    refocus(() => opener.current, nameOf(item.id))
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      // A tap on the scrim lands on the dialog itself; anything inside lands on the panel.
      onClick={e => e.target === e.currentTarget && e.currentTarget.close()}
      className="mx-auto mt-auto mb-0 max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto border-t-[1.5px] border-ink bg-raised text-ink backdrop:bg-scrim"
    >
      <div className="px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <h2 id={titleId} className="font-display text-[1.875rem] leading-none font-extrabold">
          Which day?
        </h2>
        <p className="mt-1 text-sm leading-[1.3] font-semibold">
          {'name' in item ? item.name : item.title}
          {/* Said once, so a missing Monday is not taken for a fault. */}
          {'name' in item && days.length < tripDays(META).length ? <span className="block font-bold">Only the days it is open are offered.</span> : null}
        </p>

        <div className="mt-4 grid grid-cols-5 gap-1">
          {days.map(day => (
            <button
              key={day}
              type="button"
              aria-label={fmtDay(day)}
              aria-describedby={`${id}${day}`}
              aria-pressed={day === current}
              data-on={day === current ? '' : undefined}
              className={DAY_CELL}
              onClick={() => pick(day)}
            >
              <DayFace day={day} n={counts[day] ?? 0} today={now ? tripDay(now) : undefined} note={{ id: `${id}${day}`, unit: 'planned' }} />
            </button>
          ))}
        </div>

        <div className="mt-5 flex gap-2">
          {current ? (
            <button type="button" className={`${PILL.lg} ${PILL.line}`} onClick={() => pick(null)}>
              No day
            </button>
          ) : null}
          <button type="button" className={`${PILL.lg} ${PILL.line} ml-auto`} onClick={() => dialog.current?.close()}>
            Cancel
          </button>
        </div>
      </div>
    </dialog>
  )
}
