'use client'
import { ArrowUpRightIcon } from '@phosphor-icons/react'
import { getPlace, listProgress } from '@/lib/data'
import type { List } from '@/lib/schema'
import { useClock } from '@/lib/use-now'
import { useStore } from '@/lib/use-store'
import { count } from './browse-parts'
import { BackButton, META_LINE, Section } from './detail-parts'
import { Notices } from './notices'
import { PlaceRow } from './place-row'

/** One curated list: how far through it the visitor is, whose list it is, and its places in the source's own order. */
export function ListScreen({ list }: { list: List }) {
  const state = useStore()
  const now = useClock()
  const { done, total } = listProgress(list.id, state.items)
  // A rank belongs to its item, so the two are paired before an item the data no longer has is dropped.
  const places = list.items.flatMap((id, i) => {
    const place = getPlace(id)
    return place ? [{ place, rank: list.ranks?.[i] }] : []
  })

  return (
    <article>
      <Notices />
      <div className="px-5 pt-2.5">
        <BackButton to="/goa/explore/" />
      </div>
      <header className="grid min-h-[4.75rem] grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5 px-5 pt-4">
        {now ? (
          <p className="text-[0.78125rem] leading-[1.3] font-bold">
            <span className="mb-1 block font-display text-[2.5rem] leading-[0.95] font-extrabold tabular-nums">{done}</span> of {total} done
          </p>
        ) : (
          // What is done is read from this device, so nothing is claimed before it has been read.
          <div role="status">
            <span className="sr-only">Loading</span>
            <div className="h-9 w-16 rounded-full bg-ink/10" />
          </div>
        )}
        <div>
          <h1 className="font-display text-[2.25rem] leading-none font-extrabold text-balance">{list.title}</h1>
          <p className={META_LINE}>
            From{' '}
            <a
              href={list.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="relative underline underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3"
            >
              {list.source.name}
              {list.source.year ? `, ${list.source.year}` : null}
            </a>
            <ArrowUpRightIcon aria-hidden size={13} weight="bold" className="ml-1 inline align-[-0.0625em]" />
          </p>
        </div>
      </header>

      {list.note ? <p className="mx-5 mt-4 border-t-[1.5px] border-line pt-4 text-base leading-normal font-semibold">{list.note}</p> : null}

      <Section title={`${count(places.length, 'place')}, ${list.ranks ? "with the source's rank" : "in the source's order"}`}>
        {places.length ? (
          <ol role="list" className="divide-y-[1.5px] divide-line">
            {places.map(({ place, rank }) => (
              <li key={place.id}>
                <PlaceRow place={place} now={now} rank={rank} />
              </li>
            ))}
          </ol>
        ) : (
          <p className="py-3.5 text-base font-semibold">This list has no places yet.</p>
        )}
      </Section>
    </article>
  )
}
