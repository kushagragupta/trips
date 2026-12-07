'use client'
import Link from 'next/link'
import { useId, type ReactNode } from 'react'
import { CheckIcon } from '@phosphor-icons/react'
import { META, getArea, venueArea } from '@/lib/data'
import { TIER_LABEL } from '@/lib/labels'
import type { GoaEvent, Mention, Place } from '@/lib/schema'
import { toggleSaved } from '@/lib/store'
import { dayMinute, fmtMin, isHoliday, openOn, openState, opensAt, phase, tripDay } from '@/lib/time'
import { update, useStore } from '@/lib/use-store'
import { MEDIUM, WhenColumn, announced } from './item-row'
import { Mark, markOf } from './mark'
import { PILL } from './pill'
import { RowTitle } from './row-title'
import { SourceChips } from './source-chips'

const SMALL = 'text-[0.78125rem] leading-[1.3] font-bold'

type LineProps = {
  id: string; href: string; title: string; left: ReactNode; where: string; why?: string; mentions?: Mention[]
  aside?: ReactNode; action?: ReactNode; as?: 'h3' | 'h4'; brief?: boolean
}

/**
 * The compact tide-table line: a short left column, then the mark, the name and where.
 * Browsing adds `why` with its sources and Save. Saved leaves those out and puts its own control in `aside`, at the right edge.
 * `action` stands in for Save: the pills of a row that is planned from, under its text and out to the right edge.
 * `as` is the heading its name is: `h4` under a list that has a heading of its own inside a section.
 * `brief` is a line on Now: why holds one line and carries no sources, so three lines with their where and their action fit the screen.
 */
export function Line({ id, href, title, left, where, why, mentions = [], aside, action, as: Name = 'h3', brief }: LineProps) {
  const mine = useStore().items[id]
  const titleId = useId()
  return (
    <article className={`grid gap-x-2.5 py-3.5 ${aside ? 'grid-cols-[5.75rem_minmax(0,1fr)_auto]' : 'grid-cols-[5.75rem_minmax(0,1fr)]'}`}>
      {/* Beside the action too, so a tall figure on the left does not push the pills down from the text they belong to. */}
      <div className={action ? 'row-span-2' : undefined}>{left}</div>
      <div>
        <div className="flex gap-2">
          <span className="mt-0.5 text-lg leading-none">
            <Mark state={markOf(mine)} />
          </span>
          {/* The name's line is the link's width, so a three-letter name is still 44 pixels to the finger. */}
          <Name className="min-w-0 flex-1 text-[1.1875rem] leading-[1.2] font-bold text-balance">
            <Link id={titleId} href={href} className="relative block underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3 hover:underline">
              {title}
            </Link>
          </Name>
        </div>
        <p className="mt-1 text-sm leading-[1.35] font-bold">{where}</p>
        {why ? (
          <>
            <p className={`mt-1 text-sm leading-normal font-semibold ${brief ? 'line-clamp-1' : ''}`}>
              {why}
              {brief ? null : <SourceChips mentions={mentions} max={2} />}
            </p>
            {action ? null : (
              <button type="button" className={`${PILL.sm} ${mine?.saved ? PILL.on : PILL.line} mt-3`} onClick={() => update(s => toggleSaved(s, id))}>
                {mine?.saved ? 'Saved' : 'Save'}
              </button>
            )}
          </>
        ) : null}
      </div>
      {aside}
      {/* A control that has nothing to offer draws nothing (a booked item has no day control), and then the space goes too. */}
      {action ? (
        <div className="col-start-2 -col-end-1 mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-2 empty:hidden">
          <RowTitle value={titleId}>{action}</RowTitle>
        </div>
      ) : null}
    </article>
  )
}

/**
 * The box that marks a row done, for a line's `aside`. Drawn from the tokens: the browser's own box is grey on grey in
 * the dark theme. The label is its 44 pixel target, pulled out so the box sits on the title's first line and ends where
 * the hairline does.
 */
export function Tick({ title, done, onChange }: { title: string; done: boolean; onChange(done: boolean): void }) {
  return (
    <label className="-mt-[0.6875rem] -mr-[0.6875rem] -mb-2 grid size-11 cursor-pointer place-items-center">
      <input
        type="checkbox"
        aria-label={`Done: ${title}`}
        className="peer col-start-1 row-start-1 size-[1.375rem] cursor-pointer appearance-none border-[1.5px] border-ink bg-raised checked:bg-ink"
        checked={done}
        onChange={e => onChange(e.target.checked)}
      />
      <CheckIcon aria-hidden size={15} weight="bold" className="pointer-events-none col-start-1 row-start-1 text-ground opacity-0 peer-checked:opacity-100" />
    </label>
  )
}

/** Whether a place is open is a fact about this minute, so it is only stated during the trip, and never from hours nobody confirmed. */
function openWords(place: Place, now: Date | null): string | null {
  if (!now || phase(now, META) !== 'during') return null
  if (!openOn(place, tripDay(now))) return 'closed today' // a weekday it does not operate, whatever its hours
  const state = openState(place.hours, now)
  if (state === 'unknown') return null
  const next = state === 'open' ? null : opensAt(place.hours, now)
  const words = state === 'open' ? 'open now' : next === null ? 'closed' : `opens ${fmtMin(next)}`
  // The weekly hours on record are not the holiday's.
  return isHoliday(tripDay(now), dayMinute(now)) ? `${words}. Holiday: hours may differ` : words
}

/** One place on a browsing list. Its left column is what the list is ranked by: how much it matters, then what it costs. */
/** `rank`: the place's published rank on a ranked list, which then leads the row in place of the tier word. */
export function PlaceRow({ place, now, rank }: { place: Place; now: Date | null; rank?: number }) {
  return (
    <Line
      id={place.id}
      href={`/goa/place/${place.id}/`}
      title={place.name}
      where={[place.locality ?? getArea(place.area)?.name, openWords(place, now)].filter(Boolean).join(', ')}
      why={place.why}
      mentions={place.signal.mentions}
      left={
        <>
          {rank ? (
            <p className={SMALL}>
              <span className="sr-only">Rank </span>
              <span className="mb-1 block font-display text-[1.875rem] leading-none font-extrabold tabular-nums">{rank}</span>
              {TIER_LABEL[place.tier]}
            </p>
          ) : (
            <p className={MEDIUM}>{TIER_LABEL[place.tier]}</p>
          )}
          {place.price ? (
            <p className={`${rank ? '' : 'mt-1 '}${SMALL}`}>
              <span aria-hidden>{'₹'.repeat(place.price)}</span>
              <span className="sr-only">Price level {place.price} of 4</span>
            </p>
          ) : null}
        </>
      }
    />
  )
}

/** One event on a browsing list. Its left column is when, as on the Now screen. `action` stands in for Save, as on a line. */
/** `ofDay`: on the list of that trip day, which the row is read against. */
export function EventRow({ event, now, action, brief, ofDay }: { event: GoaEvent; now: Date | null; action?: ReactNode; brief?: boolean; ofDay?: string }) {
  const mine = useStore().items[event.id] ?? {}
  return (
    <Line
      id={event.id}
      href={`/goa/event/${event.id}/`}
      title={event.title}
      where={[event.venueName, venueArea(event)].filter(Boolean).join(', ')}
      why={event.why}
      mentions={announced(event)}
      action={action}
      brief={brief}
      left={
        now ? (
          <WhenColumn row={{ id: event.id, kind: 'event', ofDay }} item={event} mine={mine} now={now} />
        ) : (
          <div aria-hidden className="h-9 w-16 rounded-full bg-ink/10" />
        )
      }
    />
  )
}
