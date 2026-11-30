# Places: fact-checked records for tiers 1 and 2 (staging)

Merged 2026-12-01 into `research/staging/goa/` from the 24 files in `research/staging/batches/`. Nothing in `data/goa/` changed.

`pnpm exec tsx scripts/validate-data.ts research/staging/goa` prints `content ok: 426 places, 0 events, 0 lists, 0 guides`. It passed on the first run, and no id appears in more than one batch.

## Totals

| category | tier 1 | tier 2 | total |
|---|---|---|---|
| eat | 54 | 70 | 124 |
| drink | 22 | 33 | 55 |
| party | 14 | 31 | 45 |
| beach | 10 | 34 | 44 |
| adventure | 8 | 12 | 20 |
| daytrip | 5 | 15 | 20 |
| shop | 19 | 26 | 45 |
| culture | 12 | 36 | 48 |
| wellness | 10 | 15 | 25 |
| **all** | **154** | **272** | **426** |

The work list has 446 keys: 156 in tier 1 and 290 in tier 2. Of these, 426 have a record, 19 were skipped with a reason and 1 is missing.

## Missing: no record and no skip reason

- **teja-vagator** (eat-05, tier 2). Neither run wrote it. The first-run eat-05 builder has no entry for it and prints it as missing. This run's eat-05 agent reported meenas-patnem and roochik-margao as the only gaps, but that was wrong. It needs drafting.

## Skipped keys (19)

