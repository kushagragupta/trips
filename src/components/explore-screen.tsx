'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useDeferredValue, useEffect, useRef, useState } from 'react'
import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react'
import { search } from '@/lib/browse'
import { EVENTS, LISTS, META, PLACES, eventsOn, listProgress, placesIn } from '@/lib/data'
import { CATEGORY_LABEL } from '@/lib/labels'
import { dayCounts } from '@/lib/plan'
import type { List } from '@/lib/schema'
import type { ItemState } from '@/lib/store'
import { addDays, fmtDay, goaInstant, tripDay } from '@/lib/time'
import { useClock } from '@/lib/use-now'
import { useStore } from '@/lib/use-store'
import { CATEGORIES } from '@/lib/vocab'
import { BrowseHeader, FigureLine, GuideLine, count, setQuery } from './browse-parts'
import { DateStrip } from './date-strip'
import { Section } from './detail-parts'
import { EventRow, PlaceRow } from './place-row'
import { PILL } from './pill'

const FIGURE = 'font-display text-[1.875rem] leading-none font-extrabold tabular-nums'

// The trip's days and how many events each holds. Fixed for a build, so worked out once.
const DAYS: string[] = []
for (let day = META.window.start; day <= META.window.end; day = addDays(day, 1)) DAYS.push(day)
const COUNTS = Object.fromEntries(DAYS.map(day => [day, eventsOn(day).length]))

/**
 * The search box's text, kept in the address as `q` so Back from a result, or a reload, returns to the same results.
 * The box owns the text while it is typed. The address follows once typing pauses, or at once through `flush` when
 * the visitor leaves for a result, and leads when something else changes it: Back, or a tap on the Explore tab.
 */
function useQueryText(inAddress: string): [string, (text: string) => void, () => void] {
  const [text, setText] = useState(inAddress)
  const [seen, setSeen] = useState(inAddress) // the address as last rendered
  const [wrote, setWrote] = useState(inAddress) // what this box last put there
  if (inAddress !== seen) {
    setSeen(inAddress)
    if (inAddress !== wrote) {
      setWrote(inAddress)
      setText(inAddress)
    }
  }
  useEffect(() => {
    const id = setTimeout(() => {
      setWrote(text)
      setQuery({ q: text.trim() && text })
    }, 250)
    return () => clearTimeout(id)
  }, [text])
  const flush = () => {
    setWrote(text)
    setQuery({ q: text.trim() && text })
  }
  return [text, setText, flush]
}

/** A group of search results: what it holds, then how many, said lighter so the four groups read as a set. */
function Found({ title, n }: { title: string; n: number }) {
  return (
    <>
      {title} <span className="font-semibold tabular-nums">{n}</span>
    </>
  )
}

/** A curated list as a count-led line: how far through it the visitor is, then whose list it is. */
function ListLine({ list, items }: { list: List; items: Record<string, ItemState> }) {
  const { done, total } = listProgress(list.id, items)
  return (
    <FigureLine
      figure={done}
      unit={`of ${total} done`}
      href={`/goa/lists/${list.id}/`}
      title={list.title}
      line={[list.source.name, list.source.year].filter(Boolean).join(', ')}
    />
  )
}

