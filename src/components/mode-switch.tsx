import { useId, type ReactNode } from 'react'
import type { Mode } from '@/lib/now'

type Option<T> = readonly [value: T, label: string, note?: ReactNode]

/**
 * A switch between a few choices, drawn as one pill. Native radios, so arrow keys move the choice.
 * A `note` (a count, say) sits after its label and is read as the radio's description, so the radio keeps its plain name.
 */
export function Segmented<T extends string>({ label, name, options, value, onChange }: { label: string; name: string; options: readonly Option<T>[]; value: T; onChange(value: T): void }) {
  const id = useId()
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex overflow-hidden rounded-full border-[1.5px] border-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
    >
      {options.map(([option, text, note]) => (
        <label
          key={option}
          className="group relative flex h-11 flex-auto items-center justify-center gap-1.5 px-2 text-sm font-semibold whitespace-nowrap hover:bg-ink/5 active:bg-ink/10 has-checked:bg-ink has-checked:text-ground"
        >
          <input
            type="radio"
            name={name}
            value={option}
            aria-label={note === undefined ? undefined : text}
            aria-describedby={note === undefined ? undefined : `${id}${option}`}
            // Unseen but the size of its segment, so a tap, a screen reader's focus box and a test's click all land on the radio itself.
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            checked={value === option}
            onChange={() => onChange(option)}
          />
          {text}
          {note === undefined ? null : (
            <span
              id={`${id}${option}`}
              className="flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-ink/10 px-1 text-[0.78125rem] leading-none font-bold tabular-nums group-has-checked:bg-ground/20"
            >
              {note}
            </span>
          )}
        </label>
      ))}
    </div>
  )
}

const MODES: Option<Mode>[] = [['now', 'For now'], ['near', 'Near me'], ['tonight', 'Tonight'], ['tomorrow', 'Tomorrow']]

/** The four-way switch over the rows on Now. */
export function ModeSwitch({ value, onChange }: { value: Mode; onChange(m: Mode): void }) {
  return <Segmented label="Show" name="show" options={MODES} value={value} onChange={onChange} />
}