| key | batch | tier | reason | detail |
|---|---|---|---|---|
| cabo-coconut-liqueur | shop-01 | 1 | not-a-place | Liqueur brand sold in liquor shops; no venue named. |
| sparadise-calangute | wellness-01 | 1 | not-found | Only four Reddit comments; no site, listing or map entry. |
| ami-nustekar | eat-03 | 2 | not-found | Two Reddit comments; no geocode match or listing. |
| gopal-bambolim | eat-04 | 2 | not-found | Fish-thali place "behind Bambolim cross"; no listing or map entry. The search budget ran out. |
| meenas-patnem | eat-05 | 2 | not-found | Exists (opposite Rama's), but no readable listing or map entry gives a location. |
| roochik-margao | eat-05 | 2 | not-found | A different place from Royal Ruchik, Panjim. The Margao lunch spot has no listing or map entry. |
| goenchi-feni | drink-02 | 2 | not-a-place | Bottled feni brand; no tasting room or visiting hours. |
| mayan-beach-club | drink-02 | 2 | closed | District says permanently closed. Not certain: The Goan reports it reopened, and Reddit mentions run to Nov 2026. Re-check it. |
| peoples-lager | drink-02 | 2 | not-a-place | A beer from Goa Brewing Co., which has its own record. |
| urrak-season | drink-03 | 2 | not-a-place | About the spirit and its Feb-May season; no venue. |
| sonic-sands | party-02 | 2 | not-found | Probably a party series, not a venue; nothing found. |
| zookys-chapora | party-02 | 2 | not-found | One listing names only the village. |
| the-goan-friend | adventure-01 | 2 | not-a-place | Trek operator with no base address or meeting point. |
| cajulana-feni | shop-02 | 2 | not-a-place | Feni brand; no distillery or shop to visit. |
| liquor-carry-home | shop-02 | 2 | not-a-place | General advice on bottles and the flight limit. |
| the-flying-goat | shop-03 | 2 | closed | spinach.guide and Wanderlog both mark it permanently closed. |
| wunderhaus-handmade | shop-03 | 2 | not-a-place | No shopfront or address; visits by Instagram message, but no handle is given. |
| serendipity-arts-festival | culture-03 | 2 | not-a-place | Multi-venue festival (13-20 Dec 2026). It belongs in events.json. |
| alines-spa-candolim | wellness-02 | 2 | not-found | Only a GayOut listing, which blocked reading; the ward is not in OSM. |

Keys merged into another record, or judged distinct, and not on the work list themselves:
- cube-ashwem was folded into cuebebar.
- vaayu was folded into vaayu-kula.
- artjuna-cabanas was judged a different place from artjuna.
- ruchik-panjim (tier 3) is different from roochik-margao.
- mothers-kitchen-benaulim and orion-spa-mandrem are unresolved. The records were kept as mothers-recipe-benaulim and orion-beach-club.
- soho-panjim and soho-calangute are two different places, and both have records.

## Approximate coordinates (56)

For each of these, links.maps is a name search.

- eat: kuttikars, ramas-patnem, wonton-pan-asian, girija-ghar-jewon
- drink: mofo, feni-house, treize, aram-bar, bloody-dangerous, the-lizard-king, wineyard, goa-brewing-co
- party: unvrs, dynamo, don-robs, makarena, the-loft-anjuna, seven-short-one-long
- beach: mobor-beach, pebble-beach-cabo-de-rama
- adventure: scuba-evolution-india, surf-wala, blive-ebike-tours, octopus-surf-school, terra-conscious, johns-boat-tours, agonda-backwater-kayaking, goa-diving-bogmalo, mumu-surf-school, swell-cats-surf-club, beatroute-explorers-mangrove-kayaking, goa-surf-school-arambol
- daytrip: dudhsagar-jeep-safari
- shop: palolem-market, pascoal-mapusa, wendell-rodricks-panjim, farmers-market-navelim, gandhi-market-margao, kramonde-margao, maikai-aldona, pilerne-thursday-heritage-market, saltylulla-parra, siesta-oclock, sosas-panjim, whim-assagao
- culture: guirim-hilltop-midnight-mass, south-goa-christmas-cribs, kamakshi-temple-shiroda, saptakoteshwar-temple-narve
- wellness: goasian-wellness-spa, blue-terra-spa, neomis-salon, aum-yoga-anjuna, aym-yoga-arambol, divine-retreats-arambol, kalpaka-spa-palolem

kailash-parbat and olives-palolem were approximate in the draft. The check gave them exact listing coordinates.

The worst of these:
- treize: the pin is the centre of Anjuna village.
- beatroute: its own page puts the paddle on Nerul-Candolim Rd, about 15 km from the Siolim pin.
- divine-retreats-arambol: up to about 3 km off.
- gandhi-market-margao: it shares margao-municipal-market's coordinates.

## Unconfirmed fields

These counts come from `verified.unconfirmed` in the merged records.

| category | records | hours | price | contact |
|---|---|---|---|---|
| eat | 124 | 32 | 28 | 17 |
| drink | 55 | 13 | 20 | 15 |
| party | 45 | 19 | 15 | 14 |
| beach | 44 | 40 | 44 | 44 |
| adventure | 20 | 16 | 11 | 8 |
| daytrip | 20 | 14 | 15 | 14 |
| shop | 45 | 23 | 44 | 22 |
| culture | 48 | 32 | 35 | 33 |
| wellness | 25 | 16 | 19 | 6 |
| **all** | **426** | **205** | **231** | **173** |

Shop prices are nearly all empty because the price bands only cover food for two or activities per person (shop-02 asks for a shop price rule).

## Tags agents wanted (not in TAGS)

The count is the number of batches that asked for the tag.

- 5: bakery, thali
- 4: museum
- 3: asian, bookshop, jazz, karaoke, south-indian
- 2: art-gallery, ayurveda, by-appointment (shop-03 called it appointment-only), feni, home-decor, house, indian, italian, japanese (eat-06: nikkei), pet-friendly, speakeasy, tavern, viewpoint
- 1: after-hours, after-party, art, blue-flag, brewery, burgers, cashew, clothing, coworking, craft-beer, crafts, cycling, designer, dive-bar, ecstatic-dance, edm, european, fashion, fitness, garden, hill-station, ladies-night, lagoon, lake, massage, middle-eastern, no-swimming, open-mic, organic, paddleboard, pool, rafting, rock-music, scenic-drive, silent-disco, sound-healing, spice-farm, sunrise, sweets, swimming, tapas, tasting, thrift, tibetan, turtles, vegan, village, walking-tour, watersports, wine

## Wrong facts the spot-checkers found and fixed

All of these fixes are present in the merged files.

Hard facts:
- kailash-parbat (eat-05): the pin was the Fatorda locality node, about 2 km off. It is now 15.2844, 73.95784, from the District listing.
- olives-palolem (eat-05): the pin was the hotel opposite. It is now 15.01038, 74.02649, from the restaurant's own site.
- navtara (eat-06): the pin was an old 2015 OSM node about 0.95 km away. It is now 15.54863, 73.75988, from District, and Wanderlog agrees.
- chafe-braz (drink-03): the pin was the Captain of Ports building across the road, about 50 m off. It is now 15.50101, 73.8288, from Wanderlog. A phone number was also added from the same listing.
- partagali-math (culture-03): the name is now "Shree Samsthan Gokarn Partagali Jeevottam Math", as the math's own site spells it.
- the-flame-store, whalesong-parra, 280-siolim-savio-jon (shop-02): each location was cited to an LBB list page that has no coordinates. The coordinates were right. The citations now point to each LBB place page.

Claims with no support, in why, tips or bookAhead:
- kiki-by-the-sea: bookAhead was true; it is now false and the note is removed. No source says it fills up.
- jolene: "clifftop" is removed from why.
- juna: "old Anjuna house courtyard" is removed.
- cavala: "from the 1980s" is removed. Its own site says 1979.
- arossim-beach: it is in Mormugao, not Salcete.
- calangute-beach: "hawker-heavy" is removed.
- butterfly-beach-boat-trip: "humpback" is removed.
- terra-conscious: the trips now run "in Chapora Bay", not "out of Chapora". The priceNote no longer says "per person" or "2025".
- beatroute-explorers-mangrove-kayaking: the price is now Rs 1,912, from the booking page, in place of the home page's Rs 1,800. The band is unchanged.
- anjuna-flea-market: tie-dye, swimwear and spices are removed; the why now uses items the mentions support.
- reis-magos-fort: the Mario Miranda art is removed from why and tips. The why now dates the fort to 1551.
- mangeshi-temple: the 1560 move and the lamp tower are removed.
- chandreshwar-bhootnath-temple: the Bhoja kings are removed.
- basilica-of-bom-jesus: "Baroque" is removed.
- figueiredo-house: "begun in 1590" is removed.
- partagali-math: "riverside", "Saraswat Vaishnav" and "1400s" are removed.
- sukho-thai: the tip now says two Candolim outlets, not one.

Mention notes reworded because they overstated the source or followed its wording too closely:
- fort-aguada: Homegrown
- house-of-chapora: goa2go
- curlies: Nox
- silent-noise-palolem: goa2go

Small formatting fixes and a dead link:
- chapel-of-our-lady-of-the-mount: the maps query held the area id; it now holds the area name.
- zoya-thai-spa: the website link was removed because the domain has lapsed.

Two full rechecks:
- eat-05 met the two-wrong rule, but it has no tier 1 records, so nothing was rechecked.
- shop-02 was rechecked. Only the citations above were wrong.

## Batches that failed

None. All 24 work-list batches have a file. eat-01, eat-04 and drink-02 were drafted on 30 November, before a usage limit stopped that run. Each passed check-batch then. They are merged here as drafted, except for drink-02's jolene, which this run's check fixed. Both runs ran out of the shared web-search budget, which left some fields unconfirmed and caused one skip, gopal-bambolim.

## Pages that tried to instruct an agent

None. Every agent and checker reported no page text aimed at an agent. The near cases, none of which anyone acted on:
- WebFetch summaries claimed there was agent-directed text on these pages:
  - district.in Gyatso and Ouzo Delmar (eat-06)
  - district.in LPK Waterfront and Thalassa (party-03)
  - thenoxclubs (party-01)
  - palmagoa.com (drink-check)

  Re-fetches or raw-HTML searches found nothing. These were the fetch tool echoing its own prompt.
- Reddit's block page said to log in or use a developer token (party-check). The agent did neither.
- The old Goa Chitra domain, goachitra.com, now redirects to an unrelated domain, colatv.boo. It was not followed; the museum's real site is goachitramuseums.com.
- joeconsbeachshack.com has an unrelated spam link (eat-03). It was ignored.

Rule notes from the agents themselves:
- wellness-02 ran `agent-reach web search` before the built-in search had refused anything, and read Reddit through Arctic Shift.
- Several checkers could not open Reddit, so mention notes that cite only Reddit are unchecked.

## The eat-04 mistake and eat-05

eat-04 reports that it ran eat-05's builder once by mistake, at about 23:08 on 30 November, when that builder produced 14 records. eat-05 shows no sign of it now:
- eat-05.json holds 19 records, all eat-05 keys. None belongs to eat-04, and there are no duplicates.
- I regenerated the eat-05 builder's output into a scratch file and compared it with the batch. Only kailash-parbat and olives-palolem differ, and both differences are the spot-check's coordinate fixes.
- The missing teja-vagator is not from the incident. The builder never had an entry for it.

## Flagged by agents, not changed

- Open status unclear (each has a check-first tip):
  - sanil-porvorim: may have moved and become Sai Krupa
  - gyatso-ashwem: Wanderlog says permanently closed
  - olive-bar-kitchen, antares and gallery-gitanjali: listed as temporarily closed
  - a-and-a-spa-panjim, kramonde-margao, wendell-rodricks-panjim and raeeth
  - terra-conscious: its own site is a placeholder
- Location cited to an LBB list page that may not have coordinates (not checked): ranji-moira, sachas-shop-panjim, arambol-market-road, calangute-market-square.
- dudhsagar-jeep-safari: its price and phone come from a staging subdomain of the operators' site.
- susegado-beer: written as the Mopa airport outlet; its nearest area is about 16 km away.
- Visits by arrangement only: goa-brewing-co, 280-siolim-savio-jon, ranji-moira.
