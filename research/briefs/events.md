# Brief: Events, 20 December 2026 to 3 January 2027

Follow `research/briefs/_method.md` for conduct. This brief writes event records, not evidence lines.

**Output:** records for `data/goa/events.json` in the `GoaEvent` shape from `src/lib/schema.ts`.

**Find events from, in this order:**
1. Ticketing and listing sites that cover Goa. Search for which ones are active now; do not assume a site still exists.
2. The Instagram watchlist (`data/goa/instagram-watchlist.json`), if Instagram is readable: recent posts per handle, caption first, then the poster image when the caption lacks a date or venue.
3. Festival and venue websites.
4. Parish and tourism pages for Christmas services, feast days and public celebrations.
5. Recurring markets that fall inside the window.

**Rules:**
- `sourceUrl` is the post or page that announced it. Required.
- `status` is `confirmed` only when an official page or ticket page shows the date. An event known from a rumour or a repost is `rumoured`. Mark `sold-out` and `cancelled` when the source says so.
- `start` and `end` are Goa time, written `2026-12-31T21:00:00+05:30`. A party that runs past midnight keeps its start date.
- `verified.sources.dates` is the page that confirms the date. If none, add `dates` to `verified.unconfirmed`.
- Link the venue with `placeId` when the venue is already a place.
- New Year's Eve gets its own pass: every venue in `party.json` and `drink.json` is checked for a 31 December event.
