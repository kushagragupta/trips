# Data finish: the complete staging set

Built on 2026-12-01 in `research/staging/goa/`. Both validator runs pass:

- `pnpm exec tsx scripts/validate-data.ts research/staging/goa --no-sample` printed "content ok: 435 places, 115 events, 12 lists, 13 guides".
- The same command with `--links` exits 0. It found no dead links and 13 warnings.

The rebuild script is `build.py` in the session scratchpad. It rebuilds every file below from the files that own the data.

## Counts by file

| File | Count |
|---|---|
| meta.json | `sample` removed. `generatedOn` and `eventsRefreshedOn` are 2026-12-01. Window (20 Dec to 3 Jan) and the 15 sun rows unchanged |
| areas.json | 39 |
| places/ | 435: eat 130, drink 55, culture 49, beach 46, party 45, shop 45, wellness 25, adventure 20, daytrip 20. By tier: 154 tier 1, 273 tier 2, 8 tier 3 |
| events.json | 115: 70 confirmed, 45 rumoured, none sold out or cancelled |
| lists.json | 12: 8 published, 4 compiled |
| guides.json | 13 guides, 128 steps |
| instagram-watchlist.json | 44 handles (27 venues, 10 promoters, 7 listings), 25 of them linked to a place |

Places are the 24 category batches plus the 9 records from `extra-01`, sorted by tier and then by score. The watchlist leaves out echo.goa, feira.goa, firefly_goan_bistro_bar and shivavalleyrecords.

## Events by start date

| Date | Confirmed | Rumoured |
|---|---|---|
| 19 Dec (these run into the 20th) | 3 | 0 |
| 20 Dec | 5 | 3 |
| 21 Dec | 0 | 0 |
| 22 Dec | 0 | 0 |
| 23 Dec | 2 | 3 |
| 24 Dec | 6 | 12 |
| 25 Dec | 7 | 4 |
| 26 Dec | 4 | 3 |
| 27 Dec | 5 | 3 |
| 28 Dec | 5 | 0 |
| 29 Dec | 4 | 0 |
| 30 Dec | 6 | 3 |
| 31 Dec | 14 | 7 |
| 1 Jan | 2 | 3 |
| 2 Jan | 4 | 2 |
| 3 Jan | 3 | 2 |

Nothing starts on 21 or 22 Dec. Multi-day festivals still cover those days.

## New Year's Eve pass

From `events/nye-checked.json`:

- **Checked:** 100 venues, every place in drink (55) and party (45).
- **Found:** 11 venues. 9 of their events are confirmed: Tito's, Hammerzz, House of Chapora (Chapora Reloaded), Ocean Pirates (Unmada Vara), D-Dropp, HillTop (Enter The Void, which starts on the 30th), Cafe Mambo, LPK Waterfront and Thalassa. 2 are rumoured: UNVRS and SinQ.
- **Not yet announced:** 89 venues.

Seven more NYE events in the file are at venues without a place record: Gate No. 3 (Massano), DPedro, La Alphonso, The Park, Blasco, and the Joy Goa and Paradise dinner cruises.

## Lists

| List | Items |
|---|---|
| Condé Nast Traveller x District Top Restaurant Awards 2026 | 13 |
| Culinary Culture Ultimate Restaurant Ratings 2025-2026 | 11 |
| Tatler Best 20 Restaurants in India 2026 | 3 |
| Tatler Best 20 Bars in India 2026 | 3 |
| Time Out India: The best bars in Goa | 10 |
| Time Out India: The best new restaurants in Goa in 2026 | 11 (6 + 5 new records; Las Hermanas has none) |
| Time Out India: The best things to do in North Goa | 3 (Mati Earth added; The Goan Friend dropped) |
| Rough Guides: Best beaches to visit in Goa | 15 (Anjuna and Vagator added) |
| Reddit favourites (compiled) | 15 |
| Book ahead (compiled) | 18 |
| Best sunsets (compiled) | 15 |
| Hidden gems (compiled) | 15 |

