'use client'
import { useState, useSyncExternalStore, type ReactNode } from 'react'
import { GUIDES, META } from '@/lib/data'
import { directionsUrl, telUrl } from '@/lib/links'
import { offline, offlineLine, type Offline } from '@/lib/offline'
import { removeFlight, removeStay, setProfile, setTheme, type Flight, type Stay } from '@/lib/store'
import { fmtDay, fmtMin, toMin } from '@/lib/time'
import { useClock } from '@/lib/use-now'
import { update, useStore } from '@/lib/use-store'
import { Field } from './booking-sheet'
import { BrowseHeader, BrowseLoading, GuideLine, count } from './browse-parts'
import { Section } from './detail-parts'
import { AIRPORT, FlightForm } from './flight-form'
import { Segmented } from './mode-switch'
import { PILL } from './pill'
import { refocus } from './status-controls'
import { StayForm } from './stay-form'
import { SelectField } from './trip-parts'

const SMALL = 'text-[0.78125rem] leading-[1.3] font-bold'
const LINE = 'mt-1 text-sm leading-[1.35] font-semibold'
const NOTE = 'py-3.5 text-base font-semibold'
/** Edit and Add while another form is open: opening a second form would throw away what was typed in the first. */
const HELD = 'disabled:border-line disabled:bg-transparent disabled:text-ink-2'

const nights = (stay: Stay) => Math.round((Date.parse(stay.to) - Date.parse(stay.from)) / 86_400_000)
/** Puts focus back on a control once the form or row that held it has gone. */
const focusOn = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.focus())

/** One flight or stay as a tide-table line: when on the left, then what it is, its details and what can be done about it. */
function Row({ id, big, small, title, actions, children }: { id: string; big: string; small: string[]; title: string; actions: ReactNode; children: ReactNode }) {
  return (
    <article className="grid grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5 py-3.5">
      <div>
        <p className="mb-1 font-display text-[2.5rem] leading-[0.95] font-extrabold tabular-nums">{big}</p>
        {small.map(line => (
          <p key={line} className={SMALL}>
            {line}
          </p>
        ))}
      </div>
      <div>
        <h3 id={id} className="text-[1.1875rem] leading-[1.2] font-bold text-balance">
          {title}
        </h3>
        {children}
      </div>
      {/* Under both columns, as on Now: four pills do not fit beside the time. */}
      <div className="col-span-2 mt-3">{actions}</div>
    </article>
  )
}

/**
 * Edit and Remove for one row, with any links of its own before them. Remove asks first, in place:
 * the answer sits where the question was, and Keep is the one in focus.
 */
function Actions({ what, row, held, onEdit, onRemove, children }: { what: string; row: string; held: boolean; onEdit(): void; onRemove(): void; children?: ReactNode }) {
  // null until Remove has been tapped, then whether its question is showing.
  const [asking, setAsking] = useState<boolean | null>(null)
  return asking ? (
    <div key="ask" className="flex flex-wrap items-center gap-x-1.5 gap-y-2">
      <p className="w-full text-sm leading-[1.35] font-bold">Remove this {what}?</p>
      <button type="button" aria-describedby={row} className={`${PILL.sm} ${PILL.on}`} onClick={onRemove}>
        Remove
      </button>
      <button type="button" autoFocus className={`${PILL.sm} ${PILL.line}`} onClick={() => setAsking(false)}>
        Keep
      </button>
    </div>
  ) : (
    <div key="rest" className="flex flex-wrap gap-x-1.5 gap-y-2">
      {children}
      <button type="button" id={`edit-${row}`} aria-describedby={row} disabled={held} className={`${PILL.sm} ${PILL.line} ${HELD}`} onClick={onEdit}>
        Edit
      </button>
      <button type="button" autoFocus={asking === false} aria-describedby={row} className={`${PILL.sm} ${PILL.line}`} onClick={() => setAsking(true)}>
        Remove
      </button>
    </div>
  )
}

const OFF: Offline = { state: 'off', done: 0, total: 0 }

