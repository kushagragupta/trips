# Goa trip app: design

Date: 2026-11-30
Status: awaiting owner review
Product record: [PRODUCT.md](../../../PRODUCT.md)

## 1. Goal

Any time the app is opened in Goa between 20 December 2026 and 3 January 2027, it answers "what do I do next, and how do I do it", and gets the owner to the booking, ticket, call or directions step in one tap.

It is built for one person now. It is shaped so that opening it to other Goa visitors later is an addition, not a rewrite.

## 2. Decisions locked

| Topic | Decision |
|---|---|
| Audience | The owner only, for now. Other users later, no date. |
| Coverage | Everything worth doing in Goa: parties and live music, food, drinks, beaches, watersports and adventure, day trips such as Dudhsagar, shopping, culture, wellness, and logistics. |
| Freshness | Full research once before 20 December. Events re-checked on demand ("refresh events"). Nothing automatic. |
| Actions | One-tap links, WhatsApp with a prefilled message, and a booking status per item. No bookings or payments completed inside the app. |
| Stack | Next.js (App Router), TypeScript, Tailwind v4, exported as static pages. Content as JSON in the repo. User state on the device. |
| Sourcing | Agent research per category, then a fact check against primary sources, then a validation script. |
| Extra event source | A watchlist of Instagram accounts that announce gigs. |
| Reddit access | Arctic Shift archive API for posts and comments. Public web search for discovery. |
| Opening screen | "Now": the next three things worth doing, with a switch: For now, Near me, Tonight, Tomorrow. |
| Other screens | Explore, Map, Saved, Trip, and a detail page per place and per event. |
| Visual direction | "Sunset Clock", chosen on the Impeccable decision page. See section 8. |
| Design process | Impeccable drives the build of the interface. Taste's anti-slop rules apply where they fit an app. |

## 3. Scope

### In version 1

- Now screen with deterministic ranking (section 7.2).
- Explore: nine categories (Eat, Drink, Parties and gigs, Beaches, Adventure, Day trips, Shopping, Culture, Wellness), curated lists, events on a date strip from 20 December to 3 January, search, filters (area, open now, price, tier).
- Place and event pages: actions, why go, tips, your status, sources with links, fact check date.
- Map: all items or saved only, filters for open now and tonight, the stay as a home pin.
- Saved: shortlist grouped by area, booked, done, progress per curated list.
- Trip: flights, one or more stays, name and party size for prefilled messages, how-to guides.
- A "Book ahead" list on the Now screen before 20 December.
- Light and dark themes.
- Installable to the home screen. Lists and detail pages work offline after the first load.

### Not in version 1

- Accounts, sync, sharing with friends.
- Payments or bookings completed inside the app.
- AI chat and auto-built itineraries. (Planning a day by hand is in: see section 13.)
- Live weather and tide data.
- Offline map tiles.
- Photos inside the app. Each place links out to Google Maps and Instagram for photos. Scraped photos cannot be published later, so none are stored.
- Any second destination in the interface.

## 4. Architecture

Two sub-projects share one contract: the data files in `data/goa/`.

1. **Data.** Research produces JSON that conforms to the schema in section 5. A validation script is the gate.
2. **App.** A static Next.js site that reads those files at build time and keeps the owner's state on the device.

### 4.1 Repository layout

```
goa/
  PRODUCT.md
  docs/superpowers/specs/            this file
  data/goa/
    meta.json                        trip window, generation date, sunrise and sunset per day
    areas.json
    places/<category>.json           one file per category
    events.json
    lists.json
    guides.json
    instagram-watchlist.json
  research/
    briefs/<category>.md             the re-runnable research instructions
    evidence/<category>.jsonl        every candidate mention with its source link
    REFRESH.md                       how to re-run the event refresh
  scripts/validate-data.ts           the gate; fails the build on bad data
  src/
    app/                             routes
    components/
    lib/data.ts                      the only module that reads content
    lib/store.ts                     the only module that reads or writes user state
    lib/now.ts                       ranking for the Now screen, pure functions
    lib/links.ts                     builders for call, WhatsApp, directions, booking links
    lib/time.ts                      Goa clock helpers (always Asia/Kolkata)
```

### 4.2 Seams for scaling

Nothing below is built now. Each is a place where the later change is contained.

