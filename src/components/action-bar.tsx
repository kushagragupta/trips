'use client'
import Link from 'next/link'
import { getGuide } from '@/lib/data'
import { directionsUrl, mapPath, telUrl } from '@/lib/links'
import type { GoaEvent, Place } from '@/lib/schema'
import { setDone, toggleSaved } from '@/lib/store'
import { tripDay } from '@/lib/time'
import { update, useStore } from '@/lib/use-store'

const BASE = 'relative inline-flex shrink-0 items-center justify-center rounded-full border-[1.5px] font-semibold whitespace-nowrap'

/** The one button shape. `sm` is 36 pixels tall to the eye and 44 to the finger. */
export const PILL = {
  lg: `${BASE} h-11 px-4 text-sm`,
  sm: `${BASE} h-9 px-3 text-[0.84375rem] after:absolute after:inset-x-0 after:-inset-y-1`,
  line: 'border-ink hover:bg-ink/5 active:bg-ink/10',
  on: 'border-ink bg-ink text-ground',
  go: 'border-go bg-go text-on-go hover:brightness-95 active:brightness-90',
}

type Primary = 'directions' | 'tickets' | 'book'

/**
 * The actions an item supports, and nothing else: an action whose link is missing from the data is not rendered.
 * With `primary` that action leads, larger and in red, falling back to Directions when its link is missing.
 * `withStatus` adds Save and Done; pages that show status controls of their own leave it off.
 */
export function ActionBar({ item, primary, withStatus }: { item: Place | GoaEvent; primary?: Primary; withStatus?: boolean }) {
  const mine = useStore().items[item.id]
  const place = 'name' in item ? item : null
  const event = 'name' in item ? null : item

  const all = [
    { key: 'tickets', label: 'Tickets', href: event?.ticketUrl, out: true },
    { key: 'book', label: 'Book', href: place?.links.booking, out: true },
    { key: 'directions', label: 'Directions', href: directionsUrl(item), out: true },
    { key: 'call', label: 'Call', href: place?.links.phone && telUrl(place.links.phone) },
    { key: 'cab', label: 'Cab', href: getGuide('getting-around') && '/goa/guides/getting-around/' },
    { key: 'map', label: 'Map', href: mapPath(item.id) },
  ].filter(a => a.href)
  const lead = primary && (all.find(a => a.key === primary) ?? all.find(a => a.key === 'directions'))
  const actions = lead ? [lead, ...all.filter(a => a !== lead)] : all

  return (
    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2">
      {actions.map(a => {
        const className = a === lead ? `${PILL.lg} ${PILL.go}` : `${PILL.sm} ${PILL.line}`
        const mark = a === lead ? { 'data-primary-action': '' } : null
        return a.href!.startsWith('/') ? (
          <Link key={a.key} href={a.href!} className={className} {...mark}>
            {a.label}
          </Link>
        ) : (
          <a key={a.key} href={a.href} className={className} {...mark} {...(a.out ? { target: '_blank', rel: 'noopener noreferrer' } : null)}>
            {a.label}
          </a>
        )
      })}
      {withStatus ? (
        <span className="flex gap-x-1.5">
          <button type="button" className={`${PILL.sm} ${mine?.saved ? PILL.on : PILL.line}`} onClick={() => update(s => toggleSaved(s, item.id))}>
            {mine?.saved ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            aria-pressed={!!mine?.done}
            className={`${PILL.sm} ${mine?.done ? PILL.on : PILL.line}`}
            onClick={() => update(s => setDone(s, item.id, s.items[item.id]?.done ? null : tripDay(new Date())))}
          >
            Done
          </button>
        </span>
      ) : null}
    </div>
  )
}
