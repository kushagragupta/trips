'use client'
import Link from 'next/link'
import { MEDIUM } from './item-row'
import { PILL } from './pill'

/**
 * What the app shows, with no signal, for a page it does not hold: one not fetched for offline use yet, or an address
 * it never had. Said as one tide-table line. It stands at the address that was asked for, so Try again asks again.
 */
export function OfflineScreen() {
  return (
    <div className="grid grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5 px-5 pt-[1.125rem]">
      <div>
        <p className={`mb-1 ${MEDIUM}`}>No signal</p>
        <p className="text-[0.78125rem] leading-[1.3] font-bold">page not saved</p>
      </div>
      <div>
        <h1 className="font-display text-[2.25rem] leading-none font-extrabold text-balance">This page is not on this phone yet</h1>
        <p className="mt-1.5 text-sm leading-normal font-semibold">
          It was not saved for offline use before the signal went, or the address is not in the guide. Everything already saved still works.
        </p>
      </div>
      <div className="col-span-2 mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-2">
        <button type="button" className={`${PILL.lg} ${PILL.go}`} onClick={() => window.location.reload()}>
          Try again
        </button>
        <Link href="/goa/" className={`${PILL.sm} ${PILL.line}`}>
          Next up
        </Link>
        <Link href="/goa/explore/" className={`${PILL.sm} ${PILL.line}`}>
          Explore
        </Link>
        <Link href="/goa/saved/" className={`${PILL.sm} ${PILL.line}`}>
          Saved
        </Link>
      </div>
    </div>
  )
}
