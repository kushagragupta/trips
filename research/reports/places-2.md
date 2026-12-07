# Places and events: second sourcing run (staging)

Merged 2026-12-07 into `research/staging/goa-2/` from `data/goa/`, the 11 files in `research/staging/batches2/` and the six `fix-*` / `new-*` files in `research/staging/events/`. Nothing in `data/goa/` or `src/` changed. `goa-2/` is a build product and is git-ignored.

`pnpm exec tsx scripts/validate-data.ts research/staging/goa-2` prints `content ok: 578 places, 197 events, 12 lists, 13 guides` (shipped: 433 places, 156 events). It passed on the first run: no duplicate id, no rule weakened.

## Places added (145)

| category | tier 1 | tier 2 | total |
|---|---|---|---|
| eat | 22 | 74 | 96 |
| drink | 0 | 12 | 12 |
| party | 0 | 10 | 10 |
| shop | 0 | 7 | 7 |
| adventure | 2 | 5 | 7 |
| beach | 0 | 5 | 5 |
| daytrip | 0 | 2 | 2 |
| culture | 0 | 6 | 6 |
| wellness | 0 | 0 | 0 |
| **all** | **24** | **121** | **145** |

The work list has 175 keys (26 tier 1, 149 tier 2). 145 have a record, 30 were skipped with a reason, 0 are missing. No record is outside the work list; every record's tier and category match the work list.

## Skipped keys (30)

| key | batch | tier | reason | detail |
|---|---|---|---|---|
| verandah-mandrem | eat2-03 | 2 | closed | Own site says closed until further notice while the hillside is redeveloped; Wanderlog says temporarily closed. |
| las-hermanas | eat2-03 | 2 | not-a-place | Roving food truck, four rotating stops, the day's stop only on Instagram. |
| meenas-patnem | eat2-03 | 2 | not-found | Still no listing or map entry. |
| roochik-margao | eat2-03 | 2 | not-found | Still no listing or map entry; search finds only Royal Ruchik, Panjim. |
| a2-mandrem | eat2-04 | 2 | not-found | No page for an A2 in Mandrem; the Reddit comment gives no street. |
| olive-bar-kitchen | eat2-05 | 2 | closed | No page after 1 Nov 2026 shows it trading; District says "Temporarily closed for dining". |
| ami-nustekar | eat2-06 | 2 | not-found | Only listing (Restaurant Guru) answered 403. |
| patraos-margao | eat2-06 | 2 | not-found | Instagram reels and one video title only; no published address. |
| madras-pesu | eat2-06 | 2 | not-found | All three mentions are Instagram launch promotion; address only in a caption. |
| susegado-nustekar | eat2-06 | 2 | not-found | Two video titles ("Kadamba Plateau"), no address. |
| goenchi-feni | drink2-01 | 2 | not-a-place | Bottled feni brand. |
| peoples-lager | drink2-01 | 2 | not-a-place | A beer; its brewer is already `goa-brewing-co`. |
| urrak-season | drink2-01 | 2 | not-a-place | Seasonal spirit, out of season in December. |
| priyanka-bar-chapora | drink2-01 | 2 | not-found | One Reddit thread only; the street is already `chapora-lane`. |
| clara | party2-01 | 2 | closed | District says permanently closed. Not certain: Instagram promos of 3-4 Dec sell it as trading. Re-check. |
| mayan-beach-club | party2-01 | 2 | closed | District still says permanently closed; no readable page after 1 Nov shows it trading. |
| sonic-sands | party2-01 | 2 | not-found | No venue, series or listing under the name. |
| suwaddo-by-p2s | party2-01 | 2 | not-found | Nothing ties "Suwaddo" to P2's in Socorro. |
| cabo-coconut-liqueur | shop2-01 | 1 | not-a-place | Liqueur brand. |
| cajulana-feni | shop2-01 | 2 | not-a-place | Feni brand. |
| champaca-anjuna | shop2-01 | 2 | closed | Brand's Goa page now 404; no page after 1 Nov shows it trading. |
| liquor-carry-home | shop2-01 | 2 | not-a-place | General buying advice. |
| rose-maries-loutolim | shop2-01 | 2 | not-found | One Reddit thread; probably a home baker. |
| st-xaviers-bakery-mapusa | shop2-01 | 2 | not-found | Three candidates; may be the shipped `simonias-bakery`. |
| the-flying-goat | shop2-01 | 2 | closed | No dated page after 1 Nov shows it trading. |
| wunderhaus-handmade | shop2-01 | 2 | not-a-place | By appointment via Instagram DM only; no address. |
| mrugaya-xpeditions | outdoors2-01 | 2 | not-a-place | Tour operator with no base or meeting point. |
| sparadise-calangute | culture2-01 | 1 | not-found | Four Reddit comments only. |
| serendipity-arts-festival | culture2-01 | 2 | not-a-place | Multi-venue festival, already event `serendipity-arts-festival-1220`. |
| alines-spa-candolim | culture2-01 | 2 | not-found | Only listing (gayout.com) answered 403. |

