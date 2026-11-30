'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react'
import { byRank, matches } from '@/lib/browse'
import { EVENTS, LISTS, META, PLACES, eventsOn, getArea, listProgress, placesIn } from '@/lib/data'
import { CATEGORY_LABEL } from '@/lib/labels'
import { addDays, fmtDay, goaInstant, tripDay } from '@/lib/time'
import { useClock } from '@/lib/use-now'
import { useStore } from '@/lib/use-store'
import { CATEGORIES } from '@/lib/vocab'
import { BrowseHeader, count, setQuery } from './browse-parts'
import { DateStrip } from './date-strip'
import { Section } from './detail-parts'
import { EventRow, PlaceRow } from './place-row'
import { PILL } from './pill'

const COLUMNS = 'grid grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5'
const FIGURE = 'font-display text-[1.875rem] leading-none font-extrabold tabular-nums'
const SMALL = 'text-[0.78125rem] leading-[1.3] font-bold'
const ROW_LINK = 'relative block underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3 hover:underline'

// The trip's days and how many events each holds. Fixed for a build, so worked out once.
const DAYS: string[] = []
for (let day = META.window.start; day <= META.window.end; day = addDays(day, 1)) DAYS.push(day)
const COUNTS = Object.fromEntries(DAYS.map(day => [day, eventsOn(day).length]))

/**
 * The search box's text, kept in the address as `q` so Back from a result, or a reload, returns to the same results.
 * The box owns the text while it is typed. The address follows once typing pauses, and leads when something else
 * changes it: Back, or a tap on the Explore tab.
 */
function useQueryText(inAddress: string): [string, (text: string) => void] {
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
  return [text, setText]
}

/** Browsing: search over everything, then the nine categories, the curated lists, and the trip's events day by day. */
export function ExploreScreen() {
  const params = useSearchParams()
  const state = useStore()
  const now = useClock()
  const [text, setText] = useQueryText(params.get('q') ?? '')
  const query = text.trim()

  const today = now ? tripDay(now) : undefined
  // The day in the address, else today during the trip, else the first day. Without either, no day is chosen until the clock arrives.
  const day = DAYS.find(d => d === params.get('day')) ?? (today ? (DAYS.find(d => d === today) ?? DAYS[0]) : undefined)

  const places = query ? PLACES.filter(p => matches(query, p.name, getArea(p.area)?.name, p.tags.join(' '))).sort(byRank) : []
  const events = query ? EVENTS.filter(e => matches(query, e.title, getArea(e.area)?.name, e.venueName, e.type, e.lineup.join(' '))) : []
  const onDay = day ? eventsOn(day) : []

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
        <>
          <p role="status" className="sr-only">
            {count(places.length, 'place')} and {count(events.length, 'event')} found
          </p>
          {places.length ? (
            <Section title={count(places.length, 'place')}>
              <ul role="list" className="divide-y-[1.5px] divide-line">
                {places.map(place => (
                  <li key={place.id}>
                    <PlaceRow place={place} now={now} />
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
          {events.length ? (
            <Section title={count(events.length, 'event')}>
              <ul role="list" className="divide-y-[1.5px] divide-line">
                {events.map(event => (
                  <li key={event.id}>
                    <EventRow event={event} now={now} />
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
          {places.length || events.length ? null : (
            <div className="mx-5 py-6">
              <p className="text-base font-semibold">No place or event matches &ldquo;{query}&rdquo;.</p>
              <button type="button" className={`${PILL.lg} ${PILL.line} mt-3`} onClick={() => setText('')}>
                Clear search
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <Section title="Categories">
            <ul role="list" className="grid grid-cols-2">
              {CATEGORIES.map(category => {
                const n = placesIn(category).length
                return (
                  // Nine cells in two columns: the hairline is drawn from the second line down, and the odd one out takes the full width.
                  <li key={category} className="border-line last:odd:col-span-2 nth-[n+3]:border-t-[1.5px]">
                    <Link href={`/goa/explore/${category}/`} className="group grid min-h-[3.25rem] grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-x-1.5 py-2 pr-2">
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

          <Section title="Lists">
            {LISTS.length ? (
              <ul role="list" className="divide-y-[1.5px] divide-line">
                {LISTS.map(list => {
                  const { done, total } = listProgress(list.id, state.items)
                  return (
                    <li key={list.id} className={`${COLUMNS} py-3.5`}>
                      <p className={SMALL}>
                        <span className={`mb-1 block ${FIGURE}`}>{done}</span> of {total} done
                      </p>
                      <div>
                        <h3 className="text-[1.1875rem] leading-[1.2] font-bold text-balance">
                          <Link href={`/goa/lists/${list.id}/`} className={ROW_LINK}>
                            {list.title}
                          </Link>
                        </h3>
                        <p className="mt-1 text-sm leading-[1.35] font-semibold">
                          {list.source.name}
                          {list.source.year ? `, ${list.source.year}` : null}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="py-3.5 text-base font-semibold">No lists yet.</p>
            )}
          </Section>

          <Section title="Events by day">
            <DateStrip days={DAYS} counts={COUNTS} value={day ?? ''} today={today} onChange={d => setQuery({ day: d })} />
            {day ? (
              <>
                <h3 className="border-b-[1.5px] border-line pb-2 text-sm font-bold">
                  {fmtDay(day)}, {count(onDay.length, 'event')}
                </h3>
                {onDay.length ? (
                  <ul role="list" className="divide-y-[1.5px] divide-line">
                    {onDay.map(event => (
                      <li key={event.id}>
                        {/* Read at noon of the chosen day, so a row gives its date only when the event began on another day. */}
                        <EventRow event={event} now={goaInstant(day, '12:00')} />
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
