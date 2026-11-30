'use client'
import Link from 'next/link'
import { useState } from 'react'
import { getGuide } from '@/lib/data'
import { directionsUrl, mapPath, telUrl } from '@/lib/links'
import { setPending } from '@/lib/pending'
import type { GoaEvent, Place } from '@/lib/schema'
import { setDone, toggleSaved } from '@/lib/store'
import { tripDay } from '@/lib/time'
import { update, useStore } from '@/lib/use-store'
import { BookingSheet } from './booking-sheet'
import { PILL } from './pill'
import { refocus } from './status-controls'

export { PILL }

type Primary = 'directions' | 'tickets' | 'book'
type Action = { key: string; label: string; href?: string; out?: boolean; books?: boolean; sheet?: boolean }

/**
 * The actions an item supports, and nothing else: an action whose link is missing from the data is not rendered.
 * With `primary` that action leads, falling back to Directions when its link is missing.
 * Book and Tickets leave a note so the visitor is asked "Mark as booked?" on return; WhatsApp opens the booking sheet first.
 * `onMap` leaves out Map: the row is already on it.
 * `few` is a Now row: the lead and one more, so three rows fit on a phone. Map is on the item's page,
 * and once it is `booked`, booking it again is not offered.
 */
export function actionsFor(item: Place | GoaEvent, { booked, primary, onMap, few }: { booked?: boolean; primary?: Primary; onMap?: boolean; few?: boolean }) {
  const place = 'name' in item ? item : null
  const event = 'name' in item ? null : item
  // A cancelled or sold-out event has no tickets to buy, so nothing to book and nothing to ask about on the way back.
  const selling = event && event.status !== 'cancelled' && event.status !== 'sold-out'
  const every: Action[] = [
    { key: 'tickets', label: 'Tickets', href: selling ? event.ticketUrl : undefined, out: true, books: true },
    { key: 'book', label: 'Book', href: place?.links.booking, out: true, books: true },
    { key: 'whatsapp', label: 'WhatsApp', sheet: !!place?.links.whatsapp },
    { key: 'directions', label: 'Directions', href: directionsUrl(item), out: true },
    { key: 'call', label: 'Call', href: place?.links.phone && telUrl(place.links.phone) },
    // The guide reads `to` and offers the destination's name to copy into a cab app.
    { key: 'cab', label: 'Cab', href: getGuide('getting-around') && `/goa/guides/getting-around/?to=${item.id}` },
    { key: 'map', label: 'Map', href: onMap || few ? undefined : mapPath(item.id) },
  ]
  const all = every.filter(a => (a.href || a.sheet) && !(few && booked && (a.books || a.sheet)))
  const lead = primary ? (all.find(a => a.key === primary) ?? all.find(a => a.key === 'directions')) : undefined
  return { lead, actions: (lead ? [lead, ...all.filter(a => a !== lead)] : all).slice(0, few ? 2 : undefined) }
}

/**
 * An item's actions as pills, the lead larger and in red. `withStatus` adds Save and Done; pages that show status
 * controls of their own leave it off. On a Now row (`few`) Save is on the item's page.
 */
export function ActionBar({ item, primary, withStatus, onMap, few }: { item: Place | GoaEvent; primary?: Primary; withStatus?: boolean; onMap?: boolean; few?: boolean }) {
  const mine = useStore().items[item.id]
  const [sheet, setSheet] = useState(false)
  const { lead, actions } = actionsFor(item, { booked: !!mine?.booking, primary, onMap, few })

  return (
    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2">
      {actions.map(a => {
        const className = a === lead ? `${PILL.lg} ${PILL.go}` : `${PILL.sm} ${PILL.line}`
        const mark = a === lead ? { 'data-primary-action': '' } : null
        if (!a.href) {
          return (
            <button key={a.key} type="button" className={className} onClick={() => setSheet(true)}>
              {a.label}
            </button>
          )
        }
        return a.href.startsWith('/') ? (
          <Link key={a.key} href={a.href} className={className} {...mark}>
            {a.label}
          </Link>
        ) : (
          <a
            key={a.key}
            href={a.href}
            className={className}
            {...mark}
            {...(a.out ? { target: '_blank', rel: 'noopener noreferrer' } : null)}
            // Already booked: there is nothing left to ask on the way back.
            onClick={a.books && !mine?.booking ? () => setPending({ id: item.id }) : undefined}
          >
            {a.label}
          </a>
        )
      })}
      {withStatus ? (
        <span className="flex gap-x-1.5">
          {few ? null : (
            <button type="button" className={`${PILL.sm} ${mine?.saved ? PILL.on : PILL.line}`} onClick={() => update(s => toggleSaved(s, item.id))}>
              {mine?.saved ? 'Saved' : 'Save'}
            </button>
          )}
          <button
            type="button"
            aria-pressed={!!mine?.done}
            className={`${PILL.sm} ${mine?.done ? PILL.on : PILL.line}`}
            onClick={e => {
              // On Now a row marked done (or undone, on the done list) leaves the list, and this button with it:
              // focus goes to the row after it, else the one before, so it does not fall to the page.
              const button = e.currentTarget
              const row = button.closest('article')
              const [next, before] = [row?.nextElementSibling, row?.previousElementSibling].map(el => el?.querySelector('h2 a'))
              update(s => setDone(s, item.id, s.items[item.id]?.done ? null : tripDay(new Date())))
              if (few) refocus(() => button, () => next, () => before)
            }}
          >
            Done
          </button>
        </span>
      ) : null}
      <BookingSheet item={item} open={sheet} via="whatsapp" onClose={() => setSheet(false)} />
    </div>
  )
}