## Approximate coordinates (31 ids, all carry `approx: true`)

- eat: great-state-dive, sai-krupa-porvorim, surya-nerul, de-dosa-bar, babaji-taav-maar-mapusa, evergreen-restaurante-panjim, amerelia-assolna, backstreet-bites, al-pomodoro, maison-givree-benaulim, maclons-curtorim, nada-cafe, gopal-ros-omelette
- drink: moody-mary, domingos-gazebo, escape-by-miguels-socorro, nook-guirim, odds-n-ends
- party: dpedro-inn, zookys-chapora, rockwaters-morjim, the-mount-palolem, palolem-beach-bars
- shop: panjim-christmas-stalls, chim-patnem, goan-kitchen-margao
- adventure/beach/daytrip: cabo-de-rama-kayaking, devas-kayak-palolem, the-goan-friend, sahasea
- culture: solar-andrade

al-pomodoro was flagged in this merge: the spot-checker found its pin is ward-level but left the flag off.

Approximate event pins: the two Bookworm Saligao events and La Alphonso (area centres), Kripa Iyengar yoga (OpenStreetMap pin, door not confirmed), genesea-goonjh-festival-1223, rrov-innellea-nye-1231 (decoded by hand from a plus code).

## Unconfirmed facts (counted from the files)

| | hours | price | contact |
|---|---|---|---|
| eat (96) | 29 | 27 | 23 |
| drink (12) | 9 | 7 | 5 |
| party (10) | 6 | 4 | 4 |
| shop (7) | 5 | 6 | 2 |
| outdoors (14) | 11 | 11 | 9 |
| culture (6) | 6 | 5 | 5 |
| **all (145)** | **66** | **60** | **48** |

Two counts are one higher than the drafting agents reported (outdoors hours 11 not 10, culture price 5 not 4). The files are the truth.

## Wrong facts the spot-checkers found (42 records sampled, plus 61 District records compared by script)

- **mamagoto** hours: was open every day; District lists Tuesday closed. Fixed, tip added.
- **al-pomodoro** location source: the exa.ai page could not be opened (429). Now cites OpenStreetMap way 261935329; coordinates unchanged, pin is ward-level.
- **tuscany-gardens** contact source: District shows no WhatsApp number. Now cites its own site; number unchanged.
- **deltin-jaqk-casino** why: said "quieter room"; the thread says the poker room is small. Reworded.

No file reached two wrong hard facts, so none was fully rechecked. Not confirmed because Reddit stopped answering: one mention each on wok-n-roll-sinquerim, tuscany-gardens, mandovi-river-cruises, bodgeshwar-temple-mapusa, solar-andrade.

## Events added (41: 23 confirmed, 17 rumoured, 1 cancelled)

| date | added | confirmed |
|---|---|---|
| 20 Dec | 10 | 8 |
| 21 Dec | 2 | 1 |
| 22 Dec | 2 | 2 |
| 23 Dec | 4 | 1 |
| 24 Dec | 2 | 0 |
| 25 Dec | 3 | 1 (1 cancelled) |
| 26 Dec | 2 | 0 |
| 27 Dec | 3 | 2 |
| 28 Dec | 2 | 1 |
| 29 Dec | 1 | 1 |
| 30 Dec | 1 | 1 |
| 31 Dec | 5 | 3 |
| 1 Jan | 2 | 1 |
| 2 Jan | 2 | 1 |

