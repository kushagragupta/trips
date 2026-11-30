'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import type { ReactNode } from 'react'
import { CaretDownIcon } from '@phosphor-icons/react'
import { applyFilters, byRank, type Filters } from '@/lib/browse'
import { AREAS, META, placesIn } from '@/lib/data'
import { CATEGORY_LABEL, TIER_LABEL } from '@/lib/labels'
import type { Category } from '@/lib/schema'
import { phase } from '@/lib/time'
import { useClock } from '@/lib/use-now'
import { BrowseHeader, count, setQuery } from './browse-parts'
import { PILL } from './pill'
import { PlaceRow } from './place-row'

const REGIONS = [['north', 'North Goa'], ['central', 'Central Goa'], ['south', 'South Goa']] as const
const NO_FILTERS = { area: null, open: null, price: null, tier: null }

/**
 * A native select in the pill shape, filled when it narrows the list. Native, so 39 areas open as the phone's own picker.
 * The text is 16 pixels because iOS zooms the page on a smaller control.
 */
function Select({ label, value, onChange, className = '', children }: { label: string; value: string; onChange(value: string): void; className?: string; children: ReactNode }) {
  return (
    <span className={`relative block ${className}`}>
      <select
        aria-label={label}
        value={value}
        onChange={e => onChange(e.target.value)}
        className={`block h-11 w-full cursor-pointer appearance-none truncate rounded-full border-[1.5px] border-ink pr-9 pl-4 text-base font-semibold [&_optgroup]:bg-raised [&_optgroup]:text-ink [&_option]:bg-raised [&_option]:text-ink ${
          value ? 'bg-ink text-ground' : 'bg-transparent hover:bg-ink/5 active:bg-ink/10'
        }`}
      >
        {children}
      </select>
      <CaretDownIcon aria-hidden size={14} weight="bold" className={`pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 ${value ? 'text-ground' : ''}`} />
    </span>
  )
}

/** One category: its places, most worth doing first, narrowed by filters that live in the address. */
export function CategoryScreen({ category }: { category: Category }) {
  const params = useSearchParams()
  const now = useClock()
  const all = placesIn(category).sort(byRank)
  const areas = AREAS.filter(a => all.some(p => p.area === a.id))
  // Whether a place is open is a fact about this minute, so that filter is only applied, and only offered, during the trip.
  const during = !!now && phase(now, META) === 'during'
  // Until the clock arrives its place is kept, so the controls do not shift on the days the app is used most.
  const offerOpen = !now || during

  // A value the address should not hold (an area with nothing in it, a level that does not exist) is ignored.
  const filters: Filters = {
    area: areas.find(a => a.id === params.get('area'))?.id,
    openNow: during && params.get('open') === '1',
    maxPrice: ([1, 2, 3] as const).find(n => String(n) === params.get('price')),
    maxTier: ([1, 2] as const).find(n => String(n) === params.get('tier')),
  }
  const filtered = !!(filters.area || filters.openNow || filters.maxPrice || filters.maxTier)
  const shown = applyFilters(all, filters, now ?? new Date(0)) // without a clock nothing is filtered by it
  const clear = (size: 'sm' | 'lg') => (
    <button type="button" className={`${PILL[size]} ${PILL.line}`} onClick={() => setQuery(NO_FILTERS)}>
      Clear filters
    </button>
  )

  if (!all.length) {
    return (
      <>
        <BrowseHeader title={CATEGORY_LABEL[category]} back />
        <div className="mx-5 py-6">
          <p className="text-base font-semibold">Nothing is listed here yet.</p>
          <Link href="/goa/explore/" className={`${PILL.lg} ${PILL.line} mt-3`}>
            Open Explore
          </Link>
        </div>
      </>
    )
  }

  return (
    <>
      <BrowseHeader title={CATEGORY_LABEL[category]} back />

      <div role="group" aria-label="Filters" className="mx-5 mt-4 grid grid-cols-2 gap-2">
        <Select label="Area" value={filters.area ?? ''} onChange={area => setQuery({ area })} className={offerOpen ? '' : 'col-span-2'}>
          <option value="">All areas</option>
          {REGIONS.map(([region, label]) => {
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
          })}
        </Select>
        {offerOpen ? (
          <button
            type="button"
            disabled={!during}
            aria-pressed={!!filters.openNow}
            // The pill at the selects' height and type size, so the four controls read as one set.
            className={`inline-flex h-11 items-center justify-center rounded-full border-[1.5px] px-4 text-base font-semibold whitespace-nowrap ${filters.openNow ? PILL.on : PILL.line}`}
            onClick={() => setQuery({ open: filters.openNow ? null : '1' })}
          >
            Open now
          </button>
        ) : null}
        <Select label="Price" value={String(filters.maxPrice ?? '')} onChange={price => setQuery({ price })}>
          <option value="">Any price</option>
          <option value="1">₹</option>
          <option value="2">Up to ₹₹</option>
          <option value="3">Up to ₹₹₹</option>
        </Select>
        <Select label="Tier" value={String(filters.maxTier ?? '')} onChange={tier => setQuery({ tier })}>
          <option value="">Any tier</option>
          <option value="1">{TIER_LABEL[1]}</option>
          <option value="2">{TIER_LABEL[2]} and up</option>
        </Select>
      </div>

      <section className="mx-5 mt-5">
        <div className="flex min-h-11 items-end justify-between gap-3 border-b-[1.5px] border-ink pb-2">
          <h2 aria-live="polite" className="text-sm font-bold">
            {filtered ? `${shown.length} of ${count(all.length, 'place')}` : count(all.length, 'place')}
          </h2>
          {/* Offered once: beside the count while there are rows, and in their place when there are none. */}
          {filtered && shown.length ? clear('sm') : null}
        </div>
        {shown.length ? (
          <ul role="list" className="divide-y-[1.5px] divide-line">
            {shown.map(place => (
              <li key={place.id}>
                <PlaceRow place={place} now={now} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-6">
            <p className="mb-3 text-base font-semibold">No places match these filters.</p>
            {clear('lg')}
          </div>
        )}
      </section>
    </>
  )
}
