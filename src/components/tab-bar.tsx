'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookmarkSimpleIcon, CompassIcon, MapTrifoldIcon, SuitcaseRollingIcon, SunHorizonIcon } from '@phosphor-icons/react'

const TABS = [
  { href: '/goa/', label: 'Now', Icon: SunHorizonIcon },
  { href: '/goa/explore/', label: 'Explore', Icon: CompassIcon },
  { href: '/goa/map/', label: 'Map', Icon: MapTrifoldIcon },
  { href: '/goa/saved/', label: 'Saved', Icon: BookmarkSimpleIcon },
  { href: '/goa/trip/', label: 'Trip', Icon: SuitcaseRollingIcon },
]

const bare = (path: string) => path.replace(/\/+$/, '')

export function TabBar() {
  const path = bare(usePathname())
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 border-t-[1.5px] border-line bg-raised pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex h-16 max-w-lg">
        {TABS.map(({ href, label, Icon }) => {
          const base = bare(href)
          // Now is current only on /goa itself; the others also on the pages beneath them.
          const current = path === base || (base !== '/goa' && path.startsWith(`${base}/`))
          return (
            <Link
              key={href}
              href={href}
              aria-current={current ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-[0.8125rem] -outline-offset-2 hover:bg-ink/5 active:bg-ink/10 ${
                current ? 'font-bold shadow-[inset_0_3px_0_var(--go)]' : 'font-semibold'
              }`}
            >
              <Icon aria-hidden size={22} weight={current ? 'fill' : 'regular'} />
              {label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
