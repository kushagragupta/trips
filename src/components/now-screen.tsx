'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useId, useRef, useState, type ReactNode, type Ref } from 'react'
import { AREAS, EVENTS, META, PLACES, getEvent, getGuide, getPlace } from '@/lib/data'
import { haversineKm } from '@/lib/geo'
import { SLOT_LABEL, WHERE_LABEL } from '@/lib/labels'
import { bookAhead, flightRows, rankNow, tripEndsToday, type Mode } from '@/lib/now'
import { addDays, dayRange, fmtDay, fmtDur, fmtTime, goaClock, goaInstant, isHoliday, phase, slotAt, sunFor, tripDay } from '@/lib/time'
import { useClock, useLocationBlocked, useWhere } from '@/lib/use-now'
import { useStore } from '@/lib/use-store'
import { PILL } from './action-bar'
import { Empty, setQuery } from './browse-parts'
import { DayRows } from './day-screen'
import { FlightRow } from './flight-row'
import { ItemRow, type Row } from './item-row'
import { ModeSwitch } from './mode-switch'
import { Notices } from './notices'
import { BookedPrompt, handOver, refocus } from './status-controls'
import { SunArc, type ArcPin } from './sun-arc'

const DISPLAY = 'font-display text-[1.875rem] leading-none font-extrabold'
// A link in the header's lines. Its tap area reaches up over the title and only a little into the line below: 45 pixels in all.
const HEAD_LINK = 'relative font-bold underline underline-offset-4 after:absolute after:-inset-x-2 after:-top-[1.375rem] after:-bottom-1.5'
const AHEAD = 6 // book-ahead rows shown before the trip until Show more is tapped

function Header({ line, children }: { line?: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex items-end justify-between gap-3 px-5 pt-[1.125rem]">
      <div>
        <h1 className="font-display text-[2.625rem] leading-none font-extrabold">Next up</h1>
        {/* The line keeps its height while empty so the header does not jump when the clock arrives. */}
        <p className="mt-1 text-sm leading-[1.3] font-semibold">{line ?? ' '}</p>
      </div>
      {children}
    </header>
  )
}

/** `holidaySaid`: the screen has said once that a holiday's hours may differ, so no row says it again. */
function Rows({ rows, now, lead, ahead, label, ref, holidaySaid }: { rows: Row[]; now: Date; lead?: boolean; ahead?: boolean; label?: string; ref?: Ref<HTMLElement>; holidaySaid?: true }) {
  return (
    <section ref={ref} aria-label={label} className="mx-5 divide-y-[1.5px] divide-line">
      {rows.map((row, i) => (
        <ItemRow key={row.id} row={holidaySaid ? { ...row, holidaySaid } : row} now={now} lead={lead && i === 0} ahead={ahead} />
      ))}
    </section>
  )
}

const ListLabel = ({ children }: { children: ReactNode }) => (
  <p className="mx-5 mt-6 border-b-[1.5px] border-ink pb-2 text-sm font-bold">{children}</p>
)

const MODES: Mode[] = ['now', 'near', 'tonight', 'tomorrow']
type View = { mode: Mode; more: boolean }

/**
 * The mode and "Show more" are kept in the address, as Saved and Map keep their views, so Back from a row's page returns
 * to the same list. A tap shows at once and the address follows; the address leads when something else changes it:
 * Back, or a tap on the Now tab.
 */
function useView(): [View, (view: View) => void] {
  const params = useSearchParams()
  const inAddress: View = { mode: MODES.find(m => m === params.get('show')) ?? 'now', more: params.get('more') === '1' }
  const key = `${inAddress.mode} ${inAddress.more}`
  const [view, setView] = useState(inAddress)
  const [seen, setSeen] = useState(key)
  if (key !== seen) {
    setSeen(key)
    setView(inAddress)
  }
  const set = (next: View) => {
    setView(next)
    setQuery({ show: next.mode === 'now' ? null : next.mode, more: next.more ? '1' : null })
  }
  return [view, set]
}

/** The screen, with the one "Mark as booked?" question it asks for whichever item it was raised for. */
export function NowScreen() {
  return (
    <>
      {/* The screen reads the address, so the exported page holds the loading shape until the browser takes over. */}
      <Suspense fallback={<NowLoading />}>
        <Now />
      </Suspense>
      <BookedPrompt />
    </>
  )
}

