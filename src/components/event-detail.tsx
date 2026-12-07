'use client'
import Link from 'next/link'
import { WarningIcon } from '@phosphor-icons/react'
import { getPlace, venueArea } from '@/lib/data'
import type { GoaEvent } from '@/lib/schema'
import { eventSpan, fmtDay, fmtTime, goaClock, tripDay } from '@/lib/time'
import { ActionBar } from './action-bar'
import { DetailHeader, META_LINE, Section, Sources, useDetail } from './detail-parts'
import { announced } from './item-row'
import { SourceChips } from './source-chips'
import { StatusControls } from './status-controls'

const STATUS_LINE = {
  rumoured: 'Rumoured, not confirmed. Check the announcing post before you plan around it.',
  'sold-out': 'This event is sold out.',
  cancelled: 'This event is cancelled.',
  ended: 'This event has ended.',
}

/** "Sat 26 Dec, 10:30 pm to 1:00 am", or the date alone and that the time is not announced: a placeholder hour is never shown. The end carries its own date only when it falls on a later trip day; ending at 3:00 am sharp is still the same night. */
function span(event: GoaEvent): string {
  if (event.timeTba) return `${fmtDay(event.start.slice(0, 10))}, time not announced`
  const start = new Date(event.start)
  const from = `${fmtDay(goaClock(start).date)}, ${fmtTime(start)}`
  if (!event.end) return from
  const end = new Date(event.end)
  return `${from} to ${tripDay(new Date(end.getTime() - 1)) === tripDay(start) ? '' : `${fmtDay(goaClock(end).date)}, `}${fmtTime(end)}`
}

/** One event: when and where, how sure the date is, the actions, then why, who plays, the visitor's status and the proof. */
export function EventDetail({ event }: { event: GoaEvent }) {
  const detail = useDetail(event)
  const area = venueArea(event)
  const venue = event.placeId ? getPlace(event.placeId) : undefined
  const proof = announced(event)
  const sacred = event.type === 'religious'
  // Red is kept for a next step that can be trusted: a ticket for a confirmed event, or the way there once it is booked.
  const { booking, done } = detail.mine
  // Until the clock is read nothing is called over; an event that is over offers no tickets and carries no red.
  const ended = !!detail.now && eventSpan(event).end <= detail.now.getTime()
  const band = event.status === 'cancelled' ? 'cancelled' : ended ? 'ended' : event.status
  const primary = done || ended || event.status === 'cancelled' ? undefined : booking ? 'directions' : event.status === 'confirmed' ? 'tickets' : undefined

  return (
    <article>
      <DetailHeader {...detail} item={event} title={event.title}>
        <p className={META_LINE}>
          {span(event)}
          {/* A date that could not be confirmed is never left standing as a fact. */}
          {event.verified.unconfirmed.includes('dates') ? ', not confirmed' : null}
        </p>
        <p className="text-sm leading-[1.35] font-semibold">
          {venue ? (
            <Link href={`/goa/place/${venue.id}/`} className="relative underline underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-3.5">
              {event.venueName}
            </Link>
          ) : (
            event.venueName
          )}
          {area ? `, ${area}` : null}
        </p>
      </DetailHeader>

      {band === 'confirmed' ? null : (
        <p className="mt-4 flex gap-2 border-y-[1.5px] border-go bg-raised px-5 py-2.5 text-sm leading-[1.35] font-bold">
          <WarningIcon aria-hidden size={18} weight="fill" className="shrink-0 text-go" />
          {STATUS_LINE[band]}
        </p>
      )}

      <div className="mx-5 mt-4">
        <ActionBar item={event} primary={primary} ended={ended} />
      </div>

      <section className="mx-5 mt-4 border-t-[1.5px] border-line pt-4">
        <h2 className="sr-only">Why go</h2>
        <p className="text-base leading-normal font-semibold">
          {event.why}
          <SourceChips mentions={proof} />
        </p>
      </section>

      {event.lineup.length ? (
        <Section title="Lineup">
          <ul className="divide-y-[1.5px] divide-line">
            {event.lineup.map(act => (
              <li key={act} className="py-2.5 text-[1.0625rem] leading-[1.3] font-bold">
                {act}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {/* A mass or a feast has no price: nothing is said of one, not even that it is unconfirmed. */}
      {event.price && !sacred ? (
        <Section title="Price">
          <p className="pt-3 text-[0.9375rem] leading-[1.4] font-semibold">{event.price}</p>
        </Section>
      ) : null}

      <Section title="Your status">
        <StatusControls item={event} />
      </Section>

      <Sources mentions={[{ ...proof[0], note: 'The post that announced this event' }]} verified={sacred ? { ...event.verified, unconfirmed: event.verified.unconfirmed.filter(fact => fact !== 'price') } : event.verified} />
    </article>
  )
}
