import type { Mode } from '@/lib/now'

const OPTIONS: [Mode, string][] = [['now', 'For now'], ['near', 'Near me'], ['tonight', 'Tonight'], ['tomorrow', 'Tomorrow']]

/** The four-way switch over the rows. Native radios, so arrow keys move the choice. */
export function ModeSwitch({ value, onChange }: { value: Mode; onChange(m: Mode): void }) {
  return (
    <div
      role="radiogroup"
      aria-label="Show"
      className="flex overflow-hidden rounded-full border-[1.5px] border-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
    >
      {OPTIONS.map(([mode, label]) => (
        <label
          key={mode}
          className="flex h-11 flex-auto cursor-pointer items-center justify-center px-2 text-sm font-semibold whitespace-nowrap hover:bg-ink/5 active:bg-ink/10 has-checked:bg-ink has-checked:text-ground"
        >
          <input type="radio" name="show" value={mode} className="sr-only" checked={value === mode} onChange={() => onChange(mode)} />
          {label}
        </label>
      ))}
    </div>
  )
}
