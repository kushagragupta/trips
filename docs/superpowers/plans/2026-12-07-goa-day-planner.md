# Day Planner Implementation Plan

**Goal:** Explore any trip day and assign places and events to a day; Now puts today's plan first.

**Spec:** `docs/superpowers/specs/2026-11-30-goa-trip-app-design.md`, section 13. Read it first; its rules are binding.

**Architecture:** One optional field on the stored item (`day`), one pure module (`src/lib/plan.ts`), a static page per trip day, one sheet for choosing a day. No new dependency, no new storage version.

**Ground rules**

- Read `AGENTS.md`: this Next.js has breaking changes; check `node_modules/next/dist/docs/` before an API you are unsure of. Node v20.10 and vitest 2.1 stay.
- Test first: a failing test for the stated reason, then the code. Never weaken an existing assertion; where this plan changes behaviour an old test pins, change that test deliberately and say so.
- Unit tests read the sample set in `scripts/fixtures/goa` (the `@data` alias in `vitest.config.ts`); e2e specs drive the fixture build. Real data never enters a test.
- Interface work follows `DESIGN.md` under the Impeccable skill; read `/Users/ogkush/.claude/skills/impeccable/reference/craft-floor.md` before the first interface edit. Colours only from tokens in `src/app/globals.css`, icons only from `@phosphor-icons/react`, no em-dashes in visible text, every control at least 44 px to tap, light and dark.
- Stage by explicit path. One commit per task step that leaves the suite green. Do not push.

**Binding names** (the e2e spec depends on them)

| Thing | Name |
|---|---|
| Assign button | `Plan for a day` |
| Day sheet heading | `Which day?` |
| A day in the sheet or strip | `fmtDay(date)`, for example `Sun 27 Dec` |
| Clear the day | `No day` |
| One-tap add on a day page | `Add to this day` |
| Status line after assigning | `Planned for Sun 27 Dec` |
| Change it | `Change day` |
| Day page title (h1) | `fmtDay(date)` |
| Day page sections (h2) | `Your plan`, `Events`, `Good that day` |
| Marker on a Now row | `On your plan` |
| Saved view | `By day` |
| Group for saved items with no day | `No day yet` |
| Test hooks | `data-testid="day-strip"`, `data-testid="plan-row"` |

---

### Task 1: State and the plan module

**Files:** modify `src/lib/store.ts`, `src/lib/store.test.ts`; create `src/lib/plan.ts`, `src/lib/plan.test.ts`.

**Interfaces**

```ts
// store.ts
export type ItemState = { saved?: true; done?: string; booking?: Booking; day?: string }
/** Plan an item for a trip day, or clear the day with null. Planning keeps the item: it also saves it. */
export const setDay: (s: UserState, id: string, day: string | null) => UserState

// plan.ts
export const plannedDay: (mine: ItemState) => string | undefined          // trip day of booking.at, else mine.day
export type Planned = { id: string; kind: 'place' | 'event'; at: number; timed: boolean; mine: ItemState }
/** What is planned or booked for `day`, in the order of spec 13.2. `at` is a timestamp; `timed` is false when it is only a slot's start. */
export function dayPlan(day: string, input: { places: Place[]; events: GoaEvent[]; items: Record<string, ItemState>; meta: Meta }): Planned[]
export type Good = { place: Place; open: 'open' | 'unknown' }
/** Places worth going to on `day`, per slot, ranked as spec 13.2 says. */
export function goodOn(day: string, input: { places: Place[]; items: Record<string, ItemState>; meta: Meta; from: LatLng; category?: Category }): Record<Slot, Good[]>
/** How many items are planned for each day, for the strip. */
export function dayCounts(items: Record<string, ItemState>): Record<string, number>
/** The days an event runs, as trip days inside the window. */
export function eventDays(e: GoaEvent, meta: Meta): string[]
```

**Acceptance criteria**

- [ ] `setDay` sets `day` and `saved`; `setDay(…, null)` removes `day` and leaves `saved`; an item with nothing left is removed from `items` as the other setters do; `migrate` keeps a stored `day`.
- [ ] `plannedDay`: a booking at `2026-12-28T01:00:00+05:30` gives `2026-12-27`; a booking wins over a different `day`; no booking and no day gives `undefined`.
- [ ] `dayPlan` orders a 13:00 booking, an event at 18:00 and a dinner-slot place correctly, puts an untimed breakfast place first, keeps done items, and leaves out items planned for another day.
- [ ] `goodOn` leaves out a place closed on that weekday in that slot, keeps one with `hours: null` as `unknown`, leaves out planned and done items, ranks tier before saved before score, and filters by category.
- [ ] `eventDays` gives two days for an event that starts on one evening and ends the next evening, and one day for a party that ends at 03:00.

**Verify:** `pnpm exec vitest run src/lib/plan.test.ts src/lib/store.test.ts` and `pnpm test`.

---

### Task 2: Now uses the plan

**Files:** modify `src/lib/now.ts`, `src/lib/now.test.ts`, `src/components/item-row.tsx` (the marker only).

