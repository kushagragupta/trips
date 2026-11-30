'use client'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState, type ReactNode } from 'react'
import { CheckIcon } from '@phosphor-icons/react'
import { AREAS, LISTS, getArea, getEvent, getPlace, listProgress, venueArea } from '@/lib/data'
import { CATEGORY_LABEL } from '@/lib/labels'
import { savedViews, type Kept } from '@/lib/saved'
import type { GoaEvent, Place } from '@/lib/schema'
import { setDone, type ItemState } from '@/lib/store'
import { tripDay } from '@/lib/time'
import { useClock } from '@/lib/use-now'
import { update, useStore } from '@/lib/use-store'
import { BrowseHeader, BrowseLoading, Empty, FigureLine, count, setQuery } from './browse-parts'
import { Section } from './detail-parts'
import { MEDIUM, WhenColumn } from './item-row'
import { Segmented } from './mode-switch'
import { Line } from './place-row'

const VIEWS = ['shortlist', 'booked', 'done'] as const
type Entry = { item: Place | GoaEvent; mine: ItemState }

const titleOf = (item: Place | GoaEvent) => ('name' in item ? item.name : item.title)

/** A view's count: the figure to the eye, "3 items" to a screen reader. */
const tally = (n: number) => (
  <>
    {n}
    <span className="sr-only">{n === 1 ? ' item' : ' items'}</span>
  </>
)

/** One saved, booked or done item as a compact line. `tick` adds the checkbox that marks it done. */
function Row({ entry: { item, mine }, left, grouped, tick }: { entry: Entry; left: ReactNode; grouped?: boolean; tick?(done: boolean): void }) {
  const place = 'name' in item
  // Under an area's heading the area is not said again.
  const area = grouped ? undefined : getArea(item.area)?.name
  return (
    <Line
      id={item.id}
      href={`/goa/${place ? 'place' : 'event'}/${item.id}/`}
      title={titleOf(item)}
      left={left}
      where={(place ? [area, CATEGORY_LABEL[item.category]] : [item.venueName, grouped ? undefined : venueArea(item)]).filter(Boolean).join(', ')}
      aside={
        tick ? (
          // Drawn from the tokens: the browser's own box is grey on grey in the dark theme. The label is its 44 pixel target,
          // pulled out so the box sits on the title's first line and ends where the hairline does.
          <label className="-mt-[0.6875rem] -mr-[0.6875rem] -mb-2 grid size-11 cursor-pointer place-items-center">
            <input
              type="checkbox"
              aria-label={`Done: ${titleOf(item)}`}
              className="peer col-start-1 row-start-1 size-[1.375rem] cursor-pointer appearance-none border-[1.5px] border-ink bg-raised checked:bg-ink"
              checked={!!mine.done}
              onChange={e => tick(e.target.checked)}
            />
            <CheckIcon aria-hidden size={15} weight="bold" className="pointer-events-none col-start-1 row-start-1 text-ground opacity-0 peer-checked:opacity-100" />
          </label>
        ) : null
      }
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
          options={[['shortlist', 'Shortlist', tally(shortlist.length)], ['booked', 'Booked', tally(booked.length)], ['done', 'Done', tally(done.length)]]}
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
                    <Row
                      entry={e}
                      grouped
                      tick={tick(e.item.id)}
                      // A booking or an event has a time to show. A place without one says whether it needs booking.
                      left={e.mine.booking || !('name' in e.item) ? when(e, { booking: e.mine.booking }) : <p className={MEDIUM}>{e.item.bookAhead ? 'Not booked' : 'Walk in'}</p>}
                    />
                  </li>
                ))}
              </Rows>
            </Section>
          ))
        ) : (
          <Empty>Nothing on your shortlist yet. Tap Save on any place or event and it is kept here.</Empty>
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

/** The visitor's own lists: what is shortlisted, by area north to south; what is booked, soonest first; what is done, newest first. */
export function SavedScreen() {
  return (
    // The screen reads the address, so the exported page holds the fallback until the browser takes over.
    <Suspense fallback={<BrowseLoading title="Saved" />}>
      <Saved />
    </Suspense>
  )
}
