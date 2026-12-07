'use client'
import Link from 'next/link'
import { META, getEvent, getPlace } from '@/lib/data'
import { SLOT_LABEL, TIER_LABEL } from '@/lib/labels'
import type { GoaEvent, Mention, Place, Slot } from '@/lib/schema'
import type { ItemState } from '@/lib/store'
import { closesAt, dayMinute, eventSpan, fmtDay, fmtDur, fmtMin, fmtTime, goaClock, isHoliday, opensAt, phase, slotWindows, sunFor, tripDay } from '@/lib/time'
import { useStore } from '@/lib/use-store'
import { ActionBar } from './action-bar'
import { Flag, Mark, markOf } from './mark'

/**
 * What a row needs to know. `Ranked` and `Ahead` from `now.ts` both fit, and a screen can build one from an id.
 * `from` names where the ride is measured from when the screen does not say so elsewhere.
 * `slot`: the slot a place is listed for, named when its hours are unknown. Its clock time (`at`) is never shown as the place's.
 * `planned`: on the plan for the day the list is about, from `rankNow`.
 * `ofDay`: the list is about a day and reads the row at that day's noon, so an event running then is "On", not "On now".
 */
export type Row = { id: string; kind: 'place' | 'event'; pinned?: boolean; at?: string; slot?: Slot; leaveBy?: string; travelMin?: number; from?: string; planned?: true; ofDay?: true }

export const MEDIUM = 'font-display text-[1.375rem] leading-none font-extrabold'
export const EVENT_STATUS = { confirmed: undefined, rumoured: 'unconfirmed', 'sold-out': 'sold out', cancelled: 'cancelled' } as const

/** What the left column says: one large figure or state word (`big`), or a smaller word (`word`), and the small lines under it. */
export type When = { big?: string; word?: string; lines: string[] }

/** The left column of a row. A planned row says so last. */
export function when(row: Row, item: Place | GoaEvent, mine: ItemState, now: Date): When {
  const w = timing(row, item, mine, now)
  return row.planned ? { ...w, lines: [...w.lines, 'On your plan'] } : w
}

/** The slot an unknown-hours place is listed for: the row's own, else the first of the place's slots not yet over today, else its first. */
function slotFor(row: Row, place: Place, now: Date): Slot {
  if (row.slot) return row.slot
  const m = dayMinute(now)
  return slotWindows(sunFor(tripDay(now), META).sunset).find(([slot, , end]) => end > m && place.slots.includes(slot))?.[0] ?? place.slots[0]
}

function timing(row: Row, item: Place | GoaEvent, mine: ItemState, now: Date): When {
  const about = row.travelMin === undefined ? [] : [`about ${fmtDur(row.travelMin)}`, ...(row.from ? [`from ${row.from}`] : [])]
  const today = tripDay(now)
  const clock = (iso: string, tag?: string) => {
    const d = new Date(iso)
    const [time, half] = fmtTime(d).split(' ')
    // The date is written only when the time is not on today's trip day, and then as the calendar date.
    const other = tripDay(d) === today ? [] : [fmtDay(goaClock(d).date)]
    return { big: time, lines: [tag ? `${half}, ${tag}` : half, ...other] }
  }
  if (mine.done) {
    const [, day, month] = fmtDay(mine.done).split(' ')
    return { big: day, lines: [`${month}, done`] }
  }
  if (mine.booking) return clock(mine.booking.at, 'booked') // pinned or not, a booked item says when it is booked for
  if (!('name' in item)) {
    const status = EVENT_STATUS[item.status]
    const tags = status ? [status] : []
    const span = eventSpan(item)
    const t = now.getTime()
    if (span.end <= t) return clock(item.start, 'ended')
    if (item.timeTba) {
      // Only the date is known. The clock time on record is a placeholder and is never shown, nor read as "on now".
      const [, day, month] = fmtDay(item.start.slice(0, 10)).split(' ')
      return { big: day, lines: [month, 'Time not announced', ...tags, ...about] }
    }
    if (span.start <= t) {
      // An end nobody announced is a guess, so it is not given. The weekday and the date, without the month, fit the column.
      const short = (d: Date) => fmtDay(goaClock(d).date).split(' ', 2).join(' ')
      // A clock time alone is read as the next one to come round: an end a day or more off gives its day instead.
      const ends = item.end ? new Date(item.end) : null
      const till = !ends ? [] : [`till ${ends.getTime() - t < 86_400_000 ? fmtTime(ends) : short(ends)}`]
      const since = tripDay(new Date(span.start)) === today ? [] : [`since ${short(new Date(span.start))}`]
      return { big: row.ofDay ? 'On' : 'On now', lines: [...till, ...since, ...tags, ...about] }
    }
    const c = clock(item.start, status)
    return { big: c.big, lines: [...c.lines, ...about] }
  }
  // Whether a place is open is a fact about this minute, so it is only stated during the trip.
  if (phase(now, META) !== 'during') return { lines: about }
  // The slot a place is listed for has a clock time, and it is not the place's: with no hours on record the slot is named and no time given.
  if (!item.hours) return { word: SLOT_LABEL[slotFor(row, item, now)], lines: ['hours not confirmed', ...about] }
  // The weekly hours on record are not the holiday's.
  const holiday = isHoliday(today, dayMinute(now)) ? ['Holiday: hours may differ'] : []
  const shuts = closesAt(item.hours, now)
  if (shuts !== null) return { big: 'Open', lines: [shuts === Infinity ? 'all day' : `till ${fmtMin(shuts)}`, ...holiday, ...about] }
  const next = opensAt(item.hours, now)
  if (next !== null) {
    const [time, half] = fmtMin(next).split(' ')
    return { big: time, lines: [`${half}, opens`, ...holiday, ...about] }
  }
  return { big: 'Closed', lines: [...holiday, ...about] }
}