/** Browsing: search over everything, then the nine categories, the curated lists, and the trip's events day by day. */
export function ExploreScreen() {
  const params = useSearchParams()
  const state = useStore()
  const now = useClock()
  const [text, setText, flush] = useQueryText(params.get('q') ?? '')
  // The box takes each letter at once; the results follow when the phone has a moment, as one letter can match most of 550 items.
  const query = useDeferredValue(text.trim())
  const held = useRef<HTMLDivElement>(null)

  const today = now ? tripDay(now) : undefined
  // The day in the address, else today during the trip, else the first day. Without either, no day is chosen until the clock arrives.
  const day = DAYS.find(d => d === params.get('day')) ?? (today ? (DAYS.find(d => d === today) ?? DAYS[0]) : undefined)

  const found = search(query)
  const nothing = !found.places.length && !found.events.length && !found.lists.length && !found.guides.length
  const onDay = day ? eventsOn(day) : []
  const planned = Object.values(dayCounts(state.items)).reduce((sum, n) => sum + n, 0)

  return (
    <>
      <BrowseHeader title="Explore" line={`${count(PLACES.length, 'place')}, ${count(EVENTS.length, 'event')}`} />

      <form
        role="search"
        className="relative mx-5 mt-4"
        onSubmit={e => {
          e.preventDefault()
          e.currentTarget.querySelector('input')?.blur() // puts the keyboard away so the results can be seen
        }}
      >
        <label htmlFor="explore-search" className="sr-only">
          Search places, events, areas
        </label>
        <MagnifyingGlassIcon aria-hidden size={18} weight="bold" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2" />
        <input
          id="explore-search"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          placeholder="Search places, events, areas"
          value={text}
          onChange={e => setText(e.target.value)}
          className="block h-11 w-full appearance-none rounded-full border-[1.5px] border-ink bg-raised pr-11 pl-11 text-base font-semibold placeholder:text-ink-2 [&::-webkit-search-cancel-button]:appearance-none"
        />
        {text ? (
          <button
            type="button"
            aria-label="Clear search"
            className="absolute top-0 right-0 grid size-11 place-items-center rounded-full hover:bg-ink/5 active:bg-ink/10"
            onClick={() => setText('')}
          >
            <XIcon aria-hidden size={16} weight="bold" />
          </button>
        ) : null}
      </form>

      {query ? (
        // A tap on a result puts the search in the address before the page changes, so Back returns to it.
        <div onClickCapture={flush}>
          <p role="status" className="sr-only">
            {count(found.places.length, 'place')}, {count(found.events.length, 'event')}, {count(found.lists.length, 'list')} and {count(found.guides.length, 'guide')} found
          </p>
          {found.places.length ? (
            <Section title={<Found title="Places" n={found.places.length} />}>
              <ul role="list" className="divide-y-[1.5px] divide-line">
                {found.places.map(place => (
                  <li key={place.id}>
                    <PlaceRow place={place} now={now} />
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
          {found.events.length ? (
            <Section title={<Found title="Events" n={found.events.length} />}>
              <ul role="list" className="divide-y-[1.5px] divide-line">
                {found.events.map(event => (
                  <li key={event.id}>
                    <EventRow event={event} now={now} />
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
          {found.lists.length ? (
            <Section title={<Found title="Lists" n={found.lists.length} />}>
              <ul role="list" className="divide-y-[1.5px] divide-line">
                {found.lists.map(list => (
                  <li key={list.id}>
                    <ListLine list={list} items={state.items} />
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
          {found.guides.length ? (
            <Section title={<Found title="Guides" n={found.guides.length} />}>
              <ul role="list" className="divide-y-[1.5px] divide-line">
                {found.guides.map(guide => (
                  <li key={guide.id}>
                    <GuideLine guide={guide} />
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
          {nothing ? (
            <div className="mx-5 py-6">
              <p className="text-base font-semibold">No place, event, list or guide matches &ldquo;{query}&rdquo;.</p>
              <button type="button" className={`${PILL.lg} ${PILL.line} mt-3`} onClick={() => setText('')}>
                Clear search
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <>
          <Section title="Places by category">
            <ul role="list" className="grid grid-cols-2">
              {CATEGORIES.map(category => {
                const n = placesIn(category).length
                return (
                  // Nine cells in two columns: the hairline is drawn from the second line down, and the odd one out takes the full width.
                  <li key={category} className="border-line last:odd:col-span-2 nth-[n+3]:border-t-[1.5px]">
                    {/* The count column holds three figures: Eat lists more than a hundred places. */}
                    <Link href={`/goa/explore/${category}/`} className="group grid min-h-[3.25rem] grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-x-1.5 py-2 pr-2">
                      <span aria-hidden className={FIGURE}>
                        {n}
                      </span>
                      <span className="text-[0.9375rem] leading-[1.2] font-bold underline-offset-4 group-hover:underline">
                        {CATEGORY_LABEL[category]}
                        <span className="sr-only">, {count(n, 'place')}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Section>

          <Section title="Your trip">
            {/* The way in to the day pages: today's during the trip, the first day's before and after it. */}
            <FigureLine
              figure={planned}
              unit="planned"
              href={`/goa/day/${DAYS.find(d => d === today) ?? DAYS[0]}/`}
              title="Plan by day"
              line={`${fmtDay(DAYS[0])} to ${fmtDay(DAYS[DAYS.length - 1])}: what is on and what is good each day`}
            />
          </Section>

          <Section title="Lists">
            {LISTS.length ? (
              <ul role="list" className="divide-y-[1.5px] divide-line">
                {LISTS.map(list => (
                  <li key={list.id}>
                    <ListLine list={list} items={state.items} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-3.5 text-base font-semibold">No lists yet.</p>
            )}
          </Section>

          <Section title="Events by day">
            {/* Held at the top of the screen while a day's events go by (New Year's Eve lists two dozen), so another day is one tap away. */}
            <div ref={held} className="sticky top-[env(safe-area-inset-top)] z-5 -mx-5 bg-ground px-5">
              <DateStrip
                days={DAYS}
                counts={COUNTS}
                value={day ?? ''}
                today={today}
                onChange={d => {
                  setQuery({ day: d })
                  // Picked while held up there, the new day starts from its first event, not part way down its list.
                  const el = held.current
                  const above = el?.previousElementSibling?.getBoundingClientRect().bottom
                  if (el && above !== undefined && above < el.getBoundingClientRect().top - 1) window.scrollBy(0, above - el.getBoundingClientRect().top)
                }}
              />
              {day ? (
                <h3 className="border-b-[1.5px] border-line pb-2 text-sm font-bold">
                  {fmtDay(day)}, {count(onDay.length, 'event')}
                </h3>
              ) : null}
            </div>
            {day ? (
              <>
                {onDay.length ? (
                  // Another day's events are new content, not this list moved: the browser is not to hold the scroll to them.
                  <ul role="list" className="divide-y-[1.5px] divide-line [overflow-anchor:none]">
                    {onDay.map(event => (
                      <li key={event.id}>
                        {/* Read at noon of the chosen day, so a row gives its date only when the event began on another day. */}
                        <EventRow ofDay event={event} now={goaInstant(day, '12:00')} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-3.5 text-base font-semibold">Nothing listed for this day.</p>
                )}
              </>
            ) : null}
          </Section>
        </>
      )}
    </>
  )
}