- `Ranked` gains `planned?: true`.
- In `rankNow`, with `D` the trip day of the mode's window start: an item whose `plannedDay` is `D` gains 50 points and `planned: true`; an item whose `plannedDay` is another day is left out of the ranked list. Pinned bookings are unchanged.
- A Now row with `planned` shows "On your plan" in the small lines of its when column.

**Acceptance criteria**

- [ ] A tier 2 place planned for today outranks an unplanned tier 1 place in the same slot.
- [ ] A place planned for tomorrow is absent from For now and Tonight today, and present in Tomorrow with `planned`.
- [ ] A booking within 3 hours is still pinned whatever its day says.
- [ ] Every existing `now.test.ts` assertion still passes unchanged.

**Verify:** `pnpm exec vitest run src/lib/now.test.ts`, then `pnpm test`.

---

### Task 3: Choosing a day

**Files:** create `src/components/day-sheet.tsx`; modify `src/components/status-controls.tsx`, `src/components/saved-screen.tsx` (a `Plan for a day` pill on saved rows), `src/lib/labels.ts` if a label is shared.

- `DaySheet` is a native `<dialog>` opened with `showModal()`, heading `Which day?`, one button per allowed day (`fmtDay`), the planned-count of each day beside it, the current day marked with `aria-pressed`, and `No day` when one is set. For an event, the allowed days are `eventDays`; with one allowed day the button on the page reads `Plan for Sun 27 Dec` and sets it in one tap, with no sheet.
- `StatusControls` shows `Plan for a day`, or `Planned for Sun 27 Dec` with `Change day`. With a booking it shows `On your plan for Sun 27 Dec` and no day control: the booking decides.
- Focus returns as the booking sheet's does (`refocus` in `status-controls.tsx`).

**Acceptance criteria**

- [ ] On a place page: `Plan for a day`, pick `Sun 27 Dec`, the page says `Planned for Sun 27 Dec` and the item is saved.
- [ ] `Change day` then `No day` returns the button and keeps the item saved.
- [ ] A one-day event sets its day in one tap.
- [ ] A booked item shows its booking's day and no day control.

---

### Task 4: Day pages

**Files:** create `src/app/goa/day/[date]/page.tsx`, `src/components/day-screen.tsx`; modify `src/components/date-strip.tsx` only if its props cannot serve; `src/components/explore-screen.tsx`, `src/components/now-screen.tsx`, `src/components/saved-screen.tsx` for the entry points and the `By day` view.

- `generateStaticParams` gives the 15 days of `META.window`; `dynamicParams = false`.
- Layout, top to bottom: the day strip (all 15 days, weekday and date, a dot or count on days with a plan, the open day `aria-current="date"`, pinned while the page scrolls, as Explore's events strip is); h1 `fmtDay(date)` with that day's sunset time from the sun table; `Your plan`; `Events`; `Good that day` with the category filter kept in the address (`?cat=eat`).
- `Your plan` rows (`data-testid="plan-row"`): time when `timed`, else the slot's name; the item's name and area; its primary action; `Done`; a way to take it off the day. Empty state: one sentence saying how to add.
- `Events`: that day's events (`eventsOn(date)`), each with `Add to this day`; none: say so in one line.
- `Good that day`: a heading per slot that has places, three places each, `Show more` to ten, each row with `Add to this day`; unknown hours marked as elsewhere. Distances from the stay in use that day (`currentStay(state, date)`), else Panjim, and say which once.
- Entry points, one tap each: Now's header links to today's day page during the trip and to the first trip day before it; Explore gets a `Plan by day` entry above the lists; Saved gets a `By day` view listing each day that has a plan, then `No day yet`.
- The design is yours inside `DESIGN.md`'s grammar: tide-table rows, large condensed figures in the left column, hairlines, pills, one red primary action per row, the lifeguard flag only where it already means "lead". Three plan rows must fit the first screen at 390x844.

**Acceptance criteria**

- [ ] `/goa/day/2026-12-27/` renders from the static export with the three sections and the strip; an unknown date is a 404.
- [ ] `Add to this day` moves a place from `Good that day` to `Your plan` without a reload, and the strip's count for that day rises.
- [ ] The category filter survives Back.
- [ ] Saved's `By day` view groups by day in date order and lists unplanned saved items under `No day yet`.
- [ ] Light and dark captures at 390x844 of the day page (empty plan, and three planned), the sheet, and Saved by day, opened and checked against `DESIGN.md`.

---

### Task 5: End-to-end, review, checks

**Files:** create `e2e/day-plan.spec.ts`.

The spec, against the fixture build with the clock fixed inside the trip:

1. From a place page, plan it for a later day; the day page lists it under `Your plan`; Saved `By day` shows it under that day.
2. A one-day event is planned in one tap from its page.
3. On the day page, `Add to this day` on a `Good that day` row moves it into the plan.
4. With the clock on that day, Now shows the planned place first in its slot with `On your plan`; a place planned for the next day is absent from For now.
5. A place booked for 1 am is on the previous day's plan.

Then: `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src scripts e2e`, `pnpm build`, `pnpm e2e`; an Impeccable finish review of the new screens with real data at 390x844 in light and dark (the 31 December day page is the stress case: 24 events), its fixes, and a read-only code review whose findings are fixed test-first.
