'use client'
import Link from 'next/link'
import { WarningIcon } from '@phosphor-icons/react'
import { EVENTS, PLACES, getArea, getEvent, getPlace, venueArea } from '@/lib/data'
import { CATEGORY_LABEL, TIER_LABEL } from '@/lib/labels'
import { needsReview, tierOneShare, type ReviewRow } from '@/lib/review'
import { fmtDay } from '@/lib/time'
import { CATEGORIES } from '@/lib/vocab'
import { BrowseHeader } from './browse-parts'
import { Section } from './detail-parts'
import { MEDIUM } from './item-row'

const LIMIT = 10 // percent: the most of the places that may be Must-do before the word stops meaning anything (owner, 1 Dec 2026; scripts/retier.ts)
const FIGURE = 'font-display text-[1.875rem] leading-none font-extrabold tabular-nums'
const SMALL = 'text-[0.78125rem] leading-[1.3] font-bold'

/** One item to look at: what it is, where, and why it is here. The title goes to its page. */
function Line({ row }: { row: ReviewRow }) {
  const place = row.kind === 'place' ? getPlace(row.id) : undefined
  const event = row.kind === 'event' ? getEvent(row.id) : undefined
  const area = getArea((place ?? event)!.area)?.name
  // An event's start is written in Goa time, so its first ten characters are its Goa date.
  const [dow, day, month] = event ? fmtDay(event.start.slice(0, 10)).split(' ') : []
  return (
    <article className="grid grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5 py-3.5">
      {place ? (
        <p className={MEDIUM}>{TIER_LABEL[place.tier]}</p>
      ) : (
        <p className={SMALL}>
          <span className="mb-1 block font-display text-[2.5rem] leading-[0.95] font-extrabold tabular-nums">{day}</span>
          {month}, {dow}
        </p>
      )}
      <div>
        <h3 className="text-[1.1875rem] leading-[1.2] font-bold text-balance">
          <Link href={`/goa/${row.kind}/${row.id}/`} className="relative block underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3 hover:underline">
            {row.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm leading-[1.35] font-bold">{(event ? [event.venueName, venueArea(event)] : [area]).filter(Boolean).join(', ')}</p>
        <ul className="mt-1.5 text-sm leading-normal font-semibold">
          {row.reasons.map(reason => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </div>
    </article>
  )
}

function Group({ title, rows }: { title: string; rows: ReviewRow[] }) {
  return (
    <Section title={title}>
      <ul role="list" className="divide-y-[1.5px] divide-line">
        {rows.map(row => (
          <li key={row.id}>
            <Line row={row} />
          </li>
        ))}
      </ul>
    </Section>
  )
}

/** For the owner, before real data ships: what could not be confirmed, what nobody has mentioned, and how rare Must-do is. */
export function ReviewScreen() {
  const rows = needsReview(PLACES, EVENTS)
  const share = tierOneShare(PLACES)
  const over = share > LIMIT / 100
  const tierOne = Math.round(share * PLACES.length)
  const groups = [
    ...CATEGORIES.map(c => ({ title: CATEGORY_LABEL[c], rows: rows.filter(r => getPlace(r.id)?.category === c) })),
    { title: 'Events', rows: rows.filter(r => r.kind === 'event') },
  ].filter(g => g.rows.length)
  const figures = [
    ['Places', PLACES.length],
    ['Events', EVENTS.length],
    ['To review', rows.length],
    ['Tier 1', `${Math.round(share * 100)}%`],
  ] as const

  return (
    <>
      <BrowseHeader title="Review" line="Development only. What to check before real data ships." />

      <dl className="mx-5 mt-5 grid grid-cols-4 gap-x-2.5 border-y-[1.5px] border-ink py-3">
        {figures.map(([label, value]) => (
          // The label comes first for a screen reader, the figure first to the eye.
          <div key={label} className="flex flex-col-reverse">
            <dt className={`mt-1 ${SMALL}`}>{label}</dt>
            <dd className={`${FIGURE} ${label === 'Tier 1' && over ? 'text-go' : ''}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <p className={`mx-5 mt-3 flex gap-1.5 text-sm leading-normal ${over ? 'font-bold' : 'font-semibold'}`}>
        {over ? <WarningIcon aria-hidden size={17} weight="fill" className="mt-0.5 shrink-0 text-go" /> : null}
        {over
          ? `Tier 1 holds ${tierOne} of ${PLACES.length} places, over the ${LIMIT}% limit. Move some to tier 2.`
          : `Tier 1 holds ${tierOne} of ${PLACES.length} places, within the ${LIMIT}% limit.`}
      </p>

      {groups.length ? (
        groups.map(g => <Group key={g.title} {...g} />)
      ) : (
        <p className="mx-5 py-6 text-base font-semibold">
          Nothing to review. Every fact is confirmed, no event is a rumour, and every place has mentions and a signal of 3 or more.
        </p>
      )}
    </>
  )
}