| Later need | Where it plugs in | What stays untouched |
|---|---|---|
| Content from a database or API | `lib/data.ts` | Every screen |
| Accounts and sync | `lib/store.ts` gains a sync adapter | Every screen; local-first use still works signed out |
| A server (auth, live feeds) | Drop `output: 'export'`, deploy to a Next.js host | Routes and components |
| More destinations | A sibling of `data/goa/`, and the `/goa` URL prefix already in place | The Goa data |
| Heavy map traffic | Swap the tile URL to a paid tile provider | Map component logic |
| Scheduled refresh | Run the briefs in `research/` on a schedule | The briefs and the validator |

Every place, event, list and guide has its own URL under `/goa/`, so pages are shareable and indexable from day one.

### 4.3 Hosting

Static export deployed to GitHub Pages by a GitHub Action. The owner's GitHub CLI is already signed in. The site URL is public; trip details never leave the phone.

Open decision for the plan: GitHub Pages on a free account needs a public repository. If the owner wants the code private, the same export deploys to Cloudflare Pages instead.

## 5. Data model

All times are Goa local time. Datetimes carry the `+05:30` offset. Ids are stable lowercase slugs.

```ts
type Category = 'eat' | 'drink' | 'party' | 'beach' | 'adventure'
              | 'daytrip' | 'shop' | 'culture' | 'wellness'
type Slot = 'breakfast' | 'day' | 'sunset' | 'dinner' | 'late'
type Tier = 1 | 2 | 3            // 1 must-do, 2 great, 3 if nearby

type Area = {
  id: string; name: string
  region: 'north' | 'central' | 'south'
  lat: number; lng: number        // centre, used for grouping and the coast order
  order: number                   // position north to south
}

type Mention = {
  source: 'reddit' | 'instagram' | 'x' | 'youtube' | 'quora' | 'web' | 'list'
  url: string
  note?: string                   // own words, never a copied quote
}

type Verified = {
  on: string                      // ISO date of the fact check
  sources: Partial<Record<'location' | 'hours' | 'contact' | 'price' | 'dates', string>>
  unconfirmed: string[]           // field names that could not be confirmed
}

type Place = {
  id: string; name: string
  category: Category
  tags: string[]                  // from a fixed vocabulary in the validator
  area: string                    // Area.id
  lat: number; lng: number
  outsideGoa?: true               // only for day trips beyond the state line
  tier: Tier
  why: string                     // at most 140 characters, own words
  tips: string[]                  // what to order or do, at most 3
  slots: Slot[]
  durationMin: number
  hours: Record<'0'|'1'|'2'|'3'|'4'|'5'|'6', [string, string][]> | null   // "HH:MM" pairs; null when unknown
  price: 1 | 2 | 3 | 4 | null
  priceNote?: string
  bookAhead: boolean
  bookAheadNote?: string
  links: {
    maps: string
    phone?: string; whatsapp?: string
    booking?: string; website?: string; instagram?: string
  }
  signal: { score: number; mentions: Mention[] }   // top 5 mentions kept
  verified: Verified
}

type GoaEvent = {
  id: string; title: string
  type: 'gig' | 'party' | 'festival' | 'market' | 'religious' | 'other'
  placeId?: string                // when the venue is a Place
  venueName: string
  area: string; lat: number; lng: number
  start: string; end?: string     // ISO datetimes
  lineup: string[]
  price?: string
  ticketUrl?: string
  sourceUrl: string               // the post or page that announced it
  status: 'confirmed' | 'rumoured' | 'sold-out' | 'cancelled'
  tier: Tier
  why: string
  verified: Verified
}

type List = {
  id: string; title: string
  source: { name: string; url: string; year?: number }
  note?: string
  items: string[]                 // Place ids, in the source's order
}

type Guide = {
  id: string; title: string; summary: string
  steps: { text: string; link?: { label: string; url: string } }[]
  verified: Verified
}

type Meta = {
  destination: 'goa'
  window: { start: '2026-12-20'; end: '2027-01-03' }
  generatedOn: string
  eventsRefreshedOn: string
  sun: { date: string; sunrise: string; sunset: string }[]   // one row per trip day
}
```

`shop` covers flea and night markets, boutiques, concept stores and local goods such as cashews, spices and feni. Markets carry the `market` tag so they can still be filtered on their own.

`meta.sun` rows are generated by a script from a standard solar position formula for Panjim (15.49 N, 73.83 E) and spot-checked against a published sunrise table.

`instagram-watchlist.json` is a list of `{ handle, kind: 'venue' | 'promoter' | 'listing', placeId?, note }`.

### 5.1 User state

Stored under one `localStorage` key, `goa.v1`, read and written only by `lib/store.ts`.