By range: 20-24 Dec 20 added (12 confirmed); 25-30 Dec 12 (6); 31 Dec-3 Jan 9 (5). Tiers: 4 tier 1, 12 tier 2, 25 tier 3.

No two new events are one event. The only same-venue, same-day pair among the new records is the two Bookworm Saligao events on 26 Dec (a cycling treasure hunt at 4:30pm and a book club at 5pm): different events, both kept. FENIX at Salud is four per-day records (30 Dec in one range file, 31 Dec to 2 Jan in the other) with matching venue, pin, tier and status.

## Event corrections (5)

- **w-goa-casa-bacardi-1220**: rumoured to confirmed, tier 3 to 2, Thumpn ticket page as source, 12-act line-up.
- **titos-bolo-bolo-ak47-1228**: end 3am added, "why" mentions the Jungle Nights theme. Tito's page is inconsistent on the date text, so the end time is the page's general Monday hours.
- **sinq-nye-1231**: rumoured to confirmed, tier 3 to 2, from the club's own reel; price still unconfirmed.
- **vagalumme-countdown-nye-1231**: rumoured to confirmed from the club's own post; stays tier 3.
- **lpk-chasing-2027-nye-1231**: couple/stag price Rs 5,999 to Rs 6,999 from the club's own reel. District now shows only "Rs 2,999 onwards"; reject if the 1 Dec District reading is preferred.

## Events left out, by reason

- **Already in the app, nothing to correct** (about 200 lead lines): matched on venue and date. Includes later days of runs the app holds as one record (Maleficus Noctis, Primal Void, Anam Cara, Mahaul day 4, Goonjh day 2, Kala Kestro day 2, Orion, Nomad Village, Triptika, SeptOM).
- **Resort in-house meals or galas with no public booking page**: St. Regis (tree lighting, brunches, afternoon tea, Christmas Eve dinners, Pearl of Tides gala, New Year brunch, Ratatouille dinner), Gateway Goa Palolem, JW Marriott, Kafa at Avataara, Taj Exotica gala, Adamo The Bellus gala.
- **Weekly item known only from a listing calendar**: Kala Bahia Bazaar, Nada Brahma (roast, pie day, quiz), 9PM Bar karaoke (21 and 28 Dec), Treetop Shala singing circle, Chapora Dance Rituals (23 and 30 Dec), The Mount Unplugged, Queer Catch Up, Bollytech Thursdays (24 and 31 Dec), Cantine Jam Night, Unlimited Friday at Just Lobo's, Mapusa Friday Market, Stomp Your Saturday, Vortex Saturdays, Bassline Travellers 27 Dec, Anjuna flea market and Arambol Bazaar on 30 Dec.
- **Multi-week course, exhibition or league, only running on the date**: Serendipity sub-exhibitions, Colour! at Arthshila, Indian Street Premier League, yoga trainings and retreats, children's art classes at Museum of Goa, on-demand tours listed by Goa Tonight.
- **No venue to pin**: The Khazan Walk, BANGTANVERSE, Kora festival, Christmas round-ups, Dubai Style Boat Party, State Level Crib Competition, SALEH retreat, Yoga Retreat India, Soul Travelling events with the meeting point given on booking, Goa-wide New Year's Eve round-ups, Resolution 2027, NYE Blast (3rd Eye Events), Monolink NYE, Discover Thailand.
- **Religious feast with no temple, parish or government page for the date**: Mauli Shantadurga Jatra (Varkhand), Datta Jayanti (Sanquelim), Shantadurga Kandolkarin Jatra (Nanoda), Devi Mauli Jatra (Ugvem).
- **Date or listing not supported**: DJ Chetas at UNVRS on 20 Dec (an aggregator stretched a 4 Dec show); Krank "day 4"; RROV listings for 27, 28 and 29 Dec (Ravist only, embedded posts look a year old); Enter The Void 29 Dec start; Goonjh Festival 31 Dec (BookMyShow could not be read).
- **Outside Goa or contradicted by the organiser**: Sunburn 28-30 Dec (sunburn.in says Mumbai this year); Karan Aujla at District Arena @ Terraform (a Bengaluru venue).
- **Cancelled**: New Year Bollywood Party at Foxoso La Alphonso (District still says Cancelled; HighApe still lists it).

