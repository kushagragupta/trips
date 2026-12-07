'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState, type ReactNode } from 'react'
import { AREAS, EVENTS, LISTS, META, PLACES, getArea, getEvent, getPlace, listProgress, venueArea } from '@/lib/data'
import { CATEGORY_LABEL, TIER_LABEL } from '@/lib/labels'
import { planDays, plannedDay } from '@/lib/plan'
import { savedViews, type Kept } from '@/lib/saved'
import type { GoaEvent, Place } from '@/lib/schema'
import { setDone, type ItemState } from '@/lib/store'
import { fmtDay, tripDay } from '@/lib/time'
import { useClock } from '@/lib/use-now'
import { update, useStore } from '@/lib/use-store'
import { BrowseHeader, BrowseLoading, Empty, FigureLine, count, setQuery } from './browse-parts'
import { PlanRow, nextUp } from './day-screen'
import { DayButton, planLine } from './day-sheet'
import { Section } from './detail-parts'
import { MEDIUM, WhenColumn } from './item-row'
import { Segmented } from './mode-switch'
import { PILL } from './pill'
import { Line, Tick } from './place-row'
import { BookedPrompt } from './status-controls'

const VIEWS = ['shortlist', 'day', 'booked', 'done'] as const
type Entry = { item: Place | GoaEvent; mine: ItemState }

const titleOf = (item: Place | GoaEvent) => ('name' in item ? item.name : item.title)

/** A view's count: the figure to the eye, "3 items" to a screen reader. */
const tally = (n: number) => (
  <>
    {n}
    <span className="sr-only">{n === 1 ? ' item' : ' items'}</span>
  </>
)

/**
 * One saved, booked or done item as a compact line. `tick` adds the checkbox that marks it done. `plan` adds its day
 * control, and says which day it is on where no heading above does.
 */
function Row({ entry: { item, mine }, left, grouped, tick, plan }: { entry: Entry; left: ReactNode; grouped?: boolean; tick?(done: boolean): void; plan?: boolean }) {
  const place = 'name' in item
  // Under an area's heading the area is not said again.
  const area = grouped ? undefined : ('locality' in item && item.locality) || getArea(item.area)?.name
  const on = plan ? planLine(mine) : null
  return (
    <Line
      id={item.id}
      href={`/goa/${place ? 'place' : 'event'}/${item.id}/`}
      title={titleOf(item)}
      left={left}
      where={[...(place ? [area, CATEGORY_LABEL[item.category]] : [item.venueName, grouped ? undefined : venueArea(item)]), on && on[0].toLowerCase() + on.slice(1)]
        .filter(Boolean)
        .join(', ')}
      aside={tick ? <Tick title={titleOf(item)} done={!!mine.done} onChange={tick} /> : null}
      action={plan ? <DayButton item={item} /> : undefined}
    />
  )
}

function Rows({ children }: { children: ReactNode }) {
  return (
    <ul role="list" className="divide-y-[1.5px] divide-line">
      {children}
    </ul>
  )
}

