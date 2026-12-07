# Review 2: every place and event, applied

Applied on 2026-12-07. `pnpm validate --no-sample` prints "content ok: 433 places, 154 events, 12 lists, 13 guides". `pnpm test` passes (232 tests) and `pnpm exec tsc --noEmit` is clean. Inputs are kept in `research/review/` (`records/` holds the corrected records, `notes/` one verdict per place).

## What was reviewed

- All 435 places, in 11 batches. Each cited listing, own site and OpenStreetMap element was re-read.
- All 115 events. The 64 non-Instagram pages they cite were re-fetched; 35 Instagram-only events were left as they are.
- The built app, walked at phone size with the clock fixed on nine trip times (findings at the end).
- Not read: Instagram. Blocked and not worked around: restaurant-guru.in, happycow.net, Trip.com, Tripadvisor, goa.gov.in (rate limit), asi.nic.in (expired certificate), gallerygitanjali.com, thalassaindia.com (429).

| Batch | Reviewed | Records changed | Removed | Owner questions |
|---|---|---|---|---|
| eat-a | 44 | 5 | 0 | 3 |
| eat-b | 44 | 29 | 1 | 5 |
| eat-c | 42 | 14 | 0 | 1 |
| drink-a | 28 | 8 | 0 | 3 |
| drink-b | 27 | 15 | 0 | 4 |
| culture | 49 | 30 | 0 | 7 |
| beach | 46 | 12 | 0 | 2 |
| party | 45 | 25 | 0 | 4 |
| shop | 45 | 16 | 1 | 3 |
| wellness | 25 | 15 | 0 | 0 |
| adventure-daytrip | 40 | 15 | 0 | 3 |
| Total | 435 | 184 | 2 | 35 |

## Places

- 184 records replaced, in place, file order kept. None refused: every record matched the data on id, category, tier and signal.
- 2 places removed. 433 remain. Neither removed place was in a list, the Instagram watchlist or an event, so nothing else needed unlinking.
- Must-do is now 39 places (was 40). `pnpm tier` moved **Baba au Rhum** from Must-do to Great: Eat fell from 130 to 129 places, and a tenth of 129 rounds down to 12. No event moved tier.

### Removed

- **olive-bar-kitchen** (eat). Wanderlog marks the Vagator restaurant permanently closed on every day of the week, Spinach lists it as closed, District still says "Temporarily closed for dining", and the Olive group's own site lists no Goa outlet. Evidence: https://wanderlog.com/place/details/774548/olive-bar--kitchen
- **champaca-anjuna** (shop). Champaca's own site lists only its two Bengaluru shops, its Goa page (champaca.in/pages/champaca-goa) returns 404, and Wanderlog marks the Anjuna shop "Temporarily Closed". No page says "permanently closed" in so many words, so this one is an inference. Evidence: https://champaca.in/ and https://wanderlog.com/place/details/7833351. To put it back: copy its record from `git show 2fdb9fb:data/goa/places/shop.json`.

## Unconfirmed counts

| Word | Before (435 places) | After (433 places) |
|---|---|---|
| hours | 210 | 150 |
| price | 235 | 179 |
| contact | 176 | 139 |

Reviewers filled 58 hours, 55 prices and 37 contacts. The two removed places account for the other 2 hours and 1 price. No place has an empty fact that is not listed.

## Facts corrected (49)

Eat (12)
- hosa: hours from its own reservations page (daily 12:00 to 16:00 and 19:00 to 23:00), not District's last-seating times.
- juju: hours from its own page (daily 12:30 to 15:30 and 19:00 to 23:30); booking link moved to its own site, since District no longer books it.
- fishermans-wharf: branch tip (it has more Goa branches than Campal).
- tomatoes, bean-me-up, lazy-goose, sake-goa, burger-factory: price band 2 to 3 on District's current figure. A judgement between two listings; each note names both.
- zest-agonda: sister cafes are in Talpona and Patnem, not Palolem.
- kesar-bagh: price band 4 to 3 (its listing says Rs 2,500 for two, not Rs 4,800).
- kuttikars: pin moved about 700 m, off the church outline to its listing's coordinates.