- **Condé Nast note:** now says it is the 2026 edition and that Goa has 13 places on it.
- **Added items:** placed by their position on the source list.
- **Compiled lists' source:** the link shared by the most of the list's places. Mentions the evidence marks negative are not counted.

## Guide steps added

15 traveller-report steps, 3 each in getting-around, scooter-and-car-rental, new-years-eve, dudhsagar and book-ahead. No existing step was changed.

## Link errors fixed

None: the link check found no dead links. It gave 13 warnings, for sites that refuse automated checks:

- **Mentions:** peep-kitchen (Outlook, 503); blive-ebike-tours, vaayu-kula and goa-diving-bogmalo (TripAdvisor, 403); bat-island-pequeno (Travel + Leisure Asia, 403).
- **Map links:** spice-goa and literati-bookshop (`maps.app.goo.gl`, timeout).
- **Own websites:** gallery-gitanjali (403), tattva-spa (403), shamana-spa-grand-hyatt (Hyatt, 429).
- **Fact sources:** shamana-spa-grand-hyatt hours and contact (Hyatt contact page, 429); kamakshi-temple-shiroda contact (utsav.gov.in, 500).
- **Guide link:** scooter-and-car-rental (egazette.gov.in PDF, timeout).

None of the warnings is a booking link.

## For the owner to look at

1. **Two published lists dropped to stay at 12:**
   - Asia's 50 Best Bars 2026: 2 Goa entries, both already on the Tatler and Time Out bar lists.
   - 30 Best Bars India 2025: the older edition, with 4 entries, all of them on other lists.

   Both are still in `lists-published.json` if you want one back in place of a compiled list.
2. **Time Out things to do has 3 of its 7 picks.** The Saligao Passai and Poee breadmaking (Soul Travelling) and the Mulgao folk village (Make It Happen) are not added. The operators' records describe other tours (the Festa de Natal trail and the Fontainhas walk), so linking them would show the wrong tour under a Time Out pick. Say if you want the operators listed anyway.
3. **Book ahead's source was chosen by hand:** Time Out's best bars page. It ties for most shared, and it is the source the booking notes cite. Picked automatically, the source would have been a Reddit thread about the worst restaurants.
4. **Reddit favourites:** 24 places have 5 Reddit links, the most a record keeps. The cut at 15 goes by score, then by all Reddit evidence. The result includes two spas, Snip Salon Spa and Tattva Spa.
5. **Hidden gems:** 11 of the 15 are quiet beaches. That is what the rule gives.
6. **Watchlist:**
   - thericemill is linked to `rice-mill` by hand, because its evidence key (the-rice-mill-morjim) differs from the place id.
   - Four venue handles have no place record to link to: saludgoa, sunaparanta_goa, w_goa and mayan.beachclub.
   - The shiva-valley record in `batches/party-01.json` still links shivavalleyrecords, which the Instagram pass found to be a fan page.
7. **Map links:** `maps.app.goo.gl` does not connect from this machine, though google.com does, so the spice-goa and literati-bookshop map links are unchecked. Open them on a phone.
8. **Events, carried over from the event reports:**
   - **Tito's NYE:** the line-up names Audrey D'silva, but the venue page names no artists. Its titosgoa.com link did pass the link check.
   - **Dynamo:** the place record shares HillTop's coordinates and OSM node.
   - **Ticket links dated in other months:** dpedro-maleficus-noctis-1219 (19 Nov) and dpedro-ritual-of-the-void-1228 (28 Aug).
   - **Possible clash:** two different nights are listed at Ocean Pirates on 23 Dec.
   - **Zamna's venue:** Gate No. 3 on Instagram, Vagator Beach on the official site.
   - **Satellite:** the price covers the whole ticket, not one session.
   - **Headliners:** four tier 2 nights have no named headliner (Velorians, Varca Fiesta, Blasco Snow Ball, Blueberry Hill).
9. **Places from extra-01:**
   - prana-palate's coordinates are approximate.
   - Lovefools and Ninety7 have a closing day and price that District and Time Out disagree on. A tip on each says so.
   - Mati Earth posts no session dates for the trip window.
10. **Guides:** the new steps link Reddit threads that the guide pass could only read through an archive. The link check reached them.
