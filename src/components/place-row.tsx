'use client'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { META, getArea, venueArea } from '@/lib/data'
import { TIER_LABEL } from '@/lib/labels'
import type { GoaEvent, Mention, Place } from '@/lib/schema'
import { toggleSaved } from '@/lib/store'
import { fmtMin, openState, opensAt, phase } from '@/lib/time'
import { update, useStore } from '@/lib/use-store'
import { MEDIUM, WhenColumn, announced } from './item-row'
import { Mark, markOf } from './mark'
import { PILL } from './pill'
import { SourceChips } from './source-chips'

const SMALL = 'text-[0.78125rem] leading-[1.3] font-bold'

type LineProps = { id: string; href: string; title: string; left: ReactNode; where: string; why?: string; mentions?: Mention[]; aside?: ReactNode }

/**
 * The compact tide-table line: a short left column, then the mark, the name and where.
 * Browsing adds `why` with its sources and Save. Saved leaves those out and puts its own control in `aside`, at the right edge.
 */
export function Line({ id, href, title, left, where, why, mentions = [], aside }: LineProps) {
  const mine = useStore().items[id]
  return (
    <article className={`grid gap-x-2.5 py-3.5 ${aside ? 'grid-cols-[5.75rem_minmax(0,1fr)_auto]' : 'grid-cols-[5.75rem_minmax(0,1fr)]'}`}>
      <div>{left}</div>
      <div>
        <div className="flex gap-2">
          <span className="mt-0.5 text-lg leading-none">
            <Mark state={markOf(mine)} />
          </span>
          <h3 className="text-[1.1875rem] leading-[1.2] font-bold text-balance">
            <Link href={href} className="relative block underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3 hover:underline">
              {title}
            </Link>
          </h3>
        </div>
        <p className="mt-1 text-sm leading-[1.35] font-bold">{where}</p>
        {why ? (
          <>
            <p className="mt-1 text-sm leading-normal font-semibold">
              {why}
              <SourceChips mentions={mentions} max={2} />
            </p>
            <button type="button" className={`${PILL.sm} ${mine?.saved ? PILL.on : PILL.line} mt-3`} onClick={() => update(s => toggleSaved(s, id))}>
              {mine?.saved ? 'Saved' : 'Save'}
            </button>
          </>
        ) : null}
      </div>
      {aside}
    </article>
  )
}

/** Whether a place is open is a fact about this minute, so it is only stated during the trip, and never from hours nobody confirmed. */
function openWords(place: Place, now: Date | null): string | null {
  if (!now || phase(now, META) !== 'during') return null
  const state = openState(place.hours, now)
  if (state === 'unknown') return null
  if (state === 'open') return 'open now'
  const next = opensAt(place.hours, now)
  return next === null ? 'closed' : `opens ${fmtMin(next)}`
}

/** One place on a browsing list. Its left column is what the list is ranked by: how much it matters, then what it costs. */
export function PlaceRow({ place, now }: { place: Place; now: Date | null }) {
  return (
    <Line
      id={place.id}
      href={`/goa/place/${place.id}/`}
      title={place.name}
      where={[getArea(place.area)?.name, openWords(place, now)].filter(Boolean).join(', ')}
      why={place.why}
      mentions={place.signal.mentions}
      left={
        <>
          <p className={MEDIUM}>{TIER_LABEL[place.tier]}</p>
          {place.price ? (
            <p className={`mt-1 ${SMALL}`}>
              <span aria-hidden>{'₹'.repeat(place.price)}</span>
              <span className="sr-only">Price level {place.price} of 4</span>
            </p>
          ) : null}
        </>
      }
    />
  )
}

/** One event on a browsing list. Its left column is when, as on the Now screen. */
export function EventRow({ event, now }: { event: GoaEvent; now: Date | null }) {
  const mine = useStore().items[event.id] ?? {}
  return (
    <Line
      id={event.id}
      href={`/goa/event/${event.id}/`}
      title={event.title}
      where={[event.venueName, venueArea(event)].filter(Boolean).join(', ')}
      why={event.why}
      mentions={announced(event)}
      left={
        now ? (
          <WhenColumn row={{ id: event.id, kind: 'event' }} item={event} mine={mine} now={now} />
        ) : (
          <div aria-hidden className="h-9 w-16 rounded-full bg-ink/10" />
        )
      }
    />
  )
}
