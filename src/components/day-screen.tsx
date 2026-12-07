'use client'
import { useSearchParams } from 'next/navigation'
import { Suspense, use, useId, useRef, useState, useSyncExternalStore, type ReactNode, type Ref } from 'react'
import { EVENTS, META, PLACES, eventsOn, getArea, getEvent, getPlace, venueArea } from '@/lib/data'
import { PANJIM, haversineKm, rideMinutes, type LatLng } from '@/lib/geo'
import { CATEGORY_LABEL, SLOT_LABEL, TIER_LABEL } from '@/lib/labels'
import { setPending } from '@/lib/pending'
import { dayCounts, dayPlan, goodOn, plannedDay, slotOn, slotState, type Good, type Planned } from '@/lib/plan'
import type { GoaEvent, Meta, Place } from '@/lib/schema'
import { currentStay, setDay, setDone, type ItemState } from '@/lib/store'
import { fmtDay, fmtDur, fmtMin, fmtTime, goaClock, isHoliday, sunFor, tripDay, tripDays } from '@/lib/time'
import { useClock } from '@/lib/use-now'
import { update, useStore } from '@/lib/use-store'
import { CATEGORIES, SLOTS } from '@/lib/vocab'
import { actionsFor } from './action-bar'
import { RowSkeletons, setQuery } from './browse-parts'
import { Select } from './category-screen'
import { DayStrip } from './date-strip'
import { DayButton, planLine } from './day-sheet'
import { BookingSheet } from './booking-sheet'
import { BackButton, Section } from './detail-parts'
import { EVENT_STATUS, MEDIUM } from './item-row'
import { Notices } from './notices'
import { PILL } from './pill'
import { EventRow, Line, Tick } from './place-row'
import { RowTitle } from './row-title'
import { BookedPrompt, refocus } from './status-controls'

const DAYS = tripDays(META)
const SHOWN = 3 // places under each slot until Show more is tapped
const MORE = 10 // and after it
const ON = 6 // events listed until Show more is tapped: New Year's Eve has thirty, and what is good that day comes after them
const SMALL = 'text-[0.78125rem] leading-[1.3] font-bold'
const NOTE = 'text-[0.8125rem] leading-[1.3] font-bold'
const ROWS = 'divide-y-[1.5px] divide-line'
const SAYS = 'py-3.5 text-base font-semibold'

type Item = Place | GoaEvent
type When = { big?: string; word?: string; lines: string[] }

/** Whether a place cannot be visited on a day at all: it does not operate then, or is shut through every one of its slots. */
const shut = (item: Item, day: string, meta: Meta) => 'name' in item && item.slots.every(slot => slotState(item, slot, day, meta) === 'closed')

/**
 * The left column of a plan row. A booking or an event leads with its clock time. A place has no time of its own: it
 * leads with the name of its slot, never the slot's clock time, and "Not booked" when it must be booked; or it says it
 * is closed when it does not operate that day or is shut through every one of its slots. An event with no time to give for the day says why.
 */
export function planWhen(row: Planned, item: Item, day: string, meta: Meta): When {
  const status = 'name' in item ? undefined : EVENT_STATUS[item.status]
  if (row.timed) {
    const [time, half] = fmtTime(new Date(row.at)).split(' ')
    const tag = row.mine.booking ? 'booked' : status
    return { big: time, lines: [tag ? `${half}, ${tag}` : half] }
  }
  if ('name' in item) {
    if (shut(item, day, meta)) return { word: 'Closed', lines: ['that day'] }
    // Every place that must be booked and is not says so, in ink: the red marks only the first of them.
    return { word: SLOT_LABEL[slotOn(item, day, meta).slot], lines: item.bookAhead && !row.mine.done ? ['Not booked'] : [] }
  }
  const tags = status ? [status] : []
  if (item.timeTba) return { lines: ['Time not announced', ...tags] }
  // The weekday and the date, without the month: the trip is fifteen days, and the line fits the column.
  return { word: 'On', lines: [`since ${fmtDay(goaClock(new Date(item.start)).date).split(' ', 2).join(' ')}`, ...tags] }
}

const itemOf = (row: Planned): Item | undefined => (row.kind === 'place' ? getPlace(row.id) : getEvent(row.id))

/**
 * The one action a plan row carries: the way there once it is booked, else tickets or a booking page where the item
 * has one (WhatsApp or a call where a place that must be booked has no page), else the way there.
 */
