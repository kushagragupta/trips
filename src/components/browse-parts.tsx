'use client'
import type { ReactNode } from 'react'
import { BackButton } from './detail-parts'
import { Notices } from './notices'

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
