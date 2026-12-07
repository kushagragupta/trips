'use client'
import Link from 'next/link'
import { ArrowUpRightIcon } from '@phosphor-icons/react'
import { PLACES, getArea } from '@/lib/data'
import { haversineKm } from '@/lib/geo'
import { TIER_LABEL } from '@/lib/labels'
import type { Place } from '@/lib/schema'
import { dayMinute, fmtOpenDays, isHoliday, tripDay } from '@/lib/time'
import { useStore } from '@/lib/use-store'
import { ActionBar } from './action-bar'
import { DetailHeader, META_LINE, Section, Sources, useDetail } from './detail-parts'
import { HoursTable } from './hours-table'
import { MEDIUM } from './item-row'
import { Mark, markOf } from './mark'
import { PILL } from './pill'
import { SourceChips } from './source-chips'
import { StatusControls } from './status-controls'

const COLUMNS = 'grid grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5'
const SMALL = 'text-[0.78125rem] leading-[1.3] font-bold'

/** Straight-line distance, to the nearest 50 metres under a kilometre. */
const away = (km: number) => (km < 0.975 ? `${Math.max(50, Math.round(km * 20) * 50)} m` : `${km.toFixed(1)} km`)

/** One place: what can be done about it first, then why, the visitor's own status, the proof, and the facts. */
export function PlaceDetail({ place }: { place: Place }) {
  const detail = useDetail(place)
  const items = useStore().items
  const area = getArea(place.area)
  const { booking, done } = detail.mine
  // Red is the next step: booking it, then getting there once it is booked. A place already done has none.
  const primary = done ? undefined : booking ? 'directions' : 'book'
  const links = [
    { label: 'Photos on Google Maps', href: place.links.maps },
    { label: 'Instagram', href: place.links.instagram },
    { label: 'Website', href: place.links.website },
  ].filter(l => l.href)
  const nearby = PLACES.filter(p => p.area === place.area && p.id !== place.id)
    .map(p => ({ p, km: haversineKm(place, p) }))
    .sort((a, b) => a.km - b.km || a.p.id.localeCompare(b.p.id))
    .slice(0, 3)

  return (
    <article>
      <DetailHeader {...detail} item={place} title={place.name}>
        {/* Its own town when the listed area misnames it. */}
        <p className={META_LINE}>{[TIER_LABEL[place.tier], place.locality ?? area?.name].filter(Boolean).join(', ')}</p>
      </DetailHeader>

      <div className="mx-5 mt-4">
        <ActionBar item={place} primary={primary} />
        {place.bookAhead && primary === 'book' ? (
          <p className="mt-3 text-sm leading-normal font-bold">
            Book ahead. {place.bookAheadNote}
            {/* The red action is then only the way there, so the page says why it is not a way to book. */}
            {place.links.booking || place.links.whatsapp || place.links.phone ? null : <span className="block">No booking contact is confirmed.</span>}
          </p>
        ) : null}
      </div>

      <section className="mx-5 mt-4 border-t-[1.5px] border-line pt-4">
        <h2 className="sr-only">Why go</h2>
        <p className="text-base leading-normal font-semibold">
          {place.why}
          <SourceChips mentions={place.signal.mentions} max={2} />
        </p>
        {place.tips.length ? (
          <ul className="mt-2.5 list-disc space-y-1 pl-5 text-[0.9375rem] leading-[1.4] font-semibold">
            {place.tips.map(tip => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        ) : null}
      </section>

      <Section title="Your status">
        <StatusControls item={place} />
      </Section>

      <Sources mentions={place.signal.mentions} verified={place.verified} />

      {place.hours || place.openDays ? (
        <Section title="Hours">
          {/* The days it operates are known even where its hours are not. */}
          {place.openDays ? (
            <p className="pt-3 text-[0.9375rem] leading-[1.4] font-bold">
              Open {fmtOpenDays(place.openDays, true)} only.{place.hours ? null : ' Hours are not confirmed.'}
            </p>
          ) : null}
          {place.hours && detail.now && isHoliday(tripDay(detail.now), dayMinute(detail.now)) ? <p className="pt-3 text-sm leading-normal font-bold">Holiday: hours may differ</p> : null}
          {place.hours ? <HoursTable hours={place.hours} now={detail.now} /> : null}
        </Section>
      ) : null}

      {place.price ? (
        <Section title="Price">
          <div className={`${COLUMNS} items-baseline pt-3`}>
            <p aria-hidden className={MEDIUM}>
              {'₹'.repeat(place.price)}
            </p>
            <p className="text-[0.9375rem] leading-[1.4] font-semibold">
              Level {place.price} of 4{place.priceNote ? `. ${place.priceNote}` : null}
            </p>
          </div>
        </Section>
      ) : null}

      <Section title="Links">
        <div className="flex flex-wrap gap-x-1.5 gap-y-2 pt-3">
          {links.map(l => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={`${PILL.sm} ${PILL.line} gap-1`}>
              {l.label}
              <ArrowUpRightIcon aria-hidden size={13} weight="bold" />
            </a>
          ))}
        </div>
      </Section>

      {/* A place filed under the nearest area but in a town of its own has no neighbours in that area. */}
      {nearby.length && !place.locality ? (
        <Section title={`Nearby in ${area?.name ?? 'this area'}`}>
          <ul className="divide-y-[1.5px] divide-line">
            {nearby.map(({ p, km }) => (
              <li key={p.id} className={`${COLUMNS} py-3.5`}>
                <p className={MEDIUM}>
                  {away(km)}
                  <span className={`mt-1 block font-sans ${SMALL}`}>away</span>
                </p>
                <div>
                  <div className="flex gap-2">
                    <span className="mt-0.5 text-lg leading-none">
                      <Mark state={markOf(items[p.id])} />
                    </span>
                    <h3 className="min-w-0 flex-1 text-[1.1875rem] leading-[1.2] font-bold text-balance">
                      <Link
                        href={`/goa/place/${p.id}/`}
                        className="relative block underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3 hover:underline"
                      >
                        {p.name}
                      </Link>
                    </h3>
                  </div>
                  <p className="mt-1 text-sm leading-normal font-semibold">
                    {p.why}
                    <SourceChips mentions={p.signal.mentions} max={2} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </article>
  )
}
