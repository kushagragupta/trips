# Walkthrough Fixes Implementation Plan

**Goal:** Fix what the owner's stand-in found using the app with real data, alongside the day planner.

**Findings:** `research/reports/walkthrough-2026-12-07.md`, items W1 to W30. Read the item before you touch it; its steps reproduce it.
**Also read:** `docs/superpowers/plans/2026-12-07-goa-day-planner.md` (ground rules and binding names apply here too) and spec section 13.

The decisions below are binding. Where an item is not listed for your stage, leave it.

## Stage S: schema (first, alone)

New optional fields, each with a failing test first, the fixtures in `scripts/fixtures/goa` extended so each has one example, and `src/lib/schema.ts` types exported:

| Field | On | Meaning |
|---|---|---|
| `timeTba?: true` | event | The clock time in `start` is a placeholder; only the date is known (W1). |
| `approx?: true` | place, event | Coordinates are a street, ward or village centre, not the door (W2). |
| `locality?: string` | place | The place's own town when the listed area misnames it: "Dandeli, Karnataka", "Aldona", "Quepem" (W6). |
| `openDays?: number[]` | place | Weekdays it operates, 0 is Sunday, when the days are confirmed but hours are not (W3). |
| `meetAt?: string` | place | A findable name for where an activity starts, for cabs (W17). |
| `ranks?: number[]` | list | The published rank of each item, same length and order as `items` (W27). |
| `related?: string[]`, `relatedDays?: string[]` | guide | Place ids and trip days this guide should link to (W25). |

Validator (`scripts/validate-content.ts`): `ranks` length equals `items` length; `related` ids exist; `relatedDays` are inside the window; `openDays` values are 0 to 6 and unique; the window check uses `eventSpan` instead of its own copy of the three-hour rule.

## Stage A1: plan and ranking logic

Files: `src/lib/store.ts`, `plan.ts`, `now.ts`, `time.ts`, `data.ts`, `geo.ts`, their tests. Day planner Tasks 1 and 2, then:

- **W5 ride time.** One function `rideMinutes(straightKm)`: road distance is straight distance times 1.4; speed is 20 km/h up to 5 road km, 30 km/h up to 20, 40 km/h beyond. Every "about N min" and every "Leave by" uses it. Test: Anjuna to Benaulim comes out between 75 and 100 minutes; a 1.5 km hop about 6.
- **W8 open-ended events.** `eventSpan` with no `end`: a party or festival runs to the 03:00 that closes its trip day; any other type keeps three hours, capped at that 03:00.
- **W21 a day's events.** `eventsOnDay`: an event is listed on the trip day it starts; an event that started earlier is listed only if it is still running at 12:00 noon that day.
- **W1.** An event with `timeTba` is never ranked by its clock time: it counts as an evening event (from 18:00) for parties and festivals, and is left out of For now and Near me before then.
- **W3.** A place with `openDays` is left out on other weekdays, everywhere.
- **W10 live modes** (For now, Near me). Leave out: a place whose confirmed hours show it closed now and not opening within 45 minutes; a place with unknown hours whose slots do not include the current slot; anything over 15 km in Near me and over 30 km in For now. Tonight leaves out a place closed for the rest of the night.
- **W11 mix.** After scoring, the first three hold at most two items of one category, and at least one event when an event within 15 km is on now or starts inside the mode's window.
- **W13 sunset.** From 90 minutes before sunset until sunset, For now and Near me include the best sunset-slot place within 12 km in the first three (tag `sunset-view` preferred), and it leads inside 45 minutes.
- **W12 Tomorrow.** Built from `goodOn(tomorrow)`, tomorrow's plan and tomorrow's events, read at tomorrow's hours. On the last trip day it is empty and says the trip ends today.
- **W14 Book ahead.** Only events that start inside the window and are not past; Must-do first; inside a tier, places and events alternate so neither buries the other.
- **W24 holidays.** `isHoliday(day, minutes)`: 25 December and 1 January all day, 31 December from 18:00. Used for a caveat only; ranking is unchanged.
- **W29.** On a changeover day the stay being left is in use until 12:00. A booking later today is pinned in Tonight whatever its hour. A flight on its day gives a pinned row: leaving, "leave by" is the flight time minus two hours minus the ride from the position in use to the airport (Dabolim 15.3808, 73.8314; Mopa 15.7440, 73.8606); arriving, the landing time.

## Stage A2: links, messages, search

Files: `src/lib/links.ts`, `browse.ts`, `labels.ts`, `saved.ts` if needed, their tests.

- **W2, W9 directions.** `directionsUrl(item)`: coordinates when the pin is exact; a text destination ("name, locality or area, Goa") when `approx`. A stay with an address uses the address text.
- **W17 cab text.** What Copy gives: `meetAt` when set; else the name with its locality or area; never "Area" twice; an event gives its venue.
- **W18 booking message.** It names what is booked: "a table" for eat, drink and party places, else the place's name. The default time is the next time the place is open in one of its slots at least an hour from now, rounded to the half hour, never in the past; with unknown hours, the next slot start that is in the future.
- **W22 search.** Fold case and accents ("palacio" finds Palácio, "cafe" and "café" are one). Search names, areas, localities, tags, why, tips and price notes of places; titles, venues and line-ups of events; list titles and sources; guide titles and step text. Return results grouped as Places, Events, Lists, Guides.
- **W28 filter counts.** `applyFilters` also reports how many places a filter hid for lack of data (unknown hours under Open now, no price under a price cap).
- **Labels.** The `vegetarian` tag reads "Veg-friendly".

## Stage D: data (`data/goa` only; validate with `pnpm validate --no-sample`)