/** An event's proof is the post that announced it. */
export const announced = (event: GoaEvent): Mention[] => [{ source: /instagram\.com/.test(event.sourceUrl) ? 'instagram' : 'web', url: event.sourceUrl }]

/**
 * The tide-table column: when, in the condensed face. Red when the lead row leads with a clock time: red is the next
 * time, never a date, a ride or a word.
 */
export function WhenColumn({ row, item, mine, now, lead }: { row: Row; item: Place | GoaEvent; mine: ItemState; now: Date; lead?: boolean }) {
  const w = when(row, item, mine, now)
  const figure = !!w.big && /\d/.test(w.big)
  const over = !('name' in item) && eventSpan(item).end <= now.getTime()
  return (
    <div className={lead && !over && w.big?.includes(':') ? 'text-go' : undefined}>
      {w.big ? (
        // Times are set larger than status words: "Closed" at the size of a time would not fit the column.
        <p className={`mb-1 font-display font-extrabold ${figure ? 'text-[2.5rem] leading-[0.95]' : 'text-[2.125rem] leading-[1.1]'}`}>{w.big}</p>
      ) : w.word ? (
        // A slot's name, at the size of the tier words: "Late night" fits the column.
        <p className={`mb-1 ${MEDIUM}`}>{w.word}</p>
      ) : !w.lines.length && 'name' in item ? (
        // No time and no ride to state, as on the book-ahead list: how much the place matters.
        <p className={MEDIUM}>{TIER_LABEL[item.tier]}</p>
      ) : null}
      {/* With nothing timed the ride stays in the small lines: "about" is never the large figure. */}
      {w.lines.map(line => (
        <p key={line} className="text-[0.78125rem] leading-[1.3] font-bold">
          {line}
        </p>
      ))}
    </div>
  )
}

/**
 * One item as a tide-table line: when on the left, then the mark, the name, why, and what can be done about it.
 * On Now the lead carries the lifeguard flag in place of its mark, and each row keeps two actions beside Done; Save, Map
 * and the sources are on the item's page.
 * `onMap`: shown under the map, with its full set of actions and the mark its pin carries.
 * `ahead`: on the book-ahead list, where every row puts its way to book first and a place says why it needs booking.
 */
export function ItemRow({ row, now, lead, onMap, ahead }: { row: Row; now: Date; lead?: boolean; onMap?: boolean; ahead?: boolean }) {
  const mine = useStore().items[row.id] ?? {}
  const item = row.kind === 'place' ? getPlace(row.id) : getEvent(row.id)
  if (!item) return null

  const place = 'name' in item ? item : null
  const event = 'name' in item ? null : item
  const primary = !lead && !ahead ? undefined : mine.booking ? 'directions' : event ? 'tickets' : place?.bookAhead ? 'book' : 'directions'
  // An event that is over has no tickets to offer, wherever its row still shows.
  const ended = !!event && eventSpan(event).end <= now.getTime()
  const actions = <ActionBar item={item} primary={primary} plain={!lead} ended={ended} withStatus onMap={onMap} few={!onMap} />
  // As in the sketch, the lead's actions run the full width; on Now the rows under it keep theirs under their own text.
  const under = lead || onMap

  return (
    <article data-testid="now-row" className="grid grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5 py-3.5">
      <WhenColumn row={row} item={item} mine={mine} now={now} lead={lead} />
      <div>
        <div className="flex gap-2">
          {/* The mark is set a little under the title's size and dropped to sit on its first line. */}
          <span className="mt-[0.1875rem] text-xl leading-none">
            {lead && !onMap ? <Flag state={markOf(mine)} /> : <Mark state={markOf(mine)} />}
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
        {/* Two lines, so three rows fit above the tab bar. The whole of it, and where it came from, are on the item's page. */}
        <p className="mt-1 line-clamp-2 text-sm leading-normal font-semibold">{item.why}</p>
        {ahead && place?.bookAheadNote ? <p className="mt-1 text-sm leading-[1.35] font-bold">{place.bookAheadNote}</p> : null}
        {row.pinned && row.leaveBy ? (
          // Once the time to leave has gone by, the row says so: a far booking can be late the moment it is pinned.
          Date.parse(row.leaveBy) > now.getTime() ? (
            <p className="mt-1 text-sm font-bold">Leave by {fmtTime(new Date(row.leaveBy))}</p>
          ) : (
            <p className="mt-1 text-sm font-bold text-go">Leave now</p>
          )
        ) : null}
        {under ? null : <div className="mt-2.5">{actions}</div>}
      </div>
      {under ? <div className="col-span-2 mt-3">{actions}</div> : null}
    </article>
  )
}