```ts
type UserState = {
  v: 1
  profile: { name: string; partySize: number }
  stays: { id: string; name: string; address: string; lat?: number; lng?: number
           from: string; to: string; phone?: string; ref?: string }[]
  flights: { id: string; dir: 'in' | 'out'; airport: 'GOI' | 'GOX'
             number: string; date: string; time: string; pnr?: string }[]
  items: Record<string, {         // key is a Place id or GoaEvent id
    saved?: true
    done?: string                 // ISO date
    booking?: { at: string; partySize?: number; note?: string }
  }>
  theme: 'system' | 'light' | 'dark'
}
```

## 6. Sourcing pipeline

### 6.1 What is readable (tested 2026-11-30)

| Source | Route | Status |
|---|---|---|
| Web pages, blogs, award lists, Quora | Web search and page reads | Works |
| YouTube | Search and transcripts | Works |
| X | Search and profiles | Works |
| Reddit | Arctic Shift for posts and full comments, one request at a time with backoff. Public web search for discovery | Works. The direct Reddit route is down |
| Instagram | Agent Reach browser session | Blocked until the owner finishes logging in |

Reels: captions, comments, tagged locations and poster images can be read. Video cannot.

### 6.2 Stages

1. **Harvest.** One research agent per category, each driven by a brief in `research/briefs/`. It writes every candidate mention to `research/evidence/<category>.jsonl` with the link that mentioned it and a short own-words note.
2. **Instagram watchlist.** Seeded from venue and promoter handles found in stage 1, plus search, plus handles the owner adds. Each run reads recent posts per handle: caption first, then the poster image when the caption lacks a date or venue.
3. **Merge and score.** One entry per real place. `signal.score` counts independent mentions, capped per source type so one loud source cannot dominate, with a bonus for 2025 and 2026 mentions and a deduction for negative ones. Award lists become `List` records.
4. **Fact check.** Location, hours, contact, price and dates are confirmed against the place's own site, its Maps listing, or its ticket page. The source link and date go into `verified`. A field that cannot be confirmed is listed in `verified.unconfirmed` and left empty. Nothing is guessed.
5. **Validate.** `scripts/validate-data.ts` fails on: schema errors, unknown tags or areas, coordinates outside Goa's bounding box (latitude 14.85 to 15.85, longitude 73.60 to 74.40) unless `outsideGoa` is set, events outside the trip window, duplicate ids, list items that point at no place, and links that return 404 or fail to resolve. Sites that block automated checks are reported as warnings, not failures.

"Refresh events" re-runs stages 2, 4 and 5 for events only and updates `meta.eventsRefreshedOn`.

### 6.3 Targets

- 300 to 450 places, 60 to 150 events, 12 to 15 guides, 8 to 12 lists.
- At most 10 percent of each category's shipped places at tier 1, so "must-do" keeps its meaning: the top tenth by research score, among places with three or more mentions (`pnpm tier`). The owner lowered this from 15 percent on 1 December 2026.
- Every tier 1 place has a confirmed location and at least three independent mentions.

### 6.4 Review

A `/review` route, built only in development, lists every item with unconfirmed fields or a low signal score so the owner can skim and overrule.

### 6.5 Content rules

- Own-words summaries only. No copied review text, no quotes.
- No stored photos.
- Every claim on a place page links to where it came from.
- "CND 13" in the original request is read as Condé Nast Traveller India's Top Restaurant Awards, Goa entries. The exact list and count are confirmed during research, not assumed.

## 7. The app

### 7.1 Screens

| Route | Purpose |
|---|---|
| `/goa` | Now |
| `/goa/explore` | Categories, lists, events by date, search |
| `/goa/explore/[category]` | Filtered list |
| `/goa/lists/[id]` | One curated list with progress |
| `/goa/place/[id]`, `/goa/event/[id]` | Detail pages |
| `/goa/map` | Map |
| `/goa/saved` | Shortlist, booked, done |
| `/goa/trip` | Flights, stays, profile, guides, theme, data dates |
| `/goa/guides/[id]` | One guide |

A bottom tab bar holds Now, Explore, Map, Saved, Trip.

Detail page order: actions, why go and tips, your status, sources, fact check date, nearby places.

### 7.2 How Now ranks

Pure functions in `lib/now.ts`, given a clock, a position, the content and the user state. No network, no AI.

**Position.** GPS when allowed. Otherwise the current stay. Otherwise Panjim.

