'use client'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import { ArrowUpRightIcon, CheckIcon, CopyIcon } from '@phosphor-icons/react'
import { eventsOn, getArea, getEvent, getPlace } from '@/lib/data'
import { CATEGORY_LABEL, TIER_LABEL } from '@/lib/labels'
import { cabApps, cabText } from '@/lib/links'
import type { Guide } from '@/lib/schema'
import { fmtDay } from '@/lib/time'
import { FigureLine, count } from './browse-parts'
import { BackButton, Section, Unconfirmed } from './detail-parts'
import { MEDIUM } from './item-row'
import { Line } from './place-row'
import { Notices } from './notices'
import { PILL } from './pill'

/**
 * Where a Cab tap came from (`?to=` a place or event id): the place, or an event's venue, with its area, ready to paste
 * into a cab app. Nothing when the guide is opened on its own.
 */
function Destination({ guide }: { guide: Guide }) {
  const id = useSearchParams().get('to')
  const [said, setSaid] = useState('')
  const item = id ? (getPlace(id) ?? getEvent(id)) : undefined
  if (!item) return null
  const text = cabText(item)
  // Read on the phone, so each is offered its own store. The block is only drawn in the browser (it reads the address).
  const apps = cabApps(guide, typeof navigator === 'undefined' ? '' : navigator.userAgent)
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
      {apps.length ? (
        <ul role="list" aria-label="Cab apps" className="mt-3 flex flex-wrap gap-x-1.5 gap-y-2">
          {apps.map(app => (
            <li key={app.url}>
              <a href={app.url} target="_blank" rel="noopener noreferrer" className={`${PILL.sm} ${PILL.line} gap-1`}>
                {app.label}
                <ArrowUpRightIcon aria-hidden size={13} weight="bold" />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

/** The places and trip days the guide is about, as lines that open them: the way from reading to doing. */
function InApp({ guide }: { guide: Guide }) {
  const places = (guide.related ?? []).map(getPlace).filter(p => !!p)
  const days = guide.relatedDays ?? []
  if (!places.length && !days.length) return null
  return (
    <Section title="In the app">
      <ul role="list" className="divide-y-[1.5px] divide-line border-b-[1.5px] border-line">
        {days.map(day => {
          const [weekday, date, month] = fmtDay(day).split(' ')
          return (
            <li key={day}>
              <FigureLine figure={Number(date)} unit={`${weekday}, ${month}`} href={`/goa/day/${day}/`} title={`Plan ${fmtDay(day)}`} line={`${count(eventsOn(day).length, 'event')} listed, and what is good that day`} />
            </li>
          )
        })}
        {places.map(place => (
          <li key={place.id}>
            <Line
              id={place.id}
              href={`/goa/place/${place.id}/`}
              title={place.name}
              left={<p className={MEDIUM}>{TIER_LABEL[place.tier]}</p>}
              where={[place.locality ?? getArea(place.area)?.name, CATEGORY_LABEL[place.category]].filter(Boolean).join(', ')}
            />
          </li>
        ))}
      </ul>
    </Section>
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
        <Destination guide={guide} />
      </Suspense>

      <InApp guide={guide} />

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
                  // Underlined text, not a pill: a source's name runs to two lines, and a pill would cut it off.
                  <a
                    href={step.link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative mt-2 inline-block text-sm leading-[1.35] font-bold underline underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-[0.8125rem]"
                  >
                    {step.link.label}
                    <ArrowUpRightIcon aria-hidden size={13} weight="bold" className="ml-1 inline align-[-0.0625em]" />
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
