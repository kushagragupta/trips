'use client'
import { useEffect, useRef } from 'react'
import { fmtDay } from '@/lib/time'
import { count } from './browse-parts'

const SMALL = 'text-[0.78125rem] leading-[1.3] font-bold'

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

  // Bring the chosen day to the middle. Only the strip is moved: scrollIntoView would also scroll the page down to it.
  useEffect(() => {
    const el = strip.current
    const cell = el?.querySelector<HTMLElement>('label:has(:checked)')
    if (el && cell) el.scrollLeft = cell.offsetLeft - (el.clientWidth - cell.offsetWidth) / 2
  }, [value])

  return (
    <div
      ref={strip}
      role="radiogroup"
      aria-label="Day"
      className="relative -mx-5 flex gap-1 overflow-x-auto px-5 py-3 [scrollbar-color:var(--line)_transparent] [scrollbar-width:thin]"
    >
      {days.map(day => {
        const [dow, num] = fmtDay(day).split(' ')
        const n = counts[day] ?? 0
        return (
          <label
            key={day}
            className="group relative flex w-[3.25rem] shrink-0 cursor-pointer flex-col items-center rounded-full pt-2.5 pb-2 hover:bg-ink/5 active:bg-ink/10 has-checked:bg-ink has-checked:text-ground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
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
            <span aria-hidden className={SMALL}>
              {day === today ? 'Today' : dow}
            </span>
            <span aria-hidden className="font-display text-[1.75rem] leading-none font-extrabold tabular-nums">
              {num}
            </span>
            {/* The count sits in the chip the sources use. A day with nothing on keeps the space, so the numbers stay on one line. */}
            <span
              aria-hidden
              className={`mt-1 flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full px-1 text-[0.78125rem] leading-none font-bold tabular-nums ${
                n ? 'bg-ink/10 group-has-checked:bg-ground/20' : ''
              }`}
            >
              {n || null}
            </span>
          </label>
        )
      })}
    </div>
  )
}