const firstAct = (item: Item, mine: ItemState) =>
  actionsFor(item, { primary: mine.booking ? 'directions' : !('name' in item) ? 'tickets' : item.bookAhead ? 'book' : 'directions' }).lead

/**
 * The row that leads a day and carries its red. Today it is the next thing still to start. On a day to come it is
 * the first thing that still wants booking, as that is all there is to do about the day yet. Never a row that is
 * done, a cancelled event or a place closed that day, and a day gone by has none. `find` is the content's own lookup,
 * given only by a test.
 */
export function nextUp(rows: Planned[], day: string, now: Date, find = itemOf): string | undefined {
  const today = tripDay(now)
  if (day < today) return undefined
  return rows.find(row => {
    const item = find(row)
    // A booking outranks the hours on record: the venue took it.
    if (!item || row.mine.done || ('status' in item && item.status === 'cancelled') || (!row.mine.booking && shut(item, day, META))) return false
    const act = firstAct(item, row.mine)
    return day === today ? row.at > now.getTime() : !row.mine.booking && !!(act?.books || act?.sheet) // a WhatsApp sheet books too
  })?.id
}

/**
 * One planned thing as a line of its day: when, its name and where, its first action, the day control, and a box to
 * tick once it is done. A booked row has no day control: its booking decides the day. Only the row that `lead`s
 * carries red, on its clock time and its action: one row of a screen, on a day's page and on Saved's By day alike.
 */
export function PlanRow({ row, day, lead }: { row: Planned; day: string; lead?: boolean }) {
  const [sheet, setSheet] = useState(false)
  const item = itemOf(row)
  if (!item) return null
  const { mine } = row
  const title = 'name' in item ? item.name : item.title
  const act = firstAct(item, mine)
  const w = planWhen(row, item, day, META)
  const pill = lead ? `${PILL.lg} ${PILL.go}` : `${PILL.sm} ${PILL.line}`
  const mark = lead ? { 'data-primary-action': '' } : null
  return (
    <li data-testid="plan-row">
      <Line
        id={item.id}
        href={`/goa/${row.kind}/${item.id}/`}
        title={title}
        where={('name' in item ? [item.locality ?? getArea(item.area)?.name, CATEGORY_LABEL[item.category]] : [item.venueName, venueArea(item)]).filter(Boolean).join(', ')}
        left={
          <div className={lead && w.big ? 'text-go' : undefined}>
            {w.big ? <p className="mb-1 font-display text-[2.5rem] leading-[0.95] font-extrabold">{w.big}</p> : w.word ? <p className={`mb-1 ${MEDIUM}`}>{w.word}</p> : null}
            {w.lines.map(line => (
              <p key={line} className={SMALL}>
                {line}
              </p>
            ))}
          </div>
        }
        aside={<Tick title={title} done={!!mine.done} onChange={done => update(s => setDone(s, item.id, done ? tripDay(new Date()) : null))} />}
        action={
          <>
            {act?.href ? (
              <a
                href={act.href}
                {...(act.out ? { target: '_blank', rel: 'noopener noreferrer' } : null)}
                className={pill}
                {...mark}
                // A booking or ticket page: "Mark as booked?" is asked on the way back, unless it is booked already.
                onClick={act.books && !mine.booking ? () => setPending({ id: item.id }) : undefined}
              >
                {act.label}
              </a>
            ) : act?.sheet ? (
              <button type="button" className={pill} {...mark} onClick={() => setSheet(true)}>
                {act.label}
              </button>
            ) : null}
            <DayButton item={item} />
            <BookingSheet item={item} open={sheet} via="whatsapp" onClose={() => setSheet(false)} />
          </>
        }
      />
    </li>
  )
}

const never = () => () => {}
/** False while the exported page is coming to life, true on every render after: only then has this device's state been read. */
const useHydrated = () => useSyncExternalStore(never, () => true, () => false)

