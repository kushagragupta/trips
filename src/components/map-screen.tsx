'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { RecordIcon, SquareIcon } from '@phosphor-icons/react'
import { EVENTS, META, PLACES, eventsOn, getArea, getEvent, getPlace, venueArea } from '@/lib/data'
import { haversineKm, travelMin } from '@/lib/geo'
import { CATEGORY_LABEL, WHERE_LABEL } from '@/lib/labels'
import type { GoaEvent, Place } from '@/lib/schema'
import { eventSpan, goaInstant, openState, phase, tripDay } from '@/lib/time'
import { useClock, useLocationBlocked, useWhere } from '@/lib/use-now'
import { useStore } from '@/lib/use-store'
import { BrowseHeader, setQuery } from './browse-parts'
import { ItemRow } from './item-row'
import { MapView } from './map-view'
import { Mark, markOf, type MarkState } from './mark'
import { Segmented } from './mode-switch'
import { PILL } from './pill'
import { BookedPrompt, handOver, refocus } from './status-controls'

type Item = Place | GoaEvent

const FILTERS = [['all', 'All'], ['saved', 'Saved'], ['open', 'Open now'], ['tonight', 'Tonight']] as const
type Filter = (typeof FILTERS)[number][0]

const COUNTED: Record<Filter, string> = { all: 'on the map', saved: 'saved', open: 'open now', tonight: 'for tonight' }
const NOTHING: Record<Filter, string> = {
  all: 'Nothing is listed here yet.',
  saved: 'Nothing saved yet. Tap Save on any place or event and its pin is kept here.',
  open: 'Nothing is open right now.',
  tonight: 'Nothing fits tonight.',
}
const KEY: [MarkState, string][] = [['none', 'Not saved'], ['saved', 'Saved'], ['booked', 'Booked'], ['done', 'Done']]

/**
 * A value kept in the address, so Back from a place returns to the same map. A tap shows at once and the address
 * follows; the address leads when something else changes it: a link here from a row, or a tap on the Map tab.
 */
function useParam(key: string): [string | null, (value: string | null) => void] {
  const inAddress = useSearchParams().get(key)
  const [value, setValue] = useState(inAddress)
  const [seen, setSeen] = useState(inAddress)
  if (inAddress !== seen) {
    setSeen(inAddress)
    setValue(inAddress)
  }
  const set = (next: string | null) => {
    setValue(next)
    setQuery({ [key]: next })
  }
  return [value, set]
}

/** The screen fills the room between the top of the page and the tab bar; the map takes what the rest leaves. */
function Frame({ line, children }: { line: ReactNode; children: ReactNode }) {
  return (
    // The layout leaves room under a page's last row. Here the map runs down to the tab bar, so that room is taken back.
    <div className="-mb-6 flex min-h-[calc(100dvh-4rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] flex-col">
      <BrowseHeader title="Map" line={line} />
      {children}
    </div>
  )
}

/** What the screen shows until the browser has read the address, the clock and what is saved on this device. */
export function MapLoading() {
  return (
    // The line under the title keeps its height while empty, so nothing jumps when the count arrives.
    <Frame line={' '}>
      <div aria-busy="true" className="mt-4 flex flex-1 flex-col">
        <p role="status" className="sr-only">
          Loading
        </p>
        <div aria-hidden className="mx-5 h-11 rounded-full border-[1.5px] border-line" />
        <div aria-hidden className="mt-[2.8125rem] min-h-64 flex-1 bg-ink/10" />
      </div>
    </Frame>
  )
}

