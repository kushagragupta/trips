'use client'
import Link from 'next/link'
import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import { fmtDay } from '@/lib/time'
import { count } from './browse-parts'

const SMALL = 'text-[0.78125rem] leading-[1.3] font-bold'
const CELL = 'group relative flex shrink-0 cursor-pointer flex-col items-center rounded-full pt-2.5 pb-2'
/** A day's cell as a link or a button, filled with ink when `data-on` marks it as the chosen day. */
export const DAY_CELL = `${CELL} not-data-on:hover:bg-ink/5 not-data-on:active:bg-ink/10 data-on:bg-ink data-on:text-ground`

/**
 * What a day's cell shows wherever a day is picked: its weekday, its number in the condensed face, and a count in the
 * chip the sources use. `today` is named in place of its weekday. With `note` the chip is the cell's description, read
 * as "2 planned": the cell itself keeps the plain date as its name.
 */
export function DayFace({ day, n, today, note }: { day: string; n: number; today?: string; note?: { id: string; unit: string } }) {
  const [dow, num] = fmtDay(day).split(' ')
  return (
    <>
      <span aria-hidden className={SMALL}>
        {day === today ? 'Today' : dow}
      </span>
      <span aria-hidden className="font-display text-[1.75rem] leading-none font-extrabold tabular-nums">
        {num}
      </span>
      {/* A day with nothing keeps the chip's space, so the numbers stay on one line. */}
      <span
        id={note?.id}
        aria-hidden={note ? undefined : true}
        className={`mt-1 flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full px-1 text-[0.78125rem] leading-none font-bold tabular-nums ${
          n ? 'bg-ink/10 group-has-checked:bg-ground/20 group-data-on:bg-ground/20' : ''
        }`}
      >
        {note && day === today ? <span className="sr-only">Today, </span> : null}
        {n || null}
        {note ? <span className="sr-only">{n ? ` ${note.unit}` : `nothing ${note.unit}`}</span> : null}
      </span>
    </>
  )
}

/** Brings the chosen day to the middle of its strip. Only the strip is moved: scrollIntoView would also scroll the page down to it. */
function centre(strip: HTMLElement | null, chosen: string) {
  const cell = strip?.querySelector<HTMLElement>(chosen)
  if (strip && cell) strip.scrollLeft = cell.offsetLeft - (strip.clientWidth - cell.offsetWidth) / 2
}

const STRIP = 'relative -mx-5 flex gap-1 overflow-x-auto px-5 py-3 [scrollbar-color:var(--line)_transparent] [scrollbar-width:thin]'

/**
 * The trip as one row of days, each with its number and how many events it holds.
 * Native radios, so arrow keys move the choice and the chosen day is announced. `today` is named in place of its weekday.
 */
export function DateStrip({
  days,
  counts,
  value,
  onChange,
  today,
}: {
  days: string[]
  counts: Record<string, number>
  value: string
  onChange(day: string): void
  today?: string
}) {
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => centre(strip.current, 'label:has(:checked)'), [value])

  return (
    <div ref={strip} role="radiogroup" aria-label="Day" className={STRIP}>
      {days.map(day => {
        const n = counts[day] ?? 0
        return (
          <label
            key={day}
            className={`${CELL} w-[3.25rem] hover:bg-ink/5 active:bg-ink/10 has-checked:bg-ink has-checked:text-ground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink`}
          >
            <input
              type="radio"
              name="day"
              value={day}
              aria-label={`${day === today ? 'Today, ' : ''}${fmtDay(day)}, ${count(n, 'event')}`}
              className="sr-only"
              checked={day === value}
              onChange={() => onChange(day)}
            />
            <DayFace day={day} n={n} today={today} />
          </label>
        )
      })}
    </div>
  )
}

/**
 * The trip's days as links to their day pages, each with how many things are planned for it. The open day is
 * `aria-current="date"`. A tap replaces the page in the history, as a switch does, so Back leaves the planner.
 * `query` is carried to the day picked, so a filter set on one day holds on the next.
 */
export function DayStrip({ days, counts, value, today, query = '' }: { days: string[]; counts: Record<string, number>; value: string; today?: string; query?: string }) {
  const strip = useRef<HTMLElement>(null)
  const id = useId()
  // Before the paint, so a day picked from the strip does not show it jump back to the first day and return.
  useLayoutEffect(() => centre(strip.current, '[aria-current]'), [value])

  return (
    <nav ref={strip} aria-label="Trip days" data-testid="day-strip" className={STRIP}>
      {days.map(day => (
        <Link
          key={day}
          href={`/goa/day/${day}/${query}`}
          replace
          aria-label={fmtDay(day)}
          aria-describedby={`${id}${day}`}
          aria-current={day === value ? 'date' : undefined}
          data-on={day === value ? '' : undefined}
          className={`${DAY_CELL} w-[3.25rem]`}
        >
          <DayFace day={day} n={counts[day] ?? 0} today={today} note={{ id: `${id}${day}`, unit: 'planned' }} />
        </Link>
      ))}
    </nav>
  )
}
