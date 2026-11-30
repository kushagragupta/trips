import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/ssr'
import type { Guide } from '@/lib/schema'
import { fmtDay } from '@/lib/time'
import { BackButton, Unconfirmed } from './detail-parts'
import { Notices } from './notices'
import { PILL } from './pill'

/** One how-to guide: what it covers, its steps in order with their links, and when it was last checked. */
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