**Slot from the clock.** Breakfast 07:00 to 11:00. Day 11:00 to 16:30. Sunset from 90 minutes before to 20 minutes after that day's sunset in `meta.sun`. Dinner 19:00 to 22:30. Late 22:30 to 03:00. A day runs from 03:00 to 03:00, so a late-night plan belongs to the evening it starts.

**Travel estimate.** Straight-line kilometres times 1.4, at 25 km/h. Always labelled "about".

**Order.**

1. Items booked within the next 3 hours come first, soonest first, with a leave-by time: booking time minus travel minus 10 minutes.
2. Everything else not marked done is scored:

| Signal | For now | Near me |
|---|---|---|
| Fits the current slot, or the next slot if it starts within 90 minutes | +40 | +10 |
| Saved | +30 | +30 |
| Tier 1 / tier 2 | +20 / +10 | +20 / +10 |
| Open now or opening within 45 minutes (unknown hours: +5) | +15 | +15 |
| Distance, per km, capped at 30 km | -1 | -4 |

   Events count as fitting the slot when they start within the next 6 hours. Ties go to the higher `signal.score`.
3. The top three show. "Show 3 more" reveals the next three.

**Tonight** scores against the dinner and late slots and today's events from 18:00. **Tomorrow** scores against all of tomorrow's slots and events.

**Before 20 December** the screen shows a countdown and the "Book ahead" list: places with `bookAhead` and events with a ticket link, tier 1 first, then by date.

**After 3 January** it shows the done list and nothing else.

### 7.3 Actions

Built in `lib/links.ts`.

| Button | Opens |
|---|---|
| Directions | Google Maps directions to the item's coordinates |
| Call | `tel:` link |
| WhatsApp | `wa.me` link with a prefilled message. A small sheet asks for date and time first; name and party size come from the profile |
| Book | The item's booking URL |
| Tickets | The event's ticket URL |
| Cab | The getting-around guide, with the destination name ready to copy. Which cab apps work in Goa is a research fact, not assumed here |
| Map | The map, centred on the item |
| Save, Done, Booked | Update user state. "Booked" takes a time and an optional note |

A button whose link is missing from the data is not rendered.

On returning from WhatsApp or a booking page, the app asks once: "Mark as booked?".

### 7.4 Map

Leaflet with OpenStreetMap raster tiles. No key. Markers are drawn on canvas. The tile URL sits in one constant so it can be swapped.

### 7.5 Offline

A hand-written service worker caches the app shell and the content files, serving cached content first and updating in the background. Trip shows both data dates and a "Check for updates" button. Map tiles are not cached.

## 8. Visual direction: Sunset Clock

Chosen on the Impeccable decision page. The picked sketch is `.impeccable/mocks/decision/model-pick.html`; the build matches its arrangement, palette, type and density.

- **Thesis.** The day is drawn as one arc of sun, with what is booked and what comes next pinned to it.
- **Lineage.** Tide tables, the sun's arc, and the Goa lifeguards' red-and-yellow flags.
- **Signature move.** The arc at the top of Now: sunrise to sunset as a curve, the night as a dotted line after it, a marker for the present moment, and pins for today's plans. It is time drawn to scale, and it is the only ornament.
- **Type.** A condensed grotesque for large times, set in a left column like a tide table. A plain sans for everything operated. Candidates from the sketch: Sofia Sans Condensed and Sofia Sans, self-hosted.
- **Colour roles.** Deep sea for text and structure. Flag red for the primary action and the next time. Flag yellow only for the sun and elapsed daylight. Foam white ground by day. State colours sit on top only where they carry meaning.
- **Themes.** Scene: bright beach sun by day, dim streets and venues by night. Light is foam white with deep sea text. Dark inverts to a deep sea ground. Follows the system setting, with a manual override in Trip.
- **Shape.** Rows separated by hairlines, not boxes. Pill buttons. One radius rule across the app.
- **Honest risk.** A sun arc is familiar from weather apps. The owner chose it knowing that.

Kept from the directions that were weighed and declined:

1. No claim without its proof beside it: each why-line carries its source chips.
2. One mark per place, identical on its card, its map pin and its Saved row.
3. Nothing a decision depends on is set in grey.

No tide data is shown anywhere. The tide table lends its column rhythm only.

### 8.1 Obligations at build time

- Before any interface code: write the Impeccable direction contract into the surface brief, read `craft-floor.md`, and build code-led.
- Record for the contract: the chosen form was first on the ordered list of seven grounded candidates; seed reference `seed:30f7cdee2a6778e6`.
- After the build: run the Impeccable detector once, then the finish review, then the documenter writes `DESIGN.md`.
- Taste rules that apply to an app: no em-dashes in interface copy, one radius system, contrast checks on every button and form, real loading, empty and error states, reduced motion respected, icons from one library (Phosphor), no generic AI tells.
- Tap targets at least 44 pixels. Contrast at least WCAG AA.