Research rules as in `research/briefs/_method.md` and the Record rules of the research plan's Task 6: never guess, cite the page, own words. Do not read Instagram.

- **W1.** Set `timeTba` on every event whose `why` ends "Start time not announced." and take that sentence out of `why`. Where the venue's or a ticket page now gives the time, set the real time instead. The three Christmas Eve masses: the real time if a parish page gives it, else `timeTba`.
- **W2.** Find real coordinates for the venues that events share and that sit on a village centre (Gate No. 3, Salud, Malaga Beach Paradise, Echo, the HOME Festival ground, DPedro, Blueberry Hill in Verna, the Tourism Jetty in Panaji, and any other). Use `scripts/geocode.sh`, then a listing page that prints them. Set them on every event at that venue; where none is found, set `approx: true`. Set `approx: true` on the places listed under "Approximate coordinates" in `research/reports/places.md` that the review did not fix.
- **W3.** Weekly markets and venues that open on set days: confirmed `hours` by weekday where a page gives them, else `openDays` (Arpora Saturday Night Market, Anjuna Flea Market, Goa Collective Bazaar, the Pilerne Thursday market, Mackie's, Silent Noise, and any other the records' own tips name).
- **W4.** Dudhsagar jeep safari: no phone or WhatsApp unless the number is on an official page; `bookAhead` false with a note that seats are sold at the Collem counter on the day; the tips say when to queue.
- **W6.** `locality` for every place whose own town is not its listed area (the walkthrough names Dandeli, Gokarna, Amboli, Chorla Ghat, the Netravali places, Prana Palate, Palácio do Deão; check every `outsideGoa` place and every place more than 8 km from its area's centre).
- **W7.** Soul Travelling becomes the operator ("Soul Travelling", heritage trails), and its Festa de Natal trail becomes two events on 20 and 24 December linked to it, with the times and price its page gives.
- **W15.** Add a dated gig only where a venue's own page states a night that recurs this season, or a date. Do not infer.
- **W17.** `meetAt` on adventure and daytrip places whose records or sources already name the start point. Guide `getting-around`: links to GoaMiles and Goa Taxi on both app stores, if their own pages give them.
- **W25.** `related` and `relatedDays` on the guides (Dudhsagar to its three places; New Year's Eve to 31 December and the venues it names; Christmas to 24 and 25 December; airport and getting-around as fits). Trim background that opens a guide into a later step. Check the New Year guide's loudspeaker step against the parties the app lists and say plainly what the rule is and that venues run later.
- **W27.** `ranks` on the Condé Nast list from its note; correct list notes that say "twelve" or "seven" to what the list now holds, saying how many the source names.
- **W30.** Anam Cara's start time from its ticket page; check the Satellite sunrise session's date; Museum of Goa's booking link; masses carry no "price" in `unconfirmed`.
- **W14.** Set `bookAhead` with a note on the places the `book-ahead` guide and the award lists say need a reservation at Christmas and New Year, when the place's own page or two sources say so.

## Stage C: interface (one agent at a time, under Impeccable and `DESIGN.md`)

**C1** Day planner Tasks 3 and 4.

**C2 Now, rows, pages**
- **W19 the when column.** Confirmed hours: "Open" with "till 11:00 pm", or the opening time with "opens". Unknown hours: the slot's name with no clock time and "hours not confirmed". A slot's clock time is never shown as if it were the place's.
- **W20.** A running event leads with "On now" and "till 9:00 am", and gives its start date when that is not today. The Now header shows the calendar date and time.
- **W1.** A `timeTba` event shows its date and "Time not announced", never a clock time.
- **W2.** An `approx` item says "Approximate pin" by its Directions and on the map panel.
- **W16.** On a book-ahead place with no booking page, the red action is WhatsApp, else Call; with neither, the page says no booking contact is confirmed.
- **W14.** Book ahead rows give the reason (`bookAheadNote`) and lead with the booking action; the list links to the `book-ahead` guide.
- **W24.** On a holiday, rows and place pages carry "Holiday: hours may differ".
- **W29.** The flight rows on Now; **W12** the Tomorrow view from the day components.
- **W30.** A past event says it has ended and offers no Tickets; religious events show no price line; the 404 page links back into the app.
- **W6.** `locality` replaces the area line when set, and "Nearby in" is hidden for those places.

**C3 Explore, Map, Guides, Lists, Offline**
- **W22** grouped search results; **W28** a line saying how many places a filter hid and why.
- **W23 map.** Opens on Goa (pins outside the Goa box are left out of the first fit); centres on You when location is on; refits when a filter changes; Must-do pins are solid; Tonight and Open now use the same rules as Now.
- **W25** a guide shows "In the app" links from `related` and `relatedDays`; link labels are not cut off. **W27** ranked lists show the rank. **W17** the Cab block offers the app links the guide data holds.
- **W26 offline.** The first visit caches the shell and the core pages (Now, Explore, categories, lists, guides, day pages, Map, Saved, Trip) and then fetches place and event pages in the background in batches. Trip shows the state: how many of how many, then "Ready for offline use"; a batch that fails is retried on the next open. Offline, a page not yet cached and an unknown address both get the app's own page with a way back, not the browser's error.

## Stage E: checks

`e2e/day-plan.spec.ts` as the day planner plan says, plus one e2e test each for W8 (an open-ended party is still listed two hours in), W10 (nothing closed is suggested at 02:00), W19 (no slot clock time on a place with unknown hours) and W26 (the offline state reaches "Ready for offline use"). Then the whole suite, the build, an Impeccable finish review with real data at 390x844 in light and dark, an independent code review of the new logic that tries to break each rule above, and their fixes.
