'use client'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import { ArrowUpRightIcon, CheckIcon, CopyIcon } from '@phosphor-icons/react'
import { getArea, getEvent, getPlace, venueArea } from '@/lib/data'
import type { Guide } from '@/lib/schema'
import { fmtDay } from '@/lib/time'
import { BackButton, Unconfirmed } from './detail-parts'
import { Notices } from './notices'
import { PILL } from './pill'

/**
 * Where a Cab tap came from (`?to=` a place or event id): the place, or an event's venue, with its area, ready to paste
 * into a cab app. Nothing when the guide is opened on its own.
 */
function Destination() {
  const id = useSearchParams().get('to')
  const [said, setSaid] = useState('')
  const item = id ? (getPlace(id) ?? getEvent(id)) : undefined
  if (!item) return null
  const text = ('name' in item ? [item.name, getArea(item.area)?.name] : [item.venueName, venueArea(item)]).filter(Boolean).join(', ')
  const copy = () =>
    // The clipboard is missing outside https, and a browser may refuse it: then the name is selected whole by a long press.
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(text))
      .then(
        () => setSaid('Copied. Paste it into the cab app.'),
        () => setSaid('Press and hold the name to copy it.'),
      )

  return (
    <div className="mx-5 mt-4">
      <div className="flex items-center gap-3">
        <p className="min-w-0 flex-1 text-base leading-[1.35] font-semibold">
          Going to <span className="font-bold select-all">{text}</span>
        </p>
        <button type="button" className={`${PILL.sm} ${said.startsWith('Copied') ? PILL.on : PILL.line} gap-1`} onClick={copy}>
          {said.startsWith('Copied') ? <CheckIcon aria-hidden size={15} weight="bold" /> : <CopyIcon aria-hidden size={15} weight="bold" />}
          Copy name
        </button>
      </div>
      <p role="status" className="text-[0.8125rem] leading-[1.3] font-bold not-empty:mt-1.5">
        {said}
      </p>
    </div>
  )
}

/** One how-to guide: what it covers, the destination a Cab tap brought, its steps in order with their links, and when it was last checked. */
export function GuideScreen({ guide }: { guide: Guide }) {
  return (
    <article>
      <Notices />
      <div className="px-5 pt-2.5">
        <BackButton to="/goa/trip/" />
      </div>
      <header className="px-5 pt-4">
        <h1 className="font-display text-[2.25rem] leading-none font-extrabold text-balance">{guide.title}</h1>
        <p className="mt-2 text-base leading-normal font-semibold">{guide.summary}</p>
      </header>

      {/* The destination is read from the address, so the exported page is drawn without it and the browser adds it. */}
      <Suspense fallback={null}>
        <Destination />
      </Suspense>

      {guide.steps.length ? (
        <ol role="list" className="mx-5 mt-5 divide-y-[1.5px] divide-line border-y-[1.5px] border-line">
          {guide.steps.map((step, i) => (
            // A narrower figure column than a row's: here the text is read, not scanned.
            <li key={i} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-1.5 py-3.5">
              {/* The list already counts its items aloud. */}
              <span aria-hidden className="font-display text-[1.875rem] leading-none font-extrabold tabular-nums">
                {i + 1}
              </span>
              <div>
                <p className="text-base leading-normal font-semibold">{step.text}</p>
                {step.link ? (
                  <a href={step.link.url} target="_blank" rel="noopener noreferrer" className={`${PILL.sm} ${PILL.line} mt-2.5 max-w-full gap-1`}>
                    <span className="truncate">{step.link.label}</span>
                    <ArrowUpRightIcon aria-hidden size={13} weight="bold" className="shrink-0" />
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mx-5 mt-5 border-t-[1.5px] border-line pt-3.5 text-base font-semibold">This guide has no steps yet.</p>
      )}

      <div className="mx-5 mt-3.5">
        <p className="text-sm leading-normal font-semibold">Checked {fmtDay(guide.verified.on)}</p>
        <Unconfirmed verified={guide.verified} />
      </div>
    </article>
  )
}