## Conflicts and how each was settled

- **Anam Cara, 24 Dec**: app's DPedro version kept. The festival's own post and ItsGoa name DPedro Inn; the ticket page says only "Goa"; Sacred Valley comes from Ravist alone.
- **Trancircus, 25 Dec**: Orion. PartyHunt ticket page gives Orion Beach Restaurant, Morjim; the open-beach lead dropped.
- **Francis Mercier, 27 Dec**: Gate No. 3. District ticket page says Gate No 3, Vagator. Ravist's RROV address decodes to the same spot.
- **Enter The Void**: starts 30 Dec, per the Madvibes ticket page.
- **Sunburn in Goa, 28-30 Dec**: left out; the organiser says Mumbai.
- **Zamna, 2-3 Jan**: Gate No. 3, per District and Ravist; only ItsGoa says Vagator beach. District's header says 2 to 4 Jan, its text 2 and 3; app's two days kept.
- **Jungle Nights vs Bolo Bolo at Tito's, 28 Dec**: one night; folded into the correction above.
- **Not settled, app's version kept**: Hilltop SeptOM 27-29 Dec (Madvibes page not re-read, nothing found on the February noise order); Orion Beach Festival length (Madvibes says 27-28 Dec, the app runs to 29 Dec on SortMyScene's word, and SortMyScene blocked); Triptika 2.0 has no end in the app though the venue's post gives two nights (Skillboxes unreadable); dpedro-dark-awakening-0102 overlaps Kala Kestro at the same venue and its ticket link points to a 15 January night, so it is rumoured.

## Decisions left for a person