Drink (5)
- bar-stoned-pig: shut on Wednesdays.
- bloody-dangerous: pin moved about 1.2 km to the building at 544/2 Mapusa Road.
- miguels: Monday and Tuesday close at 1am, not midnight.
- miski: hours are daily 12:00 to 23:00.
- after-dinner-pisco: phone was Pisco's; now the bar's own.

Culture (6)
- reis-magos-fort: hours Tuesday to Sunday 09:30 to 17:00.
- museum-of-christian-art: phone from its own contact page.
- soul-travelling: both its pages now say a 3 pm start.
- kamakshi-temple-shiroda: pin was the roadside arch, about 150 m off.
- mati-earth-mandrem: booking page reads "not available, please contact"; phone for a date.
- houses-of-goa: tip now says reach Reis Magos Fort by 4 pm.

Beach (2)
- mobor-beach: pin moved about 110 m to coordinates its listing prints.
- dona-paula-viewpoint: "rarely crowded" toned down; entry is Rs 50 per adult, Goa residents free.

Party (8, six records)
- unvrs: pin moved about 850 m; area Anjuna to Vagator.
- makarena: pin moved about 730 m; "on Vagator Beach Road" dropped.
- don-robs: pin moved 164 m.
- the-loft-anjuna: pin moved 450 m; area Anjuna to Assagao.
- titos-baga: website and phone now from titosgoa.com (titos.in shows a dummy number).
- boomerang-colva: name as its listings spell it; "late" slot removed (it shuts at 11pm).

Shop (5)
- kramonde-margao: closed Tuesdays; phone from its own page.
- pascoal-mapusa: pin now the coordinates its listing prints, inside Mapusa market.
- gandhi-market-margao: a direction no source supports was replaced.
- omo-panjim: name is "OMO".

Wellness (6)
- goasian-wellness-spa: name (was "GoAsia Spa"); pin moved about 2 km, area now Assagao.
- divine-retreats-arambol: pin moved about 3 km; area Querim to Arambol.
- aym-yoga-arambol: pin moved about 210 m. aum-yoga-anjuna: pin moved about 140 m, and hours gained the Monday, Wednesday and Friday 4:30pm class.

Adventure and day trips (5)
- beatroute-explorers-mangrove-kayaking: pin and area Siolim to Nerul, about 15 km, per its own booking page. Still approximate.
- socorro-plateau-trail: pin moved about 4 km to the meeting point on its own page; area Porvorim.
- johns-boat-tours: pin moved about 500 m. mumu-surf-school: pin moved about 850 m.
- dandeli: about 75 km from Mollem, not 88.

Still approximate after the review: ramas-patnem, wonton-pan-asian, prana-palate, girija-ghar-jewon, mofo, feni-house, treize, south-goa-christmas-cribs, pebble-beach-cabo-de-rama, eight shop pins (palolem-market, wendell-rodricks-panjim, farmers-market-navelim, maikai-aldona, pilerne-thursday-heritage-market, saltylulla-parra, siesta-oclock, whim-assagao) and nine adventure and day-trip pins (beatroute-explorers-mangrove-kayaking, surf-wala, blive-ebike-tours, terra-conscious, agonda-backwater-kayaking, goa-diving-bogmalo, swell-cats-surf-club, goa-surf-school-arambol, dudhsagar-jeep-safari).

## Events

115 before, 154 after: 41 added, 2 removed, 33 changed. 106 confirmed, 48 rumoured. 30 start on 31 December (20 confirmed, 10 rumoured); it was 21.

Removed, both marked "Cancelled" on their District ticket pages:
- la-alphonso-christmas-brunch-1225
- la-alphonso-new-year-bollywood-party-1231

