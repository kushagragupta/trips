'use client'
import Link from 'next/link'
import { META, getEvent, getPlace } from '@/lib/data'
import { TIER_LABEL } from '@/lib/labels'
import type { GoaEvent, Mention, Place } from '@/lib/schema'
import type { ItemState } from '@/lib/store'
import { fmtDay, fmtDur, fmtMin, fmtTime, goaClock, openState, opensAt, phase, tripDay } from '@/lib/time'
import { useStore } from '@/lib/use-store'
import { ActionBar } from './action-bar'
import { Mark, markOf } from './mark'
import { SourceChips } from './source-chips'
import { BookedPrompt } from './status-controls'

/**
 * What a row needs to know. `Ranked` and `Ahead` from `now.ts` both fit, and a screen can build one from an id.
 * `from` names where the ride is measured from when the screen does not say so elsewhere.
 */
export type Row = { id: string; kind: 'place' | 'event'; pinned?: boolean; at?: string; leaveBy?: string; travelMin?: number; from?: string }

export const MEDIUM = 'font-display text-[1.375rem] leading-none font-extrabold'
const EVENT_STATUS = { confirmed: undefined, rumoured: 'unconfirmed', 'sold-out': 'sold out', cancelled: 'cancelled' } as const

/** The left column: one large figure or word when there is one, and the small lines under it. */
function when(row: Row, item: Place | GoaEvent, mine: ItemState, now: Date): { big?: string; lines: string[] } {
  const about = row.travelMin === undefined ? [] : [`about ${fmtDur(row.travelMin)}`, ...(row.from ? [`from ${row.from}`] : [])]
  const clock = (iso: string, tag?: string) => {
    const d = new Date(iso)
    const [time, half] = fmtTime(d).split(' ')
    // The date is written only when the time is not on today's trip day, and then as the calendar date.
    const other = tripDay(d) === tripDay(now) ? [] : [fmtDay(goaClock(d).date)]
    return { big: time, lines: [tag ? `${half}, ${tag}` : half, ...other] }
  }
  if (mine.done) {
    const [, day, month] = fmtDay(mine.done).split(' ')
    return { big: day, lines: [`${month}, done`] }
  }
  if (mine.booking) return clock(mine.booking.at, 'booked') // pinned or not, a booked item says when it is booked for
  if (!('name' in item)) {
    const c = clock(item.start, EVENT_STATUS[item.status])
    return { big: c.big, lines: [...c.lines, ...about] }
  }
  // Whether a place is open is a fact about this minute, so it is only stated during the trip.
  const state = phase(now, META) === 'during' ? openState(item.hours, now) : 'unknown'
  if (state === 'open') return { big: 'Open', lines: about }
  const next = state === 'unknown' ? null : opensAt(item.hours, now)
  if (next !== null) {
    const [time, half] = fmtMin(next).split(' ')
    return { big: time, lines: [`${half}, opens`, ...about] }
  }
  return state === 'closed' ? { big: 'Closed', lines: about } : { lines: about }
}

/** An event's proof is the post that announced it. */
export const announced = (event: GoaEvent): Mention[] => [{ source: /instagram\.com/.test(event.sourceUrl) ? 'instagram' : 'web', url: event.sourceUrl }]

/** The tide-table column: when, in the condensed face. Red when the item leads. */
export function WhenColumn({ row, item, mine, now, lead }: { row: Row; item: Place | GoaEvent; mine: ItemState; now: Date; lead?: boolean }) {
  const w = when(row, item, mine, now)
  return (
    <div className={lead ? 'text-go' : undefined}>
      {w.big ? (
        // Times are set larger than status words: "Closed" at the size of a time would not fit the column.
        <p className={`mb-1 font-display font-extrabold ${/\d/.test(w.big) ? 'text-[2.5rem] leading-[0.95]' : 'text-[2.125rem] leading-[1.1]'}`}>{w.big}</p>
      ) : row.travelMin !== undefined ? (
        // Nothing timed to lead with, so the ride takes the large slot.
        <p className={`${MEDIUM} mb-1`}>
          about
          <br />
          {fmtDur(row.travelMin)}
        </p>
      ) : 'name' in item ? (
        // No time and no ride to state, as on the book-ahead list: how much the place matters.
        <p className={MEDIUM}>{TIER_LABEL[item.tier]}</p>
      ) : null}
      {/* Without a large figure the first line, the ride, already took its place. */}
      {(w.big ? w.lines : w.lines.slice(1)).map(line => (
        <p key={line} className="text-[0.78125rem] leading-[1.3] font-bold">
          {line}
        </p>
      ))}
    </div>
  )
}

/** One item as a tide-table line: when on the left, then the mark, the name, why, and what can be done about it. `onMap`: shown under the map. */
export function ItemRow({ row, now, lead, onMap }: { row: Row; now: Date; lead?: boolean; onMap?: boolean }) {
  const mine = useStore().items[row.id] ?? {}
  const item = row.kind === 'place' ? getPlace(row.id) : getEvent(row.id)
  if (!item) return null

  const place = 'name' in item ? item : null
  const event = 'name' in item ? null : item
  const mentions = event ? announced(event) : (place?.signal.mentions ?? [])
  const primary = !lead ? undefined : mine.booking ? 'directions' : event ? 'tickets' : place?.bookAhead ? 'book' : 'directions'

  return (
    <article data-testid="now-row" className="grid grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5 py-3.5">
      <WhenColumn row={row} item={item} mine={mine} now={now} lead={lead} />
      <div>
        <div className="flex gap-2">
          {/* The mark is set a little under the title's size and dropped to sit on its first line. */}
          <span className="mt-[0.1875rem] text-xl leading-none">
            <Mark state={markOf(mine)} />
          </span>
          <h2 className="text-[1.4375rem] leading-[1.15] font-bold text-balance">
            <Link
              href={`/goa/${row.kind}/${row.id}/`}
              className="relative block underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-2.5 hover:underline"
            >
              {event?.title ?? place?.name}
            </Link>
          </h2>
        </div>
        <p className="mt-1 text-sm leading-normal font-semibold">
          {item.why}
          <SourceChips mentions={mentions} max={2} />
        </p>
        {row.pinned && row.leaveBy ? <p className="mt-1 text-sm font-bold">Leave by {fmtTime(new Date(row.leaveBy))}</p> : null}
      </div>
      <div className="col-span-2 mt-3">
        <ActionBar item={item} primary={primary} withStatus onMap={onMap} />
      </div>
      <BookedPrompt item={item} />
    </article>
  )
}
