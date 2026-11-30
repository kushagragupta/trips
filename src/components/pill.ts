const BASE = 'relative inline-flex shrink-0 items-center justify-center rounded-full border-[1.5px] font-semibold whitespace-nowrap'

/** The one button shape. `sm` is 36 pixels tall to the eye and 44 to the finger. */
export const PILL = {
  lg: `${BASE} h-11 px-4 text-sm`,
  sm: `${BASE} h-9 px-3 text-[0.84375rem] after:absolute after:inset-x-0 after:-inset-y-1`,
  line: 'border-ink hover:bg-ink/5 active:bg-ink/10',
  on: 'border-ink bg-ink text-ground',
  go: 'border-go bg-go text-on-go hover:brightness-95 active:brightness-90',
}
