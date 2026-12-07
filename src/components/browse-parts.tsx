'use client'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Area, Guide } from '@/lib/schema'
import { BackButton } from './detail-parts'
import { Notices } from './notices'
import { PILL } from './pill'

/** "1 place", "2 places". */
export const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`

/**
 * Writes query values into the address without a navigation: Next hands them on to useSearchParams, and no request
 * is made, so a filter also works offline. A null or empty value removes its key.
 */
export function setQuery(changes: Record<string, string | null>) {
  const params = new URLSearchParams(window.location.search)
  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, value)
    else params.delete(key)
  }
  const search = params.toString() && `?${params}`
  if (search === window.location.search) return
  try {
    window.history.replaceState(null, '', search || window.location.pathname)
  } catch {
    // Safari refuses more than 100 history writes in 30 seconds. The screen is already right; only the address lags.
  }
}

/** The top of a browsing screen: the notices, the way back for a screen under Explore, the title and one line under it. */
export function BrowseHeader({ title, line, back }: { title: string; line?: ReactNode; back?: boolean }) {
  return (
    <>
      <Notices />
      {back ? (
        <div className="px-5 pt-2.5">
          <BackButton to="/goa/explore/" />
        </div>
      ) : null}
      <header className={`px-5 ${back ? 'pt-4' : 'pt-[1.125rem]'}`}>
        <h1 className="font-display text-[2.625rem] leading-none font-extrabold text-balance">{title}</h1>
        {line ? <p className="mt-1 text-sm leading-[1.3] font-semibold">{line}</p> : null}
      </header>
    </>
  )
}

/** The shape of rows that have not arrived yet. Hidden from a screen reader: the screen says "Loading" once. */
export function RowSkeletons({ count = 4 }: { count?: number }) {
  return (
    <div aria-hidden className="divide-y-[1.5px] divide-line">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="grid grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5 py-3.5">
          <div className="h-6 w-14 rounded-full bg-ink/10" />
          <div>
            <div className="h-5 w-3/5 rounded-full bg-ink/10" />
            <div className="mt-2.5 h-3.5 rounded-full bg-ink/10" />
            <div className="mt-2 h-3.5 w-2/3 rounded-full bg-ink/10" />
            <div className="mt-3 h-9 w-16 rounded-full border-[1.5px] border-line" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** What a browsing screen shows until the browser can read its address: its title, and the shape of what follows. */
export function BrowseLoading({ title, back }: { title: string; back?: boolean }) {
  return (
    <>
      <BrowseHeader title={title} back={back} />
      <div aria-busy="true" className="mx-5 mt-4">
        <p role="status" className="sr-only">
          Loading
        </p>
        <div aria-hidden className="h-11 rounded-full border-[1.5px] border-line" />
        <div className="mt-3">
          <RowSkeletons />
        </div>
      </div>
    </>
  )
}

/** A line led by a count in the condensed face: a list and how far through it the visitor is, a guide and its steps. */
export function FigureLine({ figure, unit, href, title, line }: { figure: number; unit: string; href: string; title: string; line?: ReactNode }) {
  return (
    <div className="grid grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5 py-3.5">
      <p className="text-[0.78125rem] leading-[1.3] font-bold">
        <span className="mb-1 block font-display text-[1.875rem] leading-none font-extrabold tabular-nums">{figure}</span> {unit}
      </p>
      <div>
        <h3 className="text-[1.1875rem] leading-[1.2] font-bold text-balance">
          <Link href={href} className="relative block underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3 hover:underline">
            {title}
          </Link>
        </h3>
        {/* Two lines at most: a guide's summary runs to eight, and is read in full at the top of the guide. */}
        {line ? <p className="mt-1 line-clamp-2 text-sm leading-[1.35] font-semibold">{line}</p> : null}
      </div>
    </div>
  )
}

/** A guide as a count-led line: how many steps, its title, and the start of what it covers. */
export function GuideLine({ guide }: { guide: Guide }) {
  const n = guide.steps.length
  return <FigureLine figure={n} unit={n === 1 ? 'step' : 'steps'} href={`/goa/guides/${guide.id}/`} title={guide.title} line={guide.summary} />
}

/** What a screen says when it has nothing to list: why, and the way to Explore, where there is always something. */
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="mx-5 py-6">
      <p className="text-base font-semibold">{children}</p>
      <Link href="/goa/explore/" className={`${PILL.lg} ${PILL.line} mt-3`}>
        Open Explore
      </Link>
    </div>
  )
}

const REGIONS = [['north', 'North Goa'], ['central', 'Central Goa'], ['south', 'South Goa']] as const

/** Areas as the options of a select, under their region and in north-to-south order. */
export function AreaOptions({ areas }: { areas: Area[] }) {
  return REGIONS.map(([region, label]) => {
    const inRegion = areas.filter(a => a.region === region)
    return inRegion.length ? (
      <optgroup key={region} label={label}>
        {inRegion.map(a => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </optgroup>
    ) : null
  })
}
