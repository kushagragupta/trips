import type { Metadata } from 'next'
import Link from 'next/link'
import { PILL } from '@/components/pill'
import { ThemeSync } from '@/components/theme-sync'

export const metadata: Metadata = { title: 'Page not found' }

/** An address the app does not have: said as one tide-table line, with the ways back in. */
export default function NotFound() {
  return (
    <>
      <ThemeSync />
      <main className="mx-auto grid max-w-lg grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5 px-5 pt-[calc(env(safe-area-inset-top)+1.125rem)]">
        <div>
          <p className="mb-1 font-display text-[2.5rem] leading-[0.95] font-extrabold">404</p>
          <p className="text-[0.78125rem] leading-[1.3] font-bold">no such page</p>
        </div>
        <div>
          <h1 className="font-display text-[2.25rem] leading-none font-extrabold text-balance">This page is not in the guide</h1>
          <p className="mt-1.5 text-sm leading-normal font-semibold">The address may be mistyped, or the place or event has been taken out.</p>
        </div>
        <div className="col-span-2 mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-2">
          <Link href="/goa/" className={`${PILL.lg} ${PILL.go}`}>
            Go to Next up
          </Link>
          <Link href="/goa/explore/" className={`${PILL.sm} ${PILL.line}`}>
            Explore
          </Link>
          <Link href="/goa/saved/" className={`${PILL.sm} ${PILL.line}`}>
            Saved
          </Link>
        </div>
      </main>
    </>
  )
}