## 9. Edge cases and errors

| Case | Behaviour |
|---|---|
| Location denied or unavailable | Use the current stay, then Panjim. Say which one is in use |
| Phone is outside Goa | Same fallback; distances are from the stay |
| Phone clock in another time zone | All logic uses Asia/Kolkata |
| No network | Cached content serves. The map shows a plain message. Action links still open |
| Hours unknown | No "open now" claim. The item is neither boosted nor hidden |
| Unconfirmed field | Not shown as a fact. The detail page says it is unconfirmed |
| Event cancelled or sold out | Shown with that status and never ranked into the top three |
| Storage unavailable or full | The app still browses. Saving shows an inline error |
| Stored state from an older version | `lib/store.ts` migrates by the `v` field |
| Bad data | The build fails in the validator. Bad data never deploys |

## 10. Testing

- **Data.** `scripts/validate-data.ts` runs in the build and in CI.
- **Ranking.** Unit tests for `lib/now.ts` with a fixed clock and positions: one test per rule in section 7.2, plus the before-trip and after-trip states.
- **Links.** Unit tests for each builder in `lib/links.ts`, including message encoding.
- **Storage.** Unit tests for read, write, migration and the unavailable-storage path.
- **Flows.** One Playwright run at 390 by 844: open Now, save a place, mark it booked, see it pinned, mark it done, see it leave.
- **Look.** Captures at phone and desktop sizes, in both themes, checked by eye and by the Impeccable finish review.

## 11. Build order

1. Schema types, validator, and a small hand-made sample data set.
2. App shell on the sample data: store, ranking, links, then screens, Now first.
3. Research run 1, in parallel with step 2.
4. Real data in, review pass, deploy.
5. Refresh events shortly before 20 December and again before New Year's Eve.

This becomes two implementation plans: one for the app (steps 1, 2 and 4) and one for research (steps 3 and 5). Step 1 comes first because both depend on the schema and the validator.

## 12. Open items

1. **Instagram login.** The owner started it; the retest still read as logged out. The watchlist cannot run until it passes.
2. **Public or private repo.** Decides GitHub Pages or Cloudflare Pages (section 4.3).
3. **Events not yet announced.** Many New Year's Eve lineups will only appear in a later refresh.
4. **"CND 13".** Interpretation in section 6.5 to be confirmed by the owner or by research.

## 13. Day planner (added 7 December 2026)

The owner reviewed the app and found two gaps: nothing but events could be explored by date, and nothing could be assigned to a day. Approved the same day.

### 13.1 What it is

- **Day pages.** One page per trip day, with a strip of all 15 days. Each shows *Your plan* (what is assigned or booked that day, in time order), *Events* (what is on), and *Good that day* (places open that weekday, grouped by breakfast, day, sunset, dinner and late, with a category filter). Reachable in one tap from Now, Explore and Saved.
- **Assign to a day.** "Plan for a day" on every place page, event page and saved row; the visitor taps a day. An event offers only the days it runs, in one tap when there is one. "Add to this day" on every row of a day page. A booking decides its own day: the trip day of its time, so a 1 am table belongs to the night before.
- **Now uses the plan.** In each mode, an item planned for the day in view gains 50 points and is marked "On your plan". An item planned for another day is left out of the ranked list; a booking within 3 hours is still pinned as before.

### 13.2 Rules

- State: `ItemState.day?: string`, a trip day `YYYY-MM-DD`. Setting it also saves the item; clearing it leaves the item saved. The stored format stays version 1: the field is optional.
- `plannedDay(mine)` is the trip day of `booking.at` when there is a booking, else `day`.
- Order within a day: booking time; else the event's start; else the minute of the place's first slot on that day (sunset from the sun table); ties by name. Done items stay on their day, ticked.
- *Good that day* leaves out a place whose confirmed hours show it closed in that slot on that weekday, keeps a place with unknown hours (marked as unconfirmed, as everywhere), and leaves out what is already planned for any day or done. Rank: tier, then saved, then research score, then distance from the stay in use that day (else Panjim).
- Works before, during and after the trip; planning ahead is the main use.

### 13.3 Not in this version

Times within a day beyond a booking's own, dragging to reorder, a place on two days, auto-built itineraries, sharing a plan.