/** What each pin means. The marks are the ones the rows carry; a stay and the visitor are only listed while they are drawn. */
function Key({ homes, me }: { homes: boolean; me: boolean }) {
  // Set as words in a line, not as a flex row, so that when all six do not fit they break into two even lines.
  const entry = 'mr-3 inline-flex items-center gap-1 align-middle last:mr-0'
  return (
    <ul role="list" aria-label="Key" className="mx-5 py-3 text-[0.8125rem] leading-[1.6] font-bold text-balance">
      {KEY.map(([state, label]) => (
        <li key={state} className={entry}>
          {/* The word beside it says the same thing, so the mark's own label is kept from being read twice. */}
          <span aria-hidden className="text-base leading-none">
            <Mark state={state} />
          </span>
          {label}
        </li>
      ))}
      {homes ? (
        <li className={entry}>
          <SquareIcon aria-hidden size={16} weight="fill" />
          Stay
        </li>
      ) : null}
      {me ? (
        <li className={entry}>
          <RecordIcon aria-hidden size={16} weight="bold" />
          You
        </li>
      ) : null}
    </ul>
  )
}

/** Everything, or a part of it, as pins: each carries the mark its row carries, and a tap on one shows that row. */
export function MapScreen() {
  const state = useStore()
  const now = useClock()
  const [show, setShow] = useParam('show')
  const [focus, pick] = useParam('focus')
  const [asked, setAsked] = useState(false)
  const locating = useRef<HTMLParagraphElement>(null)
  // False while the phone is offline, and when the map's first tiles did not arrive.
  const [signal, setSignal] = useState(() => typeof navigator === 'undefined' || navigator.onLine)
  const where = useWhere(state, now, asked ? 1 : 0)
  const blocked = useLocationBlocked(asked)

  useEffect(() => {
    const read = () => setSignal(navigator.onLine)
    window.addEventListener('online', read)
    window.addEventListener('offline', read)
    return () => {
      window.removeEventListener('online', read)
      window.removeEventListener('offline', read)
    }
  }, [])

  // What is saved is read from this device and the filters from the clock, so no pin is drawn before both have been read.
  if (!now) return <MapLoading />

  // Open now and Tonight are facts about this minute in Goa, so they are only offered during the trip.
  const offered = phase(now, META) === 'during' ? FILTERS : FILTERS.slice(0, 2)
  const filter = offered.find(([value]) => value === show)?.[0] ?? 'all'
  const day = tripDay(now)
  const evening = Math.max(now.getTime(), goaInstant(day, '18:00').getTime())
  const kept = (item: Item) => markOf(state.items[item.id]) !== 'none'
  const items: Item[] =
    filter === 'saved'
      ? [...PLACES, ...EVENTS].filter(kept)
      : filter === 'open'
        ? PLACES.filter(p => openState(p.hours, now) === 'open')
        : filter === 'tonight'
          ? [
              ...PLACES.filter(p => p.slots.includes('dinner') || p.slots.includes('late')),
              ...eventsOn(day).filter(e => e.status !== 'cancelled' && eventSpan(e).end > evening),
            ]
          : // Every place, and the events the visitor has kept. Other events are dated, so they wait for Tonight.
            [...PLACES, ...EVENTS.filter(kept)]

  const picked = focus ? (getPlace(focus) ?? getEvent(focus)) : undefined
  // The picked item keeps its pin even when the filter would leave it out.
  const pins = (picked && !items.includes(picked) ? [...items, picked] : items).map(item => ({
    id: item.id,
    lat: item.lat,
    lng: item.lng,
    state: markOf(state.items[item.id]),
  }))
  const homes = state.stays.flatMap(stay => (stay.lat === undefined || stay.lng === undefined ? [] : [{ lat: stay.lat, lng: stay.lng }]))
  const me = where.source === 'gps' ? where.pos : null

  let panel: ReactNode = null
  if (picked) {
    const mine = state.items[picked.id] ?? {}
    const area = ('locality' in picked && picked.locality) || getArea(picked.area)?.name
    // Red is for a time that can be acted on: not one that is over, called off, only rumoured, or sold out to the visitor.
    const off =
      !!mine.done || ('status' in picked && (picked.status === 'cancelled' || picked.status === 'rumoured' || (picked.status === 'sold-out' && !mine.booking)))
    const here = pins.filter(pin => pin.lat === picked.lat && pin.lng === picked.lng).length
    panel = (
      <section aria-label="Picked on the map" className="border-t-[1.5px] border-ink bg-raised px-5">
        <div className="flex items-center justify-between gap-3 pt-2">
          <p className="min-w-0 text-sm leading-[1.3] font-bold">
            <span className="block truncate">{('name' in picked ? [area, CATEGORY_LABEL[picked.category]] : [picked.venueName, venueArea(picked)]).filter(Boolean).join(', ')}</span>
            {here > 1 ? <span className="block font-semibold">{here} here. Tap the pin again for the next.</span> : null}
          </p>
          <button type="button" className={`${PILL.sm} ${PILL.line}`} onClick={() => pick(null)}>
            Close
          </button>
        </div>
        {/* Keyed by item, so nothing one pin's row holds is carried over to the next pin's. */}
        <ItemRow
          key={picked.id}
          row={{
            id: picked.id,
            kind: 'name' in picked ? 'place' : 'event',
            travelMin: travelMin(haversineKm(where.pos, picked)),
            from: where.source === 'gps' ? undefined : WHERE_LABEL[where.source],
          }}
          now={now}
          lead={!off}
          onMap
        />
      </section>
    )
  } else if (signal && !items.length) {
    panel = (
      <div className="border-t-[1.5px] border-ink bg-raised px-5 py-4">
        <p className="text-base font-semibold">{NOTHING[filter]}</p>
        {filter === 'all' ? null : (
          <button type="button" className={`${PILL.lg} ${PILL.line} mt-3`} onClick={() => setShow(null)}>
            Show all
          </button>
        )}
      </div>
    )
  }

  if (!signal) {
    return (
      <Frame line="No signal">
        <div role="alert" className="flex-1 px-5 py-6">
          <p className="text-base font-semibold">The map needs signal. Lists and details still work.</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Link href="/goa/saved/" className={`${PILL.lg} ${PILL.line}`}>
              Open Saved
            </Link>
            <Link href="/goa/explore/" className={`${PILL.lg} ${PILL.line}`}>
              Open Explore
            </Link>
            <button type="button" className={`${PILL.lg} ${PILL.line}`} onClick={() => setSignal(true)}>
              Try again
            </button>
          </div>
        </div>
        {panel}
        <BookedPrompt />
      </Frame>
    )
  }

  return (
    <Frame
      line={
        <span aria-live="polite">
          {items.length} {COUNTED[filter]}
        </span>
      }
    >
      <div className="mx-5 mt-4">
        <Segmented label="Show" name="show" options={offered} value={filter} onChange={value => setShow(value === 'all' ? null : value)} />
      </div>
      <Key homes={homes.length > 0} me={!!me} />
      <div className="relative flex min-h-64 flex-1 flex-col">
        <MapView pins={pins} homes={homes} me={me} focus={picked?.id} onPick={pick} onTiles={setSignal} />
        {me ? null : (
          // The pill's own fill is clear, so the room behind it is filled here: the map must not show through.
          <div className="absolute top-3 right-3 rounded-full bg-raised">
            {asked || where.away ? (
              // Once a fix in Goa arrives the pill goes, and focus moves to the map, which now shows the visitor.
              <p ref={handOver(locating, () => document.querySelector('.leaflet-container'))} role="status" tabIndex={-1} className="flex h-9 items-center rounded-full border-[1.5px] border-line px-3 text-[0.84375rem] font-bold">
                {where.away ? 'Your phone is outside Goa' : blocked ? 'Location is blocked for this site' : 'Waiting for your location'}
              </p>
            ) : (
              <button
                type="button"
                className={`${PILL.sm} ${PILL.line}`}
                onClick={() => {
                  setAsked(true)
                  refocus(() => locating.current) // the button gives way to what the location is doing
                }}
              >
                Use my location
              </button>
            )}
          </div>
        )}
      </div>
      {panel}
      <BookedPrompt />
    </Frame>
  )
}
