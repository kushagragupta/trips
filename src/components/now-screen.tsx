'use client'
import { useState, type ReactNode } from 'react'
import { AREAS, EVENTS, META, PLACES, getEvent, getPlace } from '@/lib/data'
import { haversineKm } from '@/lib/geo'
import { SLOT_LABEL, WHERE_LABEL } from '@/lib/labels'
import { bookAhead, rankNow, slotTime, type Mode } from '@/lib/now'
import { addDays, dayRange, fmtDay, fmtDur, fmtTime, goaClock, goaInstant, phase, slotAt, sunFor, tripDay } from '@/lib/time'
import { useClock, useLocationBlocked, useWhere } from '@/lib/use-now'
import { useStore } from '@/lib/use-store'
import { PILL } from './action-bar'
import { Empty } from './browse-parts'
import { ItemRow, type Row } from './item-row'
import { ModeSwitch } from './mode-switch'
import { Notices } from './notices'
import { BookedPrompt } from './status-controls'
import { SunArc, type ArcPin } from './sun-arc'

const DISPLAY = 'font-display text-[1.875rem] leading-none font-extrabold'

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

function Rows({ rows, now, lead, label }: { rows: Row[]; now: Date; lead?: boolean; label?: string }) {
  return (
    <section aria-label={label} className="mx-5 divide-y-[1.5px] divide-line">
      {rows.map((row, i) => (
        <ItemRow key={row.id} row={row} now={now} lead={lead && i === 0} />
      ))}
    </section>
  )
}

const ListLabel = ({ children }: { children: ReactNode }) => (
  <p className="mx-5 mt-6 border-b-[1.5px] border-ink pb-2 text-sm font-bold">{children}</p>
)

/** The screen, with the one "Mark as booked?" question it asks for whichever item it was raised for. */
export function NowScreen() {
  return (
    <>
      <Now />
      <BookedPrompt />
    </>
  )
}

function Now() {
  const state = useStore()
  const now = useClock()
  const [mode, setMode] = useState<Mode>('now')
  const [asked, setAsked] = useState(false)
  const [more, setMore] = useState(false)
  const asking = mode === 'near' || asked
  const where = useWhere(state, now, asking)
  const blocked = useLocationBlocked(asking)

  const notices = <Notices />

  if (!now) {
    return (
      <>
        {notices}
        <Header />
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

  const clock = goaClock(now)
  const stage = phase(now, META)

  if (stage === 'before') {
    const days = Math.round((Date.parse(META.window.start) - Date.parse(clock.date)) / 86_400_000)
    const ahead = bookAhead(PLACES, EVENTS, state)
    return (
      <>
        {notices}
        <Header line={fmtDay(clock.date)} />
        <p className={`${DISPLAY} px-5 pt-5`}>
          Trip starts in <span className="text-go">{days === 1 ? '1 day' : `${days} days`}</span>
        </p>
        <ListLabel>Book ahead</ListLabel>
        {ahead.length ? <Rows rows={ahead} now={now} lead label="Book ahead" /> : <Empty>Nothing left to book ahead.</Empty>}
      </>
    )
  }

  if (stage === 'after') {
    const done = Object.entries(state.items)
      .filter(([id, mine]) => mine.done && (getPlace(id) || getEvent(id)))
      .sort(([a, x], [b, y]) => y.done!.localeCompare(x.done!) || a.localeCompare(b))
      .map(([id]): Row => ({ id, kind: getPlace(id) ? 'place' : 'event' }))
    return (
      <>
        {notices}
        <Header line={fmtDay(clock.date)} />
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
  const rest = Math.min(3, ranked.length - 3)
  // A row describes the moment its mode is about: tomorrow's rows are read at the start of tomorrow, so "opens" and "Closed" are tomorrow's.
  const rowNow = mode === 'tomorrow' ? new Date(dayRange(addDays(day, 1), META).from) : now
  // Each ride says where it is measured from, unless that is where the visitor stands. A place whose slot is coming round leads with its time.
  const rideFrom = where.source === 'gps' ? undefined : WHERE_LABEL[where.source]
  const shown = ranked.slice(0, more ? 6 : 3).map((r): Row => {
    const place = r.kind === 'place' && !r.pinned ? getPlace(r.id) : undefined
    return { ...r, from: rideFrom, ...(place && slotTime(place, rowNow, META)) }
  })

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
    if (label && !row.pinned && !state.items[row.id]?.booking) pin(row.at, label, 'next')
  }

  return (
    <>
      {notices}
      <Header
        line={
          <>
            {[fmtDay(day), area?.name].filter(Boolean).join(', ')}
            {where.source === 'gps' ? null : asking ? (
              <span className="block">{blocked ? 'Location is blocked for this site.' : 'Waiting for a location in Goa.'}</span>
            ) : (
              <button
                type="button"
                className="relative block font-bold underline underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-[0.8125rem]"
                onClick={() => setAsked(true)}
              >
                Use my location
              </button>
            )}
          </>
        }
      >
        <p className={`${DISPLAY} text-right`}>
          {fmtTime(now)}
          <span className="mt-1 block font-sans text-[0.8125rem] leading-[1.3] font-bold text-go">
            {nowMin >= sun.sunrise && nowMin < sun.sunset ? `Sunset in ${fmtDur(sun.sunset - nowMin)}` : `${SLOT_LABEL[slot.next]} in ${fmtDur(slot.nextInMin)}`}
          </span>
        </p>
      </Header>
      <SunArc sunrise={sun.sunrise} sunset={sun.sunset} nowMin={nowMin} pins={pins} />
      <div className="mx-5 mb-1">
        <ModeSwitch
          value={mode}
          onChange={m => {
            setMode(m)
            setMore(false)
          }}
        />
      </div>
      {shown.length ? (
        <Rows rows={shown} now={rowNow} lead />
      ) : (
        <Empty>Nothing fits right now.</Empty>
      )}
      {!more && rest > 0 ? (
        <div className="mx-5 border-t-[1.5px] border-line pt-3.5">
          <button type="button" className={`${PILL.lg} ${PILL.line} w-full`} onClick={() => setMore(true)}>
            Show {rest} more
          </button>
        </div>
      ) : null}
    </>
  )
}