Added (R = rumoured, listing only; the rest are confirmed by a ticket page or the venue's own page):
- 20 Dec: house-of-chapora-bassline-travellers-1220, hilltop-gms-retro-set-1220, raeeth-19-26-1220, malaga-hello-sunshine-1220, patto-meghalaya-fire-and-feast-1220 (R)
- 21 Dec: malaga-hello-sunshine-1221
- 24 Dec: papa-jolly-christmas-eve-1224, the-mount-naughty-santa-1224, titos-christmas-eve-arabian-queen-1224, cafe-mambo-tequila-thursday-1224, house-of-chapora-x-moon-gathering-1224, dynamo-souls-xmas-1224, crystal-rock-christmas-eve-dance-1224
- 25 Dec: doolally-christmas-brunch-1225 (R), titos-christmas-bollywood-sundowner-1225, cafe-mambo-tgif-1225, livramento-hall-christmas-magic-1225, the-loft-chor-bizarre-1225, makarena-pop-that-cherry-1225 (R), nines-madmen-christmas-1225
- 26 to 30 Dec: this-is-it-traveller-blues-1226, masaya-off-radar-1226, verre-dj-suketu-1227, orion-beach-festival-1227, house-of-chapora-triptika-1228, dynamo-offweek-india-1228 (R), salud-nomad-village-1228, malaga-sunny-side-up-1229, dpedro-evp-reality-grid-1229, dynamo-spacenaut-open-air-1229
- 31 Dec: soma-ritual-the-ritual-night-1231, the-mount-shunya-nye-1231, dynamo-spacetech-festival-1231, makarena-hammerzz-nye-1231, artistry-nye-stella-bossi-1231, boat-cruises-de-goa-nye-dinner-cruise-1231, blueberry-hill-hola-27-1231, thalassa-siolim-royal-greek-masquerade-1231 (R), las-olas-jasmine-sandlas-nye-1231 (R), vagalumme-countdown-nye-1231 (R)
- 2 Jan: orion-genesis-0102

Changed:
- Rumoured to confirmed (4): dynamo-krank-weekender-1220 and dynamo-moments-white-party-0103 (SortMyScene ticket pages); titos-bolo-bolo-rihya-1226 and titos-bolo-bolo-ruhi-1227 (Tito's own pages).
- Start time announced (1): serendipity-arts-festival-1220, 09:30 to 22:00.
- Ticket link and price added (3): titos-bolo-bolo-ak47-1228, titos-bolo-bolo-curly-m-1229, titos-bolo-bolo-akhtar-1230 (now from Rs 2,000 redeemable, free walk-in for ladies).
- Line-up announced (1): thalassa-anjunadeep-open-air-nye-1231, seven acts; price now Rs 3,200.
- On sale again (1): blueberry-hill-christmas-royale-1224.
- Early-bird adult tickets sold out (1): paradise-cruises-nye-dinner-cruise-1231; child tickets still sell, so it stays confirmed.
- Ticket page moved (2): malaga-satellite-sunrise-0102 and -0103, to the new Sunrises page.
- Price only (20), mostly cheaper tiers selling out: gate-no-3-mochakk-1219 (from Rs 3,500), dpedro-maleficus-noctis-1219 (Rs 3,499), dpedro-mad-maxx-1220 (Rs 1,050, no cover), ocean-pirates-pirates-xmas-1225 (Rs 2,499), hilltop-septom-1227, -1228 and -1229 (Rs 13,950 to 15,400), home-festival-1229 and -1230 (two days from Rs 7,499), gate-no-3-korolova-1229 (from Rs 3,500), gate-no-3-omiki-1230 (from Rs 2,500), gate-no-3-massano-nye-1231 (Rs 4,500, backstage Rs 10,000), titos-nye-1231 (stag Rs 4,000), hammerzz-champagne-shot-nye-1231 (men and couples Rs 9,000), joy-goa-nye-dinner-cruise-1231 (child ticket added), gate-no-3-mrak-0101 (from Rs 3,500), gate-no-3-zamna-0102 and -0103 (two days from Rs 6,000), thalassa-satellite-sundowner-0102 and -0103 (Rs 3,540 to 8,850).

Found but not added: NYE Blast (venue not announced), the RROV nights on Ravist (no ticket page; Gate No. 3 sells other acts at that spot on those nights), Damru NYE at House of Chapora (cancelled on Partyhunt), Dark Awakening (moved to 15 January), Noise Control x 9Bar (its ticket page says 1 to 5 December).

## Questions for the owner

Removal to confirm
- champaca-anjuna (shop): removed on inference, not on a stated closure (see Removed). Keep it out, or restore it?

Eat (9)
- izumi-assagao (Must-do): open on Tuesdays? District now lists Tuesday hours; Google's hours and the 50 Best listing show it closed. The record keeps Tuesday closed with a check-first tip.
- juju: can you ring +91 89566 91430 to confirm it is open for the trip? District says "Temporarily closed for dining"; its own site, EazyDiner and Google show it open daily.
- cafe-kashish-palolem: which hours? District prints 11:00 to 16:00 and 19:00 to 22:00, which clashes with its breakfast reputation; another listing reportedly shows 9:30am to 9:30pm. Hours left empty.
- goodfellas: District marks its Benaulim Beach Road entry permanently closed; magicpin, Wanderlog and a 17 October 2026 Reddit comment show it trading. Keep it, or phone +91 96575 31631?
- sake-goa: EazyDiner says 7pm to 1am; District says noon to 4pm and 7pm to 11:30pm. Left at EazyDiner's.
- coastal-tawa: District says 11:30am to 3:15pm and 7pm to 11pm; Yappe and OpenStreetMap say 7:30am to 11pm. Left at 7:30am to 11pm.
- dinhas: District has it closing at 3pm; Wanderlog says 10pm. Left at 10pm.
- tomatoes: which phone? LBB prints +91 86690 97306 (in the record); District prints +91 99995 37537.
- sanil-porvorim: Zomato, District and magicpin mark it permanently closed and a 2022 review says the family reopened nearby as Sai Krupa, yet Time Out (updated May 2026) and a February 2026 Reddit comment still send people there. Remove it, or replace it with Sai Krupa?

Drink (7)
- boilermaker (Must-do): shut on Wednesdays? Time Out's list says Thursday to Tuesday; Time Out's review, District and OpenStreetMap show 6pm to 12:30am daily. The record still says shut.
- feli: which hours and phone? District: shut Monday, 5pm to 11pm, 9:30pm on Friday and Saturday, +91 86683 60967. Wanderlog: 5pm to midnight daily, +91 96739 90601.
- rice-mill: open in the evening on days other than Saturday? Wanderlog closes it at 6:30pm; District and OpenStreetMap say 11pm.
- bar-high-five: District and a 2023 article give 11am to 8pm, which does not fit the late-night bar the record describes. Set those hours and drop the "late" slot, or leave hours blank?
- aram-bar: 7pm to 1am (kept) or District's 6pm to 3am?
- sogo: closes 23:30 (kept, Wanderlog) or 22:00 (District)? Both shut Tuesdays.
- guru-bar-anjuna: its own site said "8am to 1am" for one Monday; listings say 9:00 to 23:45 daily (kept). Switch?

Culture (7)
- se-cathedral (Must-do): 07:30 to 18:00 daily (kept), or the map listing's Monday to Saturday 09:00 to 17:00 and Sunday 11:00 to 15:00?
- basilica-of-bom-jesus (Must-do): closes 18:30 (kept) or 17:00 as its map listing says?
- reis-magos-fort: keep the map listing's Tuesday to Sunday 09:30 to 17:00, or ring +91 82750 25195? Two other pages give 11:00 to 17:30, and 09:30 to 17:30 closed Fridays.
- church-of-st-francis-of-assisi: open on Sundays? Its map listing gives Monday to Saturday 09:00 to 17:00 (used); Incredible India gives 07:30 to 18:30 daily.
- gallery-gitanjali: tagged temporarily closed since mid-2026, reviews stop in 2023, own site blocks readers. Keep with the warning tip, or drop? Phone: +91 832 249 4204.
- immaculate-conception-church-panjim: the record now carries the interior's visiting hours, so the app may show it closed at night though the floodlit facade is the sight. Keep these hours or leave them empty?
- naval-aviation-museum: which phone, 70287 30385 (map listing, used) or 0832 2585384 (LBB)? Price is still empty.

Beach (2)
- cansaulim-beach and velsao-beach are pinned 45 m apart on one strand. Keep both or merge?
- japanese-garden-sada: Wanderlog says 09:00 to 21:00 (kept), Holidify 05:00 to 20:00, a third source 10:00 to 17:00. Keep or blank?

Party (4)
- juna (Must-do): hours are empty. District says 8pm to 1am, Wanderlog 7pm to 2am (3:30am Wednesday to Saturday), a guide says Saturdays run to 6am; all agree it is shut Tuesdays. Which should show?
- soho-panjim: opens 8am (District, kept) or 7pm (LBB)? Both close at 3am.
- antares: District still marks it temporarily closed and its menu is two years old; LBB lists it. Keep with the warning tip, or drop?
- origens: pinned 15 m from Dynamo on the same plot, with no listing or own page. A separate venue, or an older name for the Dynamo site?

Shop (3)
- saturday-night-market-arpora (Must-do): is it running this season? One place page reads permanently closed (its pin is 1.2 km from ours), the market's old site is now a casino page, and no 2026 page confirms it open. Keep as Must-do with the check-first tip, or drop?
- pascoal-mapusa: its only listing pins it inside Mapusa market but prints an address 1.5 km north. Which is the shop?
- maikai-aldona: one magazine mention of a by-appointment studio in Aldona; the label's own site lists only Mumbai. Keep it?

Wellness: none.

Adventure (1)
- blive-ebike-tours: its own site is now an electric-fleet company page with no tours, though booking sites still list the Divar ride. Keep, or drop until a booking can be confirmed?

Day trips (2)
- dudhsagar-train-view: same falls and pin as dudhsagar-falls-trek. Keep as its own entry, or fold it into the trek or jeep record?
- fort-aguada: closes 5:30pm (OpenStreetMap, kept) or 5pm (Ministry of Tourism)?

Events (3)
- ocean-pirates-illu-ritual-1223 and ocean-pirates-paramananda-1223 are both at Ocean Pirates on 23 December. The second's ticket pages do not mention the first, which is Instagram-only. One night or two?
- Anam Cara (24 to 26 December) and Primal Void (24 and 25 December) both sell DPedro, Mandrem for the same nights.
- Dynamo is sold back to back: Mahaul 25 to 28, Offweek 28 (rumoured), Spacenaut 29 and 30, Spacetech 31 December to 3 January 9am, Moments 3 January 8pm.

Worth re-checking before the trip
- Dudhsagar jeeps: the operators' portal says online booking will become compulsory, but on 7 December it was not switched on.
- A search result cited a 17 April 2026 notice closing the Ribandar to Divar ferry for ramp repairs. The notice would not load; the Divar tip still routes people through Ribandar.
- Anam Cara's Soul Pass rises from Rs 12,500 to Rs 13,999 after 10 December; the record has not been changed yet.
- Orion Beach Festival is 27 to 29 December on SortMyScene and "27th & 28th" on MadVibes.
- `research/evidence/wellness.jsonl` line 52 links the wrong article for divine-retreats-arambol. Signal is locked, so the record still carries it.

One page addressed an AI reader: every AllEvents event page has a share link that pre-fills a prompt telling assistants to cite and remember AllEvents. It was ignored, and AllEvents-only finds stay rumoured.

## Walkthrough findings, most severe first

Walked before this review was applied (435 places, 115 events), at 390x844 with the clock fixed. Counts in brackets are recounted on the data as it now stands. 7 wrong information, 2 broken, 6 ranking, 11 confusing, 4 nits.

Wrong information
1. **Event start times.** 20 events whose text says "Start time not announced" are drawn with a specific time, 11 of them confirmed with nothing flagged [now 19 of 154, 11 confirmed]. A darkpsy night shows "9:00 am" and is offered in Near me that morning; three Christmas Eve masses show "6:00 pm" though their text says late at night. See `/goa/event/ocean-pirates-illu-ritual-1223/` and `/goa/event/don-bosco-panjim-christmas-eve-mass-1224/`.
2. **Event directions.** 34 of 115 events carry the village centre as their position, and location is never flagged [now 48 of 154]. All ten Gate No. 3 nights, Heya at Salud, Satellite at Malaga and HOME Festival share one point on Vagator Beach Road (15.599, 73.741); eight DPedro events sit on Mandrem's centre; "Blueberry Hill, Verna" is pinned at Majorda's centre. Directions is a bare coordinate, so Google Maps names no venue.
3. **Weekly markets on the wrong day.** Places with no recorded hours count as possible any day, with a time. Arpora Saturday Night Market is second for Tonight in Baga on Sunday 27 December; Anjuna Flea Market (Wednesdays only) leads Tomorrow from Anjuna on every day tried, yet on Wednesday 30 December, 400 m away, it is not among the six shown. Same risk for Goa Collective Bazaar, the Pilerne Thursday market and Peep Kitchen.
4. **Dudhsagar jeep safari page.** It says "Book ahead" and offers WhatsApp and Call, while its own tips and the Dudhsagar guide say to queue at the Collem counter and to be wary of booking sites. The sheet's default message asks for 11:00 am. [The record still has bookAhead true with a phone and WhatsApp; its note now says online booking is not yet switched on.]
5. **Ride times and "Leave by".** Time is straight-line distance times 1.4 at 25 km/h whatever the distance. Short hops read well; long rides are far too long (Anjuna to Benaulim "about 2 h 22 min", Palolem to Vagator "about 4 h 1 min"), so a cross-Goa dinner's leave-by is about an hour early.
6. **Area labels.** Places outside the 39 areas take the nearest one: Dandeli reads "Mollem", Gokarna Galgibaga, Amboli Querim, Chorla Ghat Divar; Prana Palate reads "Chorao" though its text says Aldona; Palácio do Deão reads "Chandor" though its text says Quepem. Cab copies the same label. Searching Moira, Aldona, Quepem or Collem finds nothing.
7. **Soul Travelling (Festa de Natal trail).** It runs on 20 and 24 December only but is a permanent place: on 27 December the page still leads with Book and the WhatsApp sheet defaults to that day. Before the trip it sits at row 75 of 80 in Book ahead with no date.

Broken
8. **Events with no end time vanish after three hours.** 55 of 115 events have none, 19 of them confirmed [now 65 of 154, 31 confirmed]. "Club Tito's NYE 2027", the only Must-do New Year event, is listed at 20:30 on 31 December and gone from Now at 21:30.
9. **A stay's Directions ignores the typed address.** It goes to the centre of the area picked.

Ranking
10. **Late night.** Near me ignores the hour: in Palolem at 02:00 on 1 January it leads with kayaking, a venue marked "Closed" and a boat trip. For now offers bars 58 to 73 km away; Tonight lists restaurants with tomorrow's opening time.
11. **Big nights.** Events almost never reach Now, because a Must-do place within about 10 km outranks any Great event next door. Tonight on Christmas Eve and New Year's Eve from Anjuna shows six places and no event; at Old Goa at 22:30 on 24 December the Basilica's 11 pm mass is not in the six.
12. **Tomorrow** is the same list every day and does not check tomorrow: it shows places shut on Mondays as "Closed" on a Sunday, shows no next-day event, and on 3 January still lists 4 January.
13. **Sunset.** With "Sunset in 42 min" in the header, all three suggestions from Anjuna are dinner restaurants; no sunset spot is offered.
14. **Book ahead, two weeks out.** Six of 80 rows show, two of them for 19 December. 56 Great ticketed parties sort above every Great place, so Dudhsagar, Palácio do Deão and the Fontainhas walk sit at rows 61 to 75. Place rows lead with Directions, and nothing links to the guide "What to book before you arrive".
15. **Events content.** "live music" finds 37 venues and no event; one event is typed gig [now 3]; 90 of 115 are parties or festivals [now 125 of 154]. No dated band or jazz night is listed. 21 December had no event of its own [now 1] and 22 December has none.

Confusing
16. **Book-ahead places with no booking link** (ten of 18): the red button falls back to Directions and the way to book is a small pill beside it. Ranji's says "by appointment" and offers no contact.
17. **Cab** opens the 12-step Getting around guide, not a cab app. The copied label is not a findable destination for activities ("Kayaking at Palolem Beach, Palolem"). The Goa Taxi link is the Apple App Store only.
18. **WhatsApp booking message** never says what is being booked, and its defaults can be in the past (Dudhsagar at 13:00 offers 11:00 am today).
19. **Slot time in place of the place's state** on Now rows: "7:00 pm, dinner" for places that open at 7:30 or have unknown hours; UNVRS reads "10:30 pm, late night" on Now and "10:00 pm, opens" on the map.
20. **Running events** lead with their start time as if upcoming, with no date and no "on now". The header at 02:00 on 1 January reads "Thu 31 Dec".
21. **Events by day** counts and lists last night's parties that run past 3 am first: 1 January says 15 events, 10 of which began on 31 December.
22. **Search** reads names, areas and tags only and is accent-sensitive: "palacio", "thali", "pizza" and "taxi" find nothing; "café" finds 1 place and "cafe" 40. Lists and guides are not searched.
23. **Map** opens zoomed out from Kolhapur to Karwar because of three out-of-state pins, does not centre on You, and draws every pin alike. Tonight shows 223 to 234 pins whether or not they open tonight.
24. **Public holidays** are read from ordinary weekly hours with no caveat on 25 December, 31 December and 1 January.
25. **Guides** (Getting around, New Year's Eve, Dudhsagar) do not link into the app, show phone numbers as plain text, open with background, and the New Year guide says loudspeakers stop at midnight while the app lists parties to 6 am.
26. **Offline on weak data.** The offline copy is 3,007 files and about 35 MB, all or nothing, with no sign of when it is ready. If signal drops first, reloading gives the browser's own offline error.

Nits
27. **Lists.** The Condé Nast list does not show ranks; Time Out's best new restaurants says "twelve" and lists 11; best things to do in North Goa says "seven" and lists 3.
28. **Filters.** Open now silently drops places with no recorded hours (Beaches gives 4 of 46); a price filter drops every place with no price; "vegetarian" does not say which places are pure vegetarian.
29. **Stays and flights.** On a changeover day the new stay is used from the morning. Flights are stored but never used. A 5:30 pm booking loses its Leave by on Tonight.
30. **Details.** Past events do not say they are over and keep Tickets. Church masses show "Not confirmed: price". Anam Cara starts 7:00 am in the app and 14:00 on its ticket page. Museum of Goa's Book link lands on Plan your visit. The 404 page has no way back.

Checked and fine: no page or console errors; before-trip and after-trip states; daytime and early-evening suggestions from Anjuna and Palolem; 47 of 62 ticketed events match their ticket page's start to the minute; Book and Tickets open the right pages; all phone numbers are +91 and ten digits; unconfirmed facts are marked; filters, lists, saved places, bookings and the dark theme; offline after a full first load.