/** The header and the shape of three rows, until the clock and the address have been read. */
function NowLoading() {
  return (
    <>
      <Notices />
      {/* Two lines kept, as the trip's header has at least the date and where distances are from. */}
      <Header line={<span className="block whitespace-pre">{' \n '}</span>} />
      <div aria-busy="true">
        <p role="status" className="sr-only">
          Loading
        </p>
        <div className="mt-1 aspect-[390/124]" />
        <div className="mx-5 h-11 rounded-full border-[1.5px] border-line" />
        <div className="mx-5 mt-1 divide-y-[1.5px] divide-line">
          {[0, 1, 2].map(i => (
            <div key={i} className="grid grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5 py-3.5">
              <div className="h-9 w-16 rounded-full bg-ink/10" />
              <div>
                <div className="h-6 w-4/5 rounded-full bg-ink/10" />
                <div className="mt-2.5 h-3.5 rounded-full bg-ink/10" />
                <div className="mt-2 h-3.5 w-2/3 rounded-full bg-ink/10" />
                <div className="mt-3.5 h-9 w-3/4 rounded-full border-[1.5px] border-line" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

function Now() {
  const state = useStore()
  const now = useClock()
  const [{ mode, more }, setView] = useView()
  // Location is asked for on a tap, on Near me or Use my location. Near me from the address (a load, Back, a saved
  // link) uses it only where the browser already allows it, so it never asks unbidden. Once the browser gives no
  // location (the prompt dismissed or refused), Use my location and Near me ask again.
  const [asks, setAsks] = useState(0)
  const list = useRef<HTMLElement>(null)
  const locating = useRef<HTMLSpanElement>(null)
  const distances = useRef<HTMLSpanElement>(null)
  const where = useWhere(state, now, asks)
  const asking = asks > 0 && !where.refused
  const ask = () => setAsks(n => n + 1)
  const blocked = useLocationBlocked(asks > 0)
  const tomorrowId = useId()

  const notices = <Notices />

  if (!now) return <NowLoading />

  const clock = goaClock(now)
  const stage = phase(now, META)

  if (stage === 'before') {
    const days = Math.round((Date.parse(META.window.start) - Date.parse(clock.date)) / 86_400_000)
    const ahead = bookAhead(PLACES, EVENTS, state, { now, meta: META })
    const guide = getGuide('book-ahead')
    // Most important first, so the top of the list is what to book; the rest waits for a tap, as on the trip's own Now.
    const hidden = more ? 0 : Math.max(0, ahead.length - AHEAD)
    return (
      <>
        {notices}
        <Header
          line={
            <>
              {fmtDay(clock.date)}
              {/* Planning ahead is what the days before the trip are for: the first day is one tap away. */}
              <Link href={`/goa/day/${META.window.start}/`} className={`${HEAD_LINK} mt-1.5 block w-fit`}>
                Plan by day
              </Link>
            </>
          }
        />
        <p className={`${DISPLAY} px-5 pt-5`}>
          Trip starts in <span className="text-go">{days === 1 ? '1 day' : `${days} days`}</span>
        </p>
        <ListLabel>Book ahead</ListLabel>
        {guide ? (
          // The list below is places and tickets. Trains, rooms and scooters are booked ahead too, and the guide says which.
          <p className="mx-5 border-b-[1.5px] border-line py-3 text-sm leading-normal font-semibold">
            Guide:{' '}
            <Link href={`/goa/guides/${guide.id}/`} className="relative font-bold underline underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-3">
              {guide.title}
            </Link>
          </p>
        ) : null}
        {ahead.length ? <Rows ref={list} rows={hidden ? ahead.slice(0, AHEAD) : ahead} now={now} lead ahead label="Book ahead" /> : <Empty>Nothing left to book ahead.</Empty>}
        {hidden ? <ShowMore n={hidden} onClick={() => setView({ mode, more: true })} reveal={() => list.current?.querySelectorAll('h2 a')[AHEAD]} /> : null}
      </>
    )
  }

  if (stage === 'after') {
    const done = Object.entries(state.items)
      .filter(([id, mine]) => mine.done && (getPlace(id) || getEvent(id)))
      .sort(([a, x], [b, y]) => y.done!.localeCompare(x.done!) || a.localeCompare(b))
      .map(([id]): Row => ({ id, kind: getPlace(id) ? 'place' : 'event' }))
    // A flight home on the morning after the last day has not left yet: it stays until it has.
    const flights = flightRows(state.flights, now, where.pos)
    return (
      <>
        {notices}
        <Header line={fmtDay(clock.date)} />
        {flights.length ? (
          <section aria-label="Flights" className="mx-5 mt-4 divide-y-[1.5px] divide-line border-y-[1.5px] border-line">
            {flights.map(f => (
              <FlightRow key={f.id} row={f} now={now} />
            ))}
          </section>
        ) : null}
        <ListLabel>Done on this trip</ListLabel>
        {done.length ? <Rows rows={done} now={now} label="Done on this trip" /> : <Empty>Nothing was marked done.</Empty>}
      </>
    )
  }

  const day = tripDay(now)
  const nowMin = clock.date === day ? clock.minutes : clock.minutes + 1440 // 00:00 to 02:59 belongs to the evening before
  const sun = sunFor(day, META)
  const slot = slotAt(now, META)
  const area = [...AREAS].sort((a, b) => haversineKm(where.pos, a) - haversineKm(where.pos, b))[0]
  const ranked = rankNow({ now, pos: where.pos, mode, places: PLACES, events: EVENTS, state, meta: META })
  const tomorrow = addDays(day, 1)
  // Today's flights are rows of today's lists and count toward the three, so the first screen still ends at the tab bar.
  const flights = mode === 'tomorrow' ? [] : flightRows(state.flights, now, where.pos)
  const leaving = flights.some(f => f.dir === 'out')
  const first = Math.max(1, 3 - flights.length)
  const rest = Math.min(3, ranked.length - first)
  // Where rides are measured from is said once, under the date. A place gets no time from the slot it is listed for,
  // on its row or on the arc: a row gives the place's own hours, and the arc pins what has a time of its own.
  const shown: Row[] = ranked.slice(0, more ? first + 3 : first)
  // From midnight to 03:00 the calendar has moved on and the night has not: the date is the calendar's, and the night's page is named under it.
  const late = clock.date !== day && day >= META.window.start
  // The weekly hours on record are not a holiday's. Tomorrow says so of its own day, beside its date.
  const holiday = mode !== 'tomorrow' && isHoliday(day, nowMin)
  const dayLink = (
    <Link href={`/goa/day/${day < META.window.start ? META.window.start : day}/`} className={HEAD_LINK}>
      {fmtDay(late ? day : clock.date)}
    </Link>
  )

  // Today's plans on the arc: what is booked, what was done at a known time, and the timed rows below.
  const { from, to } = dayRange(day, META)
  const midnight = goaInstant(day, '00:00').getTime()
  const pins: ArcPin[] = []
  const pin = (iso: string | undefined, label: string, pinState: ArcPin['state']) => {
    const t = iso ? Date.parse(iso) : NaN
    if (t >= from && t < to) pins.push({ min: Math.round((t - midnight) / 60_000), label, state: pinState })
  }
  for (const [id, mine] of Object.entries(state.items)) {
    const event = getEvent(id)
    const label = getPlace(id)?.name ?? event?.title
    if (!label || event?.status === 'cancelled') continue
    if (mine.done === day) pin(mine.booking?.at ?? event?.start, label, 'done')
    else if (!mine.done) pin(mine.booking?.at, label, 'booked')
  }
  for (const row of shown) {
    const label = getPlace(row.id)?.name ?? getEvent(row.id)?.title
    if (label && row.kind === 'event' && !row.pinned && !state.items[row.id]?.booking) pin(row.at, label, 'next')
  }

  return (
    <>
      {notices}
      <Header
        line={
          <>
            {/* Today's date leads to today's page: its plan, its events and what is good. */}
            {late ? fmtDay(clock.date) : dayLink}
            {area ? `, ${area.name}` : null}
            {late ? <span className="block">Night of {dayLink}</span> : null}
            {/* One line for every ride and time to leave below, booked rows included (spec 9). */}
            <span ref={distances} tabIndex={-1} className="block">
              Distances from {WHERE_LABEL[where.source]}
            </span>
            {where.source === 'gps' || (!where.away && !asks) ? null : (
              // Kept from the first ask on, so a refusal is read out where focus already is, with Use my location under it.
              // Once a fix in Goa arrives this line goes, and focus moves to the line above, which now names it.
              <span ref={handOver(locating, () => distances.current)} role="status" tabIndex={-1} className="block">
                {where.away ? 'Your phone is outside Goa.' : blocked ? 'Location is blocked for this site.' : asking ? 'Waiting for your location.' : 'Could not get your location.'}
              </span>
            )}
            {where.source === 'gps' || where.away || asking ? null : (
              <button
                type="button"
                className="relative block font-bold underline underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-[0.8125rem]"
                onClick={() => {
                  ask()
                  refocus(() => locating.current) // the button gives way to what the location is doing
                }}
              >
                Use my location
              </button>
            )}
          </>
        }
      >
        <p className={`${DISPLAY} text-right`}>
          {fmtTime(now)}
          {/* Ink: a countdown is something to know, not a time to act on. */}
          <span className="mt-1 block font-sans text-[0.8125rem] leading-[1.3] font-bold">
            {nowMin >= sun.sunrise && nowMin < sun.sunset ? `Sunset in ${fmtDur(sun.sunset - nowMin)}` : `${SLOT_LABEL[slot.next]} in ${fmtDur(slot.nextInMin)}`}
          </span>
        </p>
      </Header>
      <SunArc sunrise={sun.sunrise} sunset={sun.sunset} nowMin={nowMin} pins={pins} />
      <div className="mx-5 mb-1">
        <ModeSwitch
          value={mode}
          onChange={m => {
            setView({ mode: m, more: false })
            if (m === 'near' && !asking) ask()
          }}
        />
        {/* Said once for every row below, as a day's page says it once: on each row it took two lines of the column. */}
        {holiday ? <p className="mt-2 text-[0.8125rem] leading-[1.3] font-bold">Holiday: hours may differ</p> : null}
      </div>
      {flights.length ? (
        <section aria-label="Flights today" className="mx-5 divide-y-[1.5px] divide-line border-b-[1.5px] border-line">
          {flights.map(f => (
            <FlightRow key={f.id} row={f} now={now} />
          ))}
        </section>
      ) : null}
      {mode === 'tomorrow' ? (
        tripEndsToday(now, META) ? (
          <Empty>The trip ends today.</Empty>
        ) : (
          // Tomorrow is tomorrow's page in short: its plan, its events and what is good that day, drawn as that page draws them.
          <section ref={list} aria-labelledby={tomorrowId} className="mx-5 mt-4">
            <h2 id={tomorrowId} className="border-b-[1.5px] border-ink pb-2 text-sm font-bold">
              <Link href={`/goa/day/${tomorrow}/`} className="relative inline-block underline underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-3">
                {fmtDay(tomorrow)}
              </Link>
              {isHoliday(tomorrow, 20 * 60) ? <span className="ml-2">Holiday: hours may differ</span> : null}
            </h2>
            {shown.length ? <DayRows rows={shown} day={tomorrow} from={where.pos} now={now} /> : <p className="py-3.5 text-base font-semibold">Nothing is listed for tomorrow yet.</p>}
          </section>
        )
      ) : shown.length ? (
        // A departure is the day's next step and carries the red, so no row under it does.
        <Rows ref={list} rows={shown} now={now} lead={!leaving} holidaySaid={holiday || undefined} />
      ) : (
        <Empty>Nothing fits right now.</Empty>
      )}
      {!more && rest > 0 ? (
        <ShowMore n={rest} onClick={() => setView({ mode, more: true })} reveal={() => list.current?.querySelectorAll(mode === 'tomorrow' ? 'h3 a' : 'h2 a')[first]} />
      ) : null}
    </>
  )
}

/** The pill under a shortened list. It goes once it is used, so focus moves to the first row it revealed. */
function ShowMore({ n, onClick, reveal }: { n: number; onClick(): void; reveal(): Element | null | undefined }) {
  return (
    <div className="mx-5 border-t-[1.5px] border-line pt-3.5">
      <button
        type="button"
        className={`${PILL.lg} ${PILL.line} w-full`}
        onClick={() => {
          onClick()
          refocus(reveal)
        }}
      >
        Show {n} more
      </button>
    </div>
  )
}