function Saved() {
  const params = useSearchParams()
  const state = useStore()
  const now = useClock()
  // The view is kept in the address, so Back from a place returns to it. A tap shows at once and the address follows;
  // the address leads when something else changes it: Back, or a tap on the Saved tab.
  const inAddress = VIEWS.find(v => v === params.get('view')) ?? 'shortlist'
  const [view, setView] = useState(inAddress)
  const [seen, setSeen] = useState(inAddress)
  // Ticked in this view. They stay where they are until the view is left, so a slip of the thumb can be undone on the spot.
  const [ticked, setTicked] = useState<string[]>([])
  const show = (v: (typeof VIEWS)[number]) => {
    setView(v)
    setTicked([])
  }
  if (inAddress !== seen) {
    setSeen(inAddress)
    show(inAddress)
  }

  // What is saved is read from this device, so nothing is claimed before it has been read.
  if (!now) return <BrowseLoading title="Saved" />

  // An id the content no longer holds is left out.
  const known = (rows: Kept[]): Entry[] =>
    rows.flatMap(({ id, mine }) => {
      const item = getPlace(id) ?? getEvent(id)
      return item ? [{ item, mine }] : []
    })
  const views = savedViews(state.items)
  const [shortlist, booked, done] = [known(views.shortlist), known(views.booked), known(views.done)]

  const listed = known(savedViews(state.items, ticked).shortlist).sort((a, b) => titleOf(a.item).localeCompare(titleOf(b.item)))
  const groups = AREAS.map(area => ({ area, rows: listed.filter(e => e.item.area === area.id) })).filter(g => g.rows.length)
  // Red is the next time: the first booking still ahead.
  const next = booked.find(e => !e.mine.done && Date.parse(e.mine.booking!.at) > now.getTime())
  const lists = LISTS.filter(list => list.items.some(id => state.items[id]?.saved || state.items[id]?.done))
  // By day: every day that has a plan, then what is kept with no day.
  const days = planDays({ places: PLACES, events: EVENTS, items: state.items, meta: META })
  const loose = listed.filter(e => !plannedDay(e.mine))
  const today = tripDay(now)
  // The one red of this view, by the rule of a day's own page: the row that leads the first day that has one.
  const lead = days.map(({ day, rows }) => nextUp(rows, day, now)).find(Boolean)
  // A booking or an event has a time to show. A place without one says it still needs booking, or else how much it
  // matters, as a browsing row does: that no source said to book is not a promise that it takes walk-ins.
  const kept = (e: Entry) =>
    e.mine.booking || !('name' in e.item) ? when(e, { booking: e.mine.booking }) : <p className={MEDIUM}>{e.item.bookAhead ? 'Not booked' : TIER_LABEL[e.item.tier]}</p>

  const when = (e: Entry, mine: ItemState, lead?: boolean) => (
    <WhenColumn row={{ id: e.item.id, kind: 'name' in e.item ? 'place' : 'event' }} item={e.item} mine={mine} now={now} lead={lead} />
  )
  const tick = (id: string) => (isDone: boolean) => {
    if (isDone) setTicked(ids => [...ids, id])
    update(s => setDone(s, id, isDone ? tripDay(new Date()) : null))
  }

  return (
    <>
      <BrowseHeader title="Saved" line="Kept on this device" />
      <div className="mx-5 mt-4">
        <Segmented
          label="View"
          name="view"
          options={[['shortlist', 'Shortlist', tally(shortlist.length)], ['day', 'By day'], ['booked', 'Booked', tally(booked.length)], ['done', 'Done', tally(done.length)]]}
          value={view}
          onChange={v => {
            show(v)
            setQuery({ view: v === 'shortlist' ? null : v })
          }}
        />
      </div>

      {view === 'shortlist' ? (
        groups.length ? (
          groups.map(({ area, rows }) => (
            <Section key={area.id} title={area.name}>
              <Rows>
                {rows.map(e => (
                  <li key={e.item.id}>
                    <Row entry={e} grouped plan tick={tick(e.item.id)} left={kept(e)} />
                  </li>
                ))}
              </Rows>
            </Section>
          ))
        ) : (
          <Empty>Nothing on your shortlist yet. Tap Save on any place or event and it is kept here.</Empty>
        )
      ) : view === 'day' ? (
        days.length || loose.length ? (
          <>
            {days.map(({ day, rows }) => (
              <Section
                key={day}
                // The day's name leads to its page, where the day is planned.
                title={
                  <Link href={`/goa/day/${day}/`} className="relative inline-block underline underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-3">
                    {fmtDay(day)}
                  </Link>
                }
              >
                <Rows>
                  {rows.map(row => (
                    <PlanRow key={row.id} row={row} day={day} lead={row.id === lead} />
                  ))}
                </Rows>
              </Section>
            ))}
            {loose.length ? (
              <Section title="No day yet">
                <Rows>
                  {loose.map(e => (
                    <li key={e.item.id}>
                      <Row entry={e} plan tick={tick(e.item.id)} left={kept(e)} />
                    </li>
                  ))}
                </Rows>
              </Section>
            ) : null}
          </>
        ) : (
          <div className="mx-5 py-6">
            <p className="text-base font-semibold">Nothing is planned yet. Tap Plan for a day on any place or event, or open a day and add to it there.</p>
            <Link href={`/goa/day/${today >= META.window.start && today <= META.window.end ? today : META.window.start}/`} className={`${PILL.lg} ${PILL.line} mt-3`}>
              Plan by day
            </Link>
          </div>
        )
      ) : view === 'booked' ? (
        booked.length ? (
          <Section title={`${count(booked.length, 'booking')}, soonest first`}>
            <Rows>
              {booked.map(e => (
                <li key={e.item.id}>
                  <Row entry={e} left={when(e, { booking: e.mine.booking }, e === next)} />
                </li>
              ))}
            </Rows>
          </Section>
        ) : (
          <Empty>No bookings yet. Book from a place&apos;s page, or tap Mark booked there, and it shows here with its time.</Empty>
        )
      ) : done.length ? (
        <Section title={`${done.length} done, newest first`}>
          <Rows>
            {done.map(e => (
              <li key={e.item.id}>
                <Row entry={e} left={when(e, { done: e.mine.done })} />
              </li>
            ))}
          </Rows>
        </Section>
      ) : (
        <Empty>Nothing done yet. Tick a place on your shortlist, or tap Done on its page, once you have been.</Empty>
      )}

      {lists.length ? (
        <Section title="Lists">
          <Rows>
            {lists.map(list => {
              const progress = listProgress(list.id, state.items)
              return (
                <li key={list.id}>
                  <FigureLine
                    figure={progress.done}
                    unit={`of ${progress.total} done`}
                    href={`/goa/lists/${list.id}/`}
                    title={list.title}
                    line={[list.source.name, list.source.year].filter(Boolean).join(', ')}
                  />
                </li>
              )
            })}
          </Rows>
        </Section>
      ) : null}
    </>
  )
}

/** The visitor's own lists: what is shortlisted, by area north to south; what is planned, day by day; what is booked, soonest first; what is done, newest first. */
export function SavedScreen() {
  return (
    <>
      {/* The screen reads the address, so the exported page holds the fallback until the browser takes over. */}
      <Suspense fallback={<BrowseLoading title="Saved" />}>
        <Saved />
      </Suspense>
      {/* A planned row opens booking and ticket pages, so the question they leave is asked here on the way back. */}
      <BookedPrompt />
    </>
  )
}
