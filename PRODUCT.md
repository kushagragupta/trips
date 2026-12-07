# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Next.js (App Router) with TypeScript and Tailwind v4, pre-rendered to static pages. Content ships as JSON in the repo. User state lives in on-device storage. The stack question was offered; the owner answered with a constraint ("just for me now, scale to other users if it looks good, plan infra for that") and left the choice to the builder. This stack was chosen because static pages cost nothing to host today, every place and list gets its own shareable URL, and a server can be switched on later without re-platforming.

## Users

- **Now:** one person, the owner, on a Goa trip from 20 December 2026 to 3 January 2027. Uses the app on a phone, in Goa, between activities.
- **Scene (inferred, not stated by the owner):** outdoors in bright sun by day, dim venues and streets by night, one hand free, sometimes on weak mobile data.
- **Later (intended, no date):** other visitors to Goa. Nothing multi-user is built until then.

## Product Purpose

Answer "what do I do next, and how do I do it" in as little time as possible, any time the app is opened in Goa. It covers everything worth doing in Goa in the trip window: live music and events, tourist sights, food, drinks, beaches, watersports, adventure, day trips such as Dudhsagar, shopping (markets, boutiques, local goods), culture, and the logistics around them.

Success: open the app, see what to do next, and reach the booking, ticket, call or directions step in one tap.

## Positioning

A guide bounded to one place and one date window. It is researched across award lists, Reddit, Quora, X, Instagram and YouTube, and every hard fact is checked against a primary source and stamped with that source and a check date. It ranks by the moment (time, date, location, shortlist, bookings) instead of listing everything.

## Operating Context

- Opening screen is "Now": the next three things worth doing, re-rankable as For now, Near me, Tonight, Tomorrow.
- Other areas: Explore (categories, curated lists, events by date), Map, Saved (shortlist, booked, done), Trip (flights, stays, guides).
- Day pages: any trip day shows the owner's plan for it, its events, and places good that day. Any place or event can be assigned to a day; Now puts today's plan first.
- Actions leave the app: phone call, WhatsApp with a prefilled message, booking page, ticket page, Google Maps directions, cab app.
- Before 20 December the Now screen shows a "Book ahead" list of things that sell out.
- Event data is refreshed on demand by re-running research. Nothing refreshes automatically.

## Capabilities and Constraints

- Stored on the device only: shortlist, done checklist, the day each item is planned for, booking status with a note, flights, stays, name and party size for prefilled messages.
- Content types: places, events, named lists, how-to guides.
- Each fact carries a source link and a check date. Unconfirmed facts are marked, never guessed.
- Content rights: facts, own-words summaries and source links only. No copied review text. No scraped photos; places link out to Maps and Instagram for photos.
- Instagram accounts that announce gigs are a named event source, kept as a watchlist.
- Lists and details work offline after first load. The map needs signal.
- Not built in version 1: accounts, sync, sharing, payments or bookings completed in the app, AI chat, auto-built itineraries, live weather and tides, offline map tiles.

## Evidence on Hand

None yet. Research has not run. No place, event, price, rating or quote may be invented in the interface. All wireframe content so far is sample content.

## Product Principles

1. Time to action beats completeness on screen: show three, keep the rest one tap away.
2. Every recommendation says why, and shows where the claim came from.
3. A fact without a source and a date is not shown as a fact.
4. The owner's trip details never leave the phone.
5. Build for one person; leave seams, not scaffolding, for many.