- **Markets on 23 Dec** (anjuna-flea-market-wednesday-1223, twice-in-nature-arambol-bazaar-1223) were added as rumoured on ItsGoa's calendar, but the same two markets on 30 Dec were left out by the next range's agent under the weekly-listing rule. Pick one rule.
- **la-alphonso-christmas-brunch-1225** was added with status cancelled although it was never in the app. Drop it if cancelled events should not be carried.
- **Events not linked to new places**: Salud (FENIX x4), Tikitii NYE, Umiya Mercado and Dark Awakening at DPedro have no `placeId`, though `salud`, `tiktii`, `umiya-mercado` and `dpedro-inn` are now records. genesea-goonjh-festival-1223 is unlinked beside `thalassa-siolim`; same door not established.
- **Weak place records** to keep or drop: de-dosa-bar and great-state-dive (no listing at all), palolem-beach-bars (written as the single bar "Sundowner"), devas-kayak-palolem (overlaps shipped `palolem-sea-kayaking`), the-goan-friend (base is a house-number office), solar-andrade (no page prints the name), ponda-church-midnight-mass (assumed to be St. Anne's), simrose-agonda (ItsGoa says not confirmed this season), annapurna-mapusa and elephant-cafe (matched on name and town).
- **chackos**: hours are unconfirmed although the cited EazyDiner page lists 11:00 to 23:00 daily.
- **bookAhead true** on quinta-cantina-panjim, sahasea, the-goan-friend, konkan-explorers and solar-andrade rests on booking-only pages, not on a source saying they sell out.
- **Tags asked for and not in the vocabulary**: asian/thai/japanese/chinese/sushi, south-indian, north-indian, bakery, burgers, italian, pizza, thali, garden, gelato/ice-cream, coffee, naga/north-east, vegan, coworking, board-games, bookshop, food-shop.

## Anything that failed

- Nothing failed in the merge or the validator.
- The 20-24 Dec events run resumed an earlier run that stopped on a usage limit; it did not re-open that run's source pages.
- Two published websites now redirect to unrelated domains and were left off the records: Bibhitaki (bibhitakivegancafe.com) and Chakos (mychakos.com). Savoi Plantation's old domain is now an unrelated blog.
- The shared geocode lock was heavily queued (about 15 minutes for 17 lookups in eat2-06).
- The 20-24 Dec agent saw changes to `e2e/` and `scripts/fixtures/goa/events.json` that were not its own; they belong to the app team and are not in this commit.

## Blocks, with the exact message

| source | message | seen by |
|---|---|---|
| www.cntraveller.in | "Claude Code is unable to fetch from www.cntraveller.in" | eat2-04, eat2-06, drink2-01, party2-01, other check |
| www.reddit.com | "Claude Code is unable to fetch from www.reddit.com"; HTTP 403 block page on a thread .json | drink2-01, eat check |
| arctic-shift.photon-reddit.com | {"data": null, "error": "Timeout. Maybe slow down a bit"} | both checks |
| exa.ai/library/place/mn4cwqzfjkc | HTTP 429, "Vercel Security Checkpoint - We're verifying your browser - Enable JavaScript to continue" | eat2-04, eat check |
| www.corner.inc | HTTP 429 | eat2-04 |
| alpomodoro.in (curl) | HTTP 406 | eat2-04 |
| www.zomato.com (two pages) | "timeout of 60000ms exceeded" | eat2-02, eat2-04 |
| in.worldorgs.com (two pages) | "HTTP 403 Forbidden" | eat2-03, shop2-01 |
| menuweb.menu (two pages) | "HTTP 403 Forbidden" | eat2-03, drink2-01 |
| restaurant-guru.in | "The server returned HTTP 403 Forbidden." | eat2-06 |
| medium.com/barefoot-goa/about | "The server returned HTTP 403 Forbidden." | eat2-06 |
| pulled.coffee (two pages) | "The server returned HTTP 402 Payment Required." | eat2-06 |
| outgoing.world (two pages) | "The server returned HTTP 403 Forbidden." | party2-01 |
| discover.lyfskills.com | "HTTP 403 Forbidden" | shop2-01 |
| www.paperboatcollective.in | "HTTP 423 Locked" | shop2-01 |
| www.tripadvisor.in | "The server returned HTTP 403 Forbidden." | outdoors2-01 |
| gayout.com | "The server returned HTTP 403 Forbidden." | culture2-01 |
| sortmyscene.com | HTTP 403, check page "Just a moment..."; "The server returned HTTP 403 Forbidden." | events 25-30 Dec, 31 Dec-3 Jan |
| in.bookmyshow.com | "Claude Code is unable to fetch from in.bookmyshow.com" | events 31 Dec-3 Jan |
| skillboxes.com | HTTP 200 but only the shell text "SkillBox - Everything live!" | events 25-30 Dec, 31 Dec-3 Jan |
| maps.app.goo.gl short links | "curl: (28) Connection timed out after 20007 milliseconds"; "Connection timed out after 20011 milliseconds"; WebFetch "Command failed with no output" | eat2-05, party2-01 |
| YouTube watch pages | title only via WebFetch; descriptions read with agent-reach | eat2-03, eat2-06 |

Each blocked source was dropped after the first refusal and not routed around, with one exception: the "other" spot-checker read one cntraveller.in article through the project's documented web reader after WebFetch refused.

Plain failures, not blocks: bizgoa.heloix.com "HTTP 500 Internal Server Error"; issuu.com "HTTP 404 Not Found"; verandahgoa.in "read ECONNRESET" over https; www.fltv.in "getaddrinfo ENOTFOUND"; www.bluecornergoa.com "Could not resolve host"; happycow.net empty page; champaca.in Goa page "HTTP 404 Not Found"; savoiplantation.com "certificate has expired"; incredibleindia.gov.in "HTTP 404 Not Found"; navhindtimes.in "HTTP 500 Internal Server Error"; www.kalabahia.com "curl: (6) Could not resolve host"; guessed District slugs, Wikipedia and sgcfa.org/contact addresses returned 404.

## Text that tried to instruct an agent

No fetched page did. Every drafting agent, both spot-checkers and all three event agents reported none.

Tool boilerplate only, not acted on: the built-in search ends its results with "REMINDER: You MUST include the sources above in your response to the user using markdown hyperlinks", and one 403 reply suggested using an authenticated tool. One WebFetch summary (EazyDiner, The Foundry) said it "can't follow the instructions at the end of the page's content"; that referred to the agent's own extraction prompt.