/** What every state of the screen shares: the way back, the strip of days, and the day's title with its sunset. */
function Frame({ day, counts, today, query, bar, children }: { day: string; counts: Record<string, number>; today?: string; query?: string; bar?: Ref<HTMLDivElement>; children: ReactNode }) {
  return (
    <>
      <Notices />
      <div className="px-5 pt-2.5">
        <BackButton />
      </div>
      {/* Held at the top while the day scrolls by, as Explore holds its strip, so another day is one tap away. */}
      <div ref={bar} className="sticky top-[env(safe-area-inset-top)] z-5 mt-1 border-b-[1.5px] border-line bg-ground px-5">
        <DayStrip days={DAYS} counts={counts} value={day} today={today} query={query} />
      </div>
      <header className="flex items-end justify-between gap-3 px-5 pt-4">
        <div>
          <h1 className="font-display text-[2.625rem] leading-none font-extrabold">{fmtDay(day)}</h1>
          <p className="mt-1 text-sm leading-[1.3] font-semibold">
            {day === today ? 'Today, day' : 'Day'} {DAYS.indexOf(day) + 1} of {DAYS.length}
          </p>
        </div>
        <p className="text-right font-display text-[1.875rem] leading-none font-extrabold">
          {fmtMin(sunFor(day, META).sunset)}
          <span className="mt-1 block font-sans text-[0.8125rem] leading-[1.3] font-bold">Sunset</span>
        </p>
      </header>
      {children}
    </>
  )
}

/** The strip and the title, which need nothing from this device, over the shape of a plan still being read. */
function DayLoading({ day, query }: { day: string; query?: string }) {
  return (
    <Frame day={day} counts={{}} query={query}>
      <div aria-busy="true" className="mx-5 mt-7">
        <p role="status" className="sr-only">
          Loading
        </p>
        <div aria-hidden className="border-b-[1.5px] border-line pb-2">
          <div className="h-5 w-24 rounded-full bg-ink/10" />
        </div>
        <RowSkeletons count={3} />
      </div>
    </Frame>
  )
}

/** One place that is good that day: how much it matters and the ride to it on the left, then why, and the one tap that plans it. */
function GoodRow({ good: { place, open }, km, onAdd, brief }: { good: Good; km: number; onAdd(button: HTMLButtonElement): void; brief?: boolean }) {
  return (
    <Line
      // On the day's page it sits under its slot's heading; on Now the list has only the day's.
      as={brief ? 'h3' : 'h4'}
      brief={brief}
      id={place.id}
      href={`/goa/place/${place.id}/`}
      title={place.name}
      // Hours nobody confirmed are said, as everywhere: the place is listed, not promised open.
      where={[place.locality ?? getArea(place.area)?.name, CATEGORY_LABEL[place.category], open === 'unknown' ? 'hours not confirmed' : null].filter(Boolean).join(', ')}
      why={place.why}
      mentions={place.signal.mentions}
      left={
        <>
          <p className={MEDIUM}>{TIER_LABEL[place.tier]}</p>
          <p className={`mt-1 ${SMALL}`}>about {fmtDur(rideMinutes(km))}</p>
        </>
      }
      action={<AddButton onClick={e => onAdd(e.currentTarget)} />}
    />
  )
}

/** The one tap that plans a row for the day in view. It reads the same on every row, so it is described by its row's name. */
function AddButton({ onClick }: { onClick(e: React.MouseEvent<HTMLButtonElement>): void }) {
  return (
    <button type="button" aria-describedby={use(RowTitle)} className={`${PILL.sm} ${PILL.line}`} onClick={onClick}>
      Add to this day
    </button>
  )
}

/** What an event's row offers on a day's list: the tap that plans it for that day, or where it already stands. A cancelled event is not planned. */
function EventPlan({ event, mine = {}, day, add }: { event: GoaEvent; mine?: ItemState; day: string; add(id: string): void }) {
  const on = plannedDay(mine)
  const says = on === day ? 'On your plan' : planLine(mine)
  const offer = on !== day && !mine.booking && event.status !== 'cancelled'
  return (
    <>
      {offer ? (
        <AddButton
          onClick={e => {
            // The button gives way to "On your plan": focus stays on the row, at its name.
            const name = e.currentTarget.closest('article')?.querySelector('a')
            add(event.id)
            refocus(() => name)
          }}
        />
      ) : null}
      {says ? <p className={NOTE}>{says}</p> : null}
    </>
  )
}

/**
 * Rows of one day in an order given from outside, as Now's Tomorrow gives them, each drawn as the day's own page draws
 * it: a planned thing as a plan row, an event with the tap that plans it, a place as one that is good that day.
 * `from` is where rides are measured from.
 */