/** The trip's own facts: flights, stays and who is travelling, then the guides, the theme and how fresh the data is. */
export function TripScreen() {
  const state = useStore()
  const now = useClock()
  // The one form that is open: a new flight or stay, or the row being edited.
  const [open, setOpen] = useState<{ kind: 'flight' | 'stay'; id?: string } | null>(null)
  const [checking, setChecking] = useState('')
  const copy = useSyncExternalStore(offline.subscribe, offline.get, () => OFF)

  // Flights, stays and the theme are read from this device, so nothing is claimed before they have been read.
  if (!now) return <BrowseLoading title="Trip" />

  const flights = [...state.flights].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
  const stays = [...state.stays].sort((a, b) => a.from.localeCompare(b.from))
  const adding = (kind: 'flight' | 'stay') => open?.kind === kind && !open.id
  const close = (focus: string) => () => {
    setOpen(null)
    focusOn(focus)
  }
  const { start, end } = META.window
  const lastOut = stays.length ? stays[stays.length - 1].to : start
  const people = state.profile.partySize

  async function check() {
    if (!navigator.onLine) return setChecking('You are offline. Connect and try again.')
    setChecking('Checking for updates.')
    try {
      const reg = await navigator.serviceWorker?.getRegistration()
      // No worker: the page came from the server, so a reload is all it takes.
      if (!reg) return window.location.reload()
      await reg.update()
      // Each build has its own worker, so a new one means new content. It may have been found already, and be waiting.
      const next = reg.installing ?? reg.waiting
      if (!next) return setChecking('No updates. You have the latest data.')
      setChecking('Downloading the update.')
      await new Promise<void>((done, fail) => {
        const step = () => {
          if (next.state === 'installed') next.postMessage({ type: 'skip' })
          else if (next.state === 'activated') done()
          else if (next.state === 'redundant') fail(new Error('The update did not install.'))
        }
        next.addEventListener('statechange', step)
        step()
      })
      window.location.reload()
    } catch {
      setChecking('Could not check for updates. Try again when you have signal.')
    }
  }

  return (
    <>
      <BrowseHeader title="Trip" line={`${fmtDay(start)} to ${fmtDay(end)}`} />
      {/* Until the offline copy is whole, where it stands is said here, at the top: the Data section is under every guide. */}
      <div role="status" className="mx-5 mt-2 text-sm leading-[1.35] font-bold empty:hidden">
        {copy.state === 'saving' || copy.state === 'paused' ? offlineLine(copy) : null}
      </div>
      {copy.state === 'paused' ? (
        <button
          type="button"
          className={`${PILL.sm} ${PILL.line} mx-5 mt-2.5`}
          onClick={() => {
            offline.retry()
            refocus() // the pill goes while the copy is fetched: focus moves to the screen's title, not to nothing
          }}
        >
          Try again
        </button>
      ) : null}

      <Section title="Flights">
        {flights.length ? (
          <ul role="list" className="divide-y-[1.5px] divide-line border-b-[1.5px] border-line">
            {flights.map((flight: Flight) => {
              const [time, half] = fmtMin(toMin(flight.time)).split(' ')
              const row = `flight-${flight.id}`
              return (
                <li key={flight.id}>
                  {open?.id === flight.id ? (
                    <FlightForm flight={flight} onClose={close(`edit-${row}`)} />
                  ) : (
                    <Row
                      id={row}
                      big={time}
                      small={[half, fmtDay(flight.date)]}
                      title={`${flight.dir === 'in' ? 'Arriving at' : 'Leaving from'} ${AIRPORT[flight.airport]}`}
                      actions={
                        <Actions
                          what="flight"
                          row={row}
                          held={!!open}
                          onEdit={() => setOpen({ kind: 'flight', id: flight.id })}
                          onRemove={() => {
                            update(s => removeFlight(s, flight.id))
                            focusOn('add-flight')
                          }}
                        />
                      }
                    >
                      <p className={LINE}>{[`Flight ${flight.number}`, flight.pnr ? `PNR ${flight.pnr}` : null].filter(Boolean).join(', ')}</p>
                    </Row>
                  )}
                </li>
              )
            })}
          </ul>
        ) : adding('flight') ? null : (
          <p className={NOTE}>No flights yet. Add yours to keep the time and the PNR at hand.</p>
        )}
        {adding('flight') ? (
          // The first flight added is the way in, the next one the way out.
          <FlightForm dir={flights.some(f => f.dir === 'in') ? 'out' : 'in'} onClose={close('add-flight')} />
        ) : (
          <button
            type="button"
            id="add-flight"
            disabled={!!open}
            className={`${PILL.lg} ${PILL.line} ${HELD} ${flights.length ? 'mt-3.5' : ''}`}
            onClick={() => setOpen({ kind: 'flight' })}
          >
            Add flight
          </button>
        )}
      </Section>

      <Section title="Stays">
        {stays.length ? (
          <ul role="list" className="divide-y-[1.5px] divide-line border-b-[1.5px] border-line">
            {stays.map(stay => {
              const [, day, month] = fmtDay(stay.from).split(' ')
              const row = `stay-${stay.id}`
              const located = stay.lat !== undefined && stay.lng !== undefined
              return (
                <li key={stay.id}>
                  {open?.id === stay.id ? (
                    <StayForm stay={stay} from={stay.from} to={stay.to} onClose={close(`edit-${row}`)} />
                  ) : (
                    <Row
                      id={row}
                      big={day}
                      small={[`${month} to`, fmtDay(stay.to)]}
                      title={stay.name}
                      actions={
                        <Actions
                          what="stay"
                          row={row}
                          held={!!open}
                          onEdit={() => setOpen({ kind: 'stay', id: stay.id })}
                          onRemove={() => {
                            update(s => removeStay(s, stay.id))
                            focusOn('add-stay')
                          }}
                        >
                          {located ? (
                            <a href={directionsUrl({ lat: stay.lat!, lng: stay.lng! })} target="_blank" rel="noopener noreferrer" className={`${PILL.sm} ${PILL.line}`}>
                              Directions
                            </a>
                          ) : null}
                          {stay.phone ? (
                            <a href={telUrl(stay.phone.replace(/[^\d+]/g, ''))} className={`${PILL.sm} ${PILL.line}`}>
                              Call
                            </a>
                          ) : null}
                        </Actions>
                      }
                    >
                      {stay.address ? <p className={LINE}>{stay.address}</p> : null}
                      <p className={LINE}>
                        {[count(nights(stay), 'night'), stay.ref ? `ref ${stay.ref}` : null, located ? null : 'no location set'].filter(Boolean).join(', ')}
                      </p>
                    </Row>
                  )}
                </li>
              )
            })}
          </ul>
        ) : adding('stay') ? null : (
          <p className={NOTE}>No stays yet. Add one with its location and distances are measured from it when your own location is off.</p>
        )}
        {adding('stay') ? (
          // A second stay starts the day the one before it ends.
          <StayForm from={lastOut} to={lastOut < end ? end : lastOut} onClose={close('add-stay')} />
        ) : (
          <button
            type="button"
            id="add-stay"
            disabled={!!open}
            className={`${PILL.lg} ${PILL.line} ${HELD} ${stays.length ? 'mt-3.5' : ''}`}
            onClick={() => setOpen({ kind: 'stay' })}
          >
            Add stay
          </button>
        )}
      </Section>

      <Section title="Your details">
        <div className="grid grid-cols-[minmax(0,1fr)_6.5rem] gap-x-3 pt-3.5">
          <Field
            label="Name"
            type="text"
            autoComplete="name"
            enterKeyHint="done"
            value={state.profile.name}
            onChange={e => update(s => setProfile(s, { ...s.profile, name: e.target.value }))}
          />
          <SelectField label="People" value={people} onChange={e => update(s => setProfile(s, { ...s.profile, partySize: Number(e.target.value) }))}>
            {Array.from({ length: Math.max(20, people) }, (_, i) => (
              <option key={i}>{i + 1}</option>
            ))}
          </SelectField>
        </div>
        <p className="mt-2.5 text-sm leading-[1.35] font-semibold">These fill in your booking messages. Saved as you type, on this device only.</p>
      </Section>

      <Section title="Guides">
        {GUIDES.length ? (
          <ul role="list" className="divide-y-[1.5px] divide-line">
            {GUIDES.map(guide => (
              <li key={guide.id}>
                <GuideLine guide={guide} />
              </li>
            ))}
          </ul>
        ) : (
          <p className={NOTE}>No guides yet.</p>
        )}
      </Section>

      <Section title="Appearance">
        <div className="pt-3.5">
          <Segmented
            label="Theme"
            name="theme"
            options={[['system', 'System'], ['light', 'Light'], ['dark', 'Dark']]}
            value={state.theme}
            onChange={theme => update(s => setTheme(s, theme))}
          />
        </div>
      </Section>

      <Section title="Data">
        <p className="pt-3.5 text-base font-semibold">Places checked {fmtDay(META.generatedOn)}</p>
        <p className="mt-1 text-base font-semibold">Events checked {fmtDay(META.eventsRefreshedOn)}</p>
        {/* The Now, Explore, Map, Saved, Trip, list, guide and day screens are kept from the first open; this is the rest. */}
        <p role="status" className="text-base font-semibold not-empty:mt-1">
          {copy.state === 'ready' ? offlineLine(copy) : null}
        </p>
        <button type="button" className={`${PILL.lg} ${PILL.line} mt-3.5`} onClick={check}>
          Check for updates
        </button>
        <p role="status" className="mt-2 min-h-5 text-sm leading-[1.35] font-semibold">
          {checking}
        </p>
      </Section>
    </>
  )
}
