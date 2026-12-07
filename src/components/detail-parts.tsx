'use client'
import { useRouter } from 'next/navigation'
import { useId, type ReactNode } from 'react'
import { ArrowLeftIcon, WarningIcon } from '@phosphor-icons/react'
import { haversineKm, travelMin } from '@/lib/geo'
import { SOURCE_LABEL, WHERE_LABEL } from '@/lib/labels'
import type { GoaEvent, Mention, Place } from '@/lib/schema'
import type { ItemState } from '@/lib/store'
import { fmtDay } from '@/lib/time'
import { useClock, useWhere } from '@/lib/use-now'
import { useStore } from '@/lib/use-store'
import { WhenColumn, type Row } from './item-row'
import { Notices } from './notices'
import { PILL } from './pill'
import { Chip } from './source-chips'

type Item = Place | GoaEvent
type Detail = { now: Date | null; mine: ItemState; row: Row }

/** What a detail page knows about this minute: the clock, the visitor's state for the item, and the ride to it. */
export function useDetail(item: Item): Detail {
  const state = useStore()
  const now = useClock()
  // Location is never asked for here. It is used when it was granted on the Now screen.
  const where = useWhere(state, now, 0)
  return {
    now,
    mine: state.items[item.id] ?? {},
    row: {
      id: item.id,
      kind: 'name' in item ? 'place' : 'event',
      travelMin: travelMin(haversineKm(where.pos, item)),
      from: where.source === 'gps' ? undefined : WHERE_LABEL[where.source],
    },
  }
}

type Entries = { currentEntry: NavigationHistoryEntry | null; entries(): NavigationHistoryEntry[] }

/**
 * True when the history entry before this one is a page of the app, so going back stays in it. The Navigation API
 * lists this tab's own entries, and a reload (as a phone does on the way back from a ticket page) keeps them.
 * ponytail: without it, the page the tab loaded is compared, which after a reload is this one, so Back leads to `to`.
 */
function cameFromApp() {
  const navigation = (window as { navigation?: Entries }).navigation
  if (navigation?.currentEntry) {
    const before = navigation.entries()[navigation.currentEntry.index - 1]
    const app = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/goa/`
    return !!before && (before.url === null || new URL(before.url).pathname.startsWith(app)) // a null url is this site's, hidden
  }
  const path = (url: string) => new URL(url, location.href).pathname.replace(/\/$/, '')
  const first = performance.getEntriesByType('navigation')[0]?.name
  return !!first && path(first) !== path(location.href)
}

/** Back to the screen the visitor came from. Opened from a shared link there is nothing in the app to go back to, so it leads to `to`. */
export function BackButton({ to = '/goa/' }: { to?: string }) {
  const router = useRouter()
  return (
    <button
      type="button"
      className={`${PILL.sm} ${PILL.line} gap-1.5 pl-2.5`}
      onClick={() => (cameFromApp() ? router.back() : router.push(to))}
    >
      <ArrowLeftIcon aria-hidden size={15} weight="bold" />
      Back
    </button>
  )
}

/** The page top: the item as one tide-table line, when on the left and its name on the right. */
export function DetailHeader({ item, title, now, mine, row, children }: Detail & { item: Item; title: string; children: ReactNode }) {
  // Red is for a time that can be acted on: not one that is over, called off, or only rumoured.
  const off = !!mine.done || ('status' in item && (item.status === 'cancelled' || item.status === 'rumoured'))
  return (
    <>
      <Notices />
      <div className="px-5 pt-2.5">
        <BackButton />
      </div>
      <header className="grid min-h-[4.75rem] grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5 px-5 pt-4">
        {now ? (
          <WhenColumn row={row} item={item} mine={mine} now={now} lead={!off} />
        ) : (
          <div role="status">
            <span className="sr-only">Loading</span>
            <div className="h-9 w-16 rounded-full bg-ink/10" />
          </div>
        )}
        <div>
          <h1 className="font-display text-[2.25rem] leading-none font-extrabold text-balance">{title}</h1>
          {children}
        </div>
      </header>
    </>
  )
}

/** The lines under a detail title. */
export const META_LINE = 'mt-1.5 text-sm leading-[1.35] font-semibold'

/** A titled stretch of a screen. The section takes its heading as its name. The title may be a link to what it names. */
export function Section({ title, children }: { title: ReactNode; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="mx-5 mt-7">
      <h2 id={id} className="border-b-[1.5px] border-ink pb-2 text-sm font-bold">
        {title}
      </h2>
      {children}
    </section>
  )
}

const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')

/** Where the claims came from, when the facts were last checked, and which of them could not be confirmed. */
export function Sources({ mentions, verified }: { mentions: Mention[]; verified: Place['verified'] }) {
  return (
    <Section title="Sources">
      {mentions.length ? (
        <ul className="divide-y-[1.5px] divide-line border-b-[1.5px] border-line">
          {mentions.map((m, i) => (
            <li key={i} className="grid grid-cols-[5.75rem_minmax(0,1fr)] items-center gap-x-2.5 py-3">
              <span>
                <Chip href={m.url}>{SOURCE_LABEL[m.source]}</Chip>
              </span>
              <span className="text-sm leading-normal font-semibold">{m.note ?? host(m.url)}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="pt-3 text-sm leading-normal font-semibold">
        {mentions.length ? null : 'No mentions recorded. '}
        Facts checked {fmtDay(verified.on)}
      </p>
      <Unconfirmed verified={verified} />
    </Section>
  )
}

/** Which facts could not be confirmed. Nothing when all of them were. */
export function Unconfirmed({ verified }: { verified: Place['verified'] }) {
  return verified.unconfirmed.length ? (
    <p className="mt-1 flex gap-1.5 text-sm leading-normal font-bold">
      <WarningIcon aria-hidden size={17} weight="fill" className="mt-0.5 shrink-0 text-go" />
      Not confirmed: {verified.unconfirmed.join(', ')}
    </p>
  ) : null
}