export function DayRows({ rows, day, from, now }: { rows: { id: string; kind: 'place' | 'event' }[]; day: string; from: LatLng; now: Date }) {
  const { items } = useStore()
  const list = useRef<HTMLUListElement>(null)
  const plan = dayPlan(day, { places: PLACES, events: EVENTS, items, meta: META })
  const lead = nextUp(plan, day, now)
  const add = (id: string) => update(s => setDay(s, id, day))
  return (
    <ul ref={list} role="list" className={ROWS}>
      {rows.map(row => {
        const planned = plan.find(p => p.id === row.id)
        if (planned) return <PlanRow key={row.id} row={planned} day={day} lead={row.id === lead} />
        const event = row.kind === 'event' ? getEvent(row.id) : undefined
        const place = row.kind === 'place' ? getPlace(row.id) : undefined
        return (
          <li key={row.id}>
            {event ? (
              <EventRow brief ofDay={day} event={event} now={now} action={<EventPlan event={event} mine={items[event.id]} day={day} add={add} />} />
            ) : place ? (
              <GoodRow
                brief
                good={{ place, open: place.hours ? 'open' : 'unknown' }}
                km={haversineKm(from, place)}
                onAdd={() => {
                  // The row is drawn again as a plan row, perhaps higher up: focus follows its name.
                  add(place.id)
                  refocus(() => list.current?.querySelector(`a[href$="/place/${place.id}/"]`))
                }}
              />
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}

/** The pill under a shortened list. It goes once it is used, so focus moves to the first row it revealed. */
function ShowMore({ n, onClick }: { n: number; onClick(): void }) {
  return (
    <div className="border-t-[1.5px] border-line pt-3.5">
      <button
        type="button"
        className={`${PILL.lg} ${PILL.line} w-full`}
        onClick={e => {
          const rows = e.currentTarget.parentElement?.previousElementSibling
          const shown = rows?.children.length ?? 0
          onClick()
          refocus(() => rows?.children[shown]?.querySelector('a'))
        }}
      >
        Show {n} more
      </button>
    </div>
  )
}

function Day({ day }: { day: string }) {
  const params = useSearchParams()
  const state = useStore()
  const hydrated = useHydrated()
  const clock = useClock()
  // Opened from inside the app there is nothing to wait for, so the day knows the time on its first frame.
  const [opened] = useState(() => (hydrated ? new Date() : null))
  const bar = useRef<HTMLDivElement>(null)
  const planned = useRef<HTMLDivElement>(null)
  const id = useId()

  // The filter lives in the address, so Back from a place returns to it, and the strip carries it to the next day.
  const cat = CATEGORIES.find(c => c === params.get('cat'))
  const query = cat ? `?cat=${cat}` : ''
  // Which lists Show more has opened is kept there too, as Now keeps it: a tap shows at once and the address follows,
  // and the address leads when something else changes it, which is Back.
  const inAddress = params.get('more') ?? ''
  const [more, setMore] = useState(inAddress)
  const [seen, setSeen] = useState(inAddress)
  if (inAddress !== seen) {
    setSeen(inAddress)
    setMore(inAddress)
  }
  if (!hydrated) return <DayLoading day={day} query={query} />

  const now = clock ?? opened
  const lists = more.split(',')
  const open = (list: string) => {
    const next = [...lists.filter(Boolean), list].join(',')
    setMore(next)
    setQuery({ more: next })
  }
  const plan = dayPlan(day, { places: PLACES, events: EVENTS, items: state.items, meta: META })
  const lead = now ? nextUp(plan, day, now) : undefined
  const events = eventsOn(day)
  const on = lists.includes('events') ? events : events.slice(0, ON)
  // Rides are from where the visitor sleeps that night, when the stay has been placed on the map.
  const stay = currentStay(state, day)
  const from = stay?.lat !== undefined && stay.lng !== undefined ? { lat: stay.lat, lng: stay.lng } : PANJIM
  const good = goodOn(day, { places: PLACES, items: state.items, meta: META, from, category: cat })

  /**
   * Plans an item for this day from a list below the plan. The plan gains a row above; when it is out of sight the
   * page moves by as much, so the list stays where the thumb is.
   */
  const add = (itemId: string) => {
    const el = planned.current
    const before = el?.getBoundingClientRect().bottom ?? 0
    const unseen = before <= (bar.current?.getBoundingClientRect().bottom ?? 0)
    update(s => setDay(s, itemId, day))
    if (el && unseen) requestAnimationFrame(() => window.scrollBy(0, el.getBoundingClientRect().bottom - before))
  }

  return (
    <Frame day={day} counts={dayCounts(state.items)} today={now ? tripDay(now) : undefined} query={query} bar={bar}>
      {/* The page is moved by `add` when the plan grows, so the browser is not to move it as well. */}
      <div className="[overflow-anchor:none]">
        <div ref={planned}>
          <Section title="Your plan">
            {plan.length ? (
              <ul role="list" className={ROWS}>
                {plan.map(row => (
                  <PlanRow key={row.id} row={row} day={day} lead={row.id === lead} />
                ))}
              </ul>
            ) : (
              <p className={SAYS}>Nothing is planned for this day yet: tap Add to this day on an event or a place below.</p>
            )}
          </Section>
        </div>

        <Section title="Events">
          {events.length ? (
            <>
              <ul role="list" className={ROWS}>
                {on.map(event => (
                  <li key={event.id}>
                    {/* Read against this day, so a row gives its start, or since when it has been on; only "ended" is the clock's. */}
                    <EventRow ofDay={day} event={event} now={now} action={<EventPlan event={event} mine={state.items[event.id]} day={day} add={add} />} />
                  </li>
                ))}
              </ul>
              {on.length < events.length ? <ShowMore n={events.length - on.length} onClick={() => open('events')} /> : null}
            </>
          ) : (
            <p className={SAYS}>No events are listed for this day.</p>
          )}
        </Section>

        <Section title="Good that day">
          <div className="pt-3">
            <Select label="Category" value={cat ?? ''} onChange={c => setQuery({ cat: c })}>
              <option value="">All categories</option>
              {CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {CATEGORY_LABEL[c]}
                </option>
              ))}
            </Select>
            {/* Said once, for every ride below. */}
            <p className="mt-2 text-sm leading-[1.3] font-semibold">Distances from {from === PANJIM ? 'Panjim' : stay?.name || 'your stay'}</p>
            {/* Said once for the day: the weekly hours the lists below are read from are not a holiday's. */}
            {isHoliday(day, 20 * 60) ? <p className="mt-1 text-sm leading-[1.3] font-bold">Holiday: hours may differ</p> : null}
          </div>
          {SLOTS.map(slot => {
            const all = good[slot]
            const shown = all.slice(0, lists.includes(slot) ? MORE : SHOWN)
            const hidden = Math.min(all.length, MORE) - shown.length
            return shown.length ? (
              <section key={slot} aria-labelledby={`${id}${slot}`}>
                <h3 id={`${id}${slot}`} className="border-b-[1.5px] border-line pt-5 pb-2 text-sm font-bold">
                  {SLOT_LABEL[slot]}
                </h3>
                <ul role="list" className={ROWS}>
                  {shown.map(g => (
                    <li key={g.place.id}>
                      <GoodRow
                        good={g}
                        km={haversineKm(from, g.place)}
                        onAdd={button => {
                          // The row leaves for the plan, and its button with it: focus goes to the row that takes its place.
                          const row = button.closest('li')
                          const [next, before] = [row?.nextElementSibling, row?.previousElementSibling].map(el => el?.querySelector('button'))
                          add(g.place.id)
                          refocus(() => next, () => before, () => document.querySelector('main select'))
                        }}
                      />
                    </li>
                  ))}
                </ul>
                {hidden > 0 ? <ShowMore n={hidden} onClick={() => open(slot)} /> : null}
              </section>
            ) : null
          })}
          {SLOTS.some(slot => good[slot].length) ? null : (
            <p className={SAYS}>{cat ? `Nothing under ${CATEGORY_LABEL[cat]} is good for this day.` : 'Nothing is left to suggest for this day.'}</p>
          )}
        </Section>
      </div>
      <BookedPrompt />
    </Frame>
  )
}

/** One trip day: what is planned for it, what is on, and what is good to do, with every other day one tap away. */
export function DayScreen({ day }: { day: string }) {
  return (
    // The screen reads the address, so the exported page holds the fallback until the browser takes over.
    <Suspense fallback={<DayLoading day={day} />}>
      <Day day={day} />
    </Suspense>
  )
}
