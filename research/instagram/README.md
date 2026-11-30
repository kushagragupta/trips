# Instagram gig watchlist

Read on 2026-11-30, through `scripts/ig.sh` (`profile` and `post`, public pages only). The run went past midnight, so the last 17 handles carry `readOn` 2026-12-01.

## Handles

- Candidates: 50 (`watchlist-candidates.json`)
- Read: 50
- OK: 48 (all in `watchlist.json`)
- Missing: 2: rrovgoa, budxloft. Instagram showed its page-not-available notice; the venues must post under other handles.
- Private: 0
- Not read: 0

Four OK accounts are dormant or not the venue's own: echo.goa (last post Feb 2025), feira.goa (Nov 2023), firefly_goan_bistro_bar (May 2020), shivavalleyrecords (a fan page, last post Jul 2026).

## Blocking

Instagram did not block the run: no login wall, check or try-later page. Apart from the two missing handles, every profile showed its header and newest posts.

## Files

- `handles.jsonl`: one line per handle read.
- `event-candidates.jsonl`: 85 events dated 2026-12-20 to 2027-01-03, 33 confirmed and 52 rumoured. Rumoured lines are mostly weekly nights projected onto dates the posts did not name.
- `watchlist.json`: `handle`, `kind`, `note` for every OK handle. `placeId` is added once the place records exist.

Consolidation: 7 lines (Leopard Valley) lacked `type` and were given `party`. No duplicate events and no dates outside the window, so nothing went to `rejected.jsonl`.

## Events by date

| Date | Time | Title | Venue | Status | Handle |
|---|---|---|---|---|---|
| 2026-12-20 | 10:00 | Panjim Playhouse Store - makers' collective shop | Sunaparanta Goa Centre for the Arts | confirmed | sunaparanta_goa |
| 2026-12-20 | 10:00 | Sharp Needles, Sharper Tongues - group exhibition | Sunaparanta Goa Centre for the Arts | confirmed | sunaparanta_goa |
| 2026-12-20 | 21:00 | The Sunday Roar | Leopard Valley | rumoured | leopardvalleygoa |
| 2026-12-20 | - | Casa Bacardi (day 2) | W Goa | rumoured | whatshappening365_goa |
| 2026-12-20 | - | Hilltop Sunday session | Hilltop | rumoured | hilltopgoa |
| 2026-12-20 | - | Krank weekender (day 3) | Dynamo | confirmed | dynamo.goa |
| 2026-12-20 | - | Mojito Sunday | Cohiba | rumoured | cohibagoa |
| 2026-12-20 | - | Portrait of An Artist - Rohit Chawla photography exhibition | Museum of Goa | confirmed | museumofgoa |
| 2026-12-20 | - | Serendipity Arts Festival (final day) | not named (Panjim) | rumoured | serendipityartsfestival |
| 2026-12-21 | - | Full Spectrum (Monday series) | House of Chapora | rumoured | houseofchapora |
| 2026-12-21 | - | Hungover Mondays | Dynamo | rumoured | partyhunt |
| 2026-12-22 | - | Boshed Tuesday | Raeeth (Iriss Room) | rumoured | raeethgoa |
| 2026-12-22 | - | Skank It reggae night | Twice in Nature | rumoured | twice_in_nature_arambol |
| 2026-12-23 | 17:00 | Arambol Bazaar - food and art market | Twice in Nature | rumoured | twice_in_nature_arambol |
| 2026-12-23 | 19:00 | BeyondReel movie night | Thalassa Beach Boutique Resort | rumoured | thalassabeachgoa |
| 2026-12-23 | 21:00 | Cosmo Nights | Cohiba | rumoured | cohibagoa |
| 2026-12-23 | - | Illu Ritual Crew night with Anarkrya | Ocean Pirates Cafe | confirmed | oceanpiratescafe |
| 2026-12-23 | - | Play Late \| Midweek Social | JUNA | rumoured | junagoa |
| 2026-12-24 | 21:00 | Almost Human - Thursday techno night | Raeeth (Iriss Room) | rumoured | raeethgoa |
| 2026-12-24 | - | Anam Cara Festival 2026 (day 1) | DPedro | confirmed | anamcarafestival |
| 2026-12-24 | - | INDIGOA Thursday night | Twice in Nature | rumoured | twice_in_nature_arambol |
| 2026-12-24 | - | Thirsty Thursday | Cohiba | rumoured | cohibagoa |
| 2026-12-25 | 17:00 | The Goa Collective Bazaar - Friday market | Hilltop | rumoured | thegoacollectivebazaar |
| 2026-12-25 | 18:00 | Bollywood Sundowner | Club Tito's | rumoured | clubtitosgoaofficial |
| 2026-12-25 | 21:00 | Blockbuster Friday - Bollywood night | Cohiba | rumoured | cohibagoa |
| 2026-12-25 | 21:00 | Friday live music at The Quarter Bar | Cavala | rumoured | cavalagoa |
| 2026-12-25 | 21:00 | Jungle Riot - Friday night | Leopard Valley | rumoured | leopardvalleygoa |
| 2026-12-25 | - | Anam Cara Festival 2026 (day 2) | DPedro | confirmed | anamcarafestival |
| 2026-12-25 | - | MAHAUL by N'VEVIBE (day 1) | Dynamo | confirmed | dynamo.goa |
| 2026-12-26 | 18:00 | Bolo Bolo Bollywood with RIHYA | Club Tito's | rumoured | clubtitosgoaofficial |
| 2026-12-26 | 19:30 | Silent South headset trance party | The Mount | rumoured | southgoalife |
| 2026-12-26 | 20:00 | Re-Psycle \| Psy 30.0 | House of Chapora | confirmed | houseofchapora |
| 2026-12-26 | 21:00 | Retro Saturday | Cohiba | rumoured | cohibagoa |
| 2026-12-26 | 21:00 | Valleywood Saturday - Bollywood night | Leopard Valley | rumoured | leopardvalleygoa |
| 2026-12-26 | - | Anam Cara Festival 2026 (day 3) | DPedro | confirmed | anamcarafestival |
| 2026-12-26 | - | MAHAUL by N'VEVIBE (day 2) | Dynamo | confirmed | dynamo.goa |
| 2026-12-26 | - | Saturday Night Jazz | The Rice Mill | rumoured | thericemill |
| 2026-12-27 | 18:00 | Bolo Bolo Bollywood with RUHI | Club Tito's | rumoured | clubtitosgoaofficial |
| 2026-12-27 | 21:00 | The Sunday Roar | Leopard Valley | rumoured | leopardvalleygoa |
| 2026-12-27 | - | MAHAUL by N'VEVIBE (day 3) | Dynamo | confirmed | dynamo.goa |
| 2026-12-27 | - | Mojito Sunday | Cohiba | rumoured | cohibagoa |
| 2026-12-27 | - | SeptOM Festival 2026 (day 1) | Hilltop | confirmed | septomgathering |
| 2026-12-28 | 18:00 | Bolo Bolo Bollywood with AK 47 | Club Tito's | confirmed | clubtitosgoaofficial |
| 2026-12-28 | - | Amnesia World Tour - Goa | Thalassa Beach Boutique Resort | confirmed | thalassabeachgoa |
| 2026-12-28 | - | BLOND:ISH India Tour 2026 - Goa | not named | confirmed | nichoexperience |
| 2026-12-28 | - | Full Spectrum (Monday series) | House of Chapora | rumoured | houseofchapora |
| 2026-12-28 | - | Hungover Mondays | Dynamo | rumoured | partyhunt |
| 2026-12-28 | - | SeptOM Festival 2026 (day 2) | Hilltop | confirmed | septomgathering |
| 2026-12-29 | 18:00 | Bolo Bolo Bollywood with Curly M | Club Tito's | confirmed | clubtitosgoaofficial |
| 2026-12-29 | - | Boshed Tuesday | Raeeth (Iriss Room) | rumoured | raeethgoa |
| 2026-12-29 | - | HOME Festival (day 1) | not named (Vagator) | confirmed | homefestival.in |
| 2026-12-29 | - | SeptOM Festival 2026 (day 3) | Hilltop | confirmed | septomgathering |
| 2026-12-29 | - | Skank It reggae night | Twice in Nature | rumoured | twice_in_nature_arambol |
| 2026-12-30 | 17:00 | Arambol Bazaar - food and art market | Twice in Nature | rumoured | twice_in_nature_arambol |
| 2026-12-30 | 18:00 | Bolo Bolo Bollywood with DJ Akhtar | Club Tito's | confirmed | clubtitosgoaofficial |
| 2026-12-30 | 19:00 | BeyondReel movie night | Thalassa Beach Boutique Resort | rumoured | thalassabeachgoa |
| 2026-12-30 | 21:00 | Cosmo Nights | Cohiba | rumoured | cohibagoa |
| 2026-12-30 | - | HOME Festival (day 2) | not named (Vagator) | confirmed | homefestival.in |
| 2026-12-30 | - | Play Late \| Midweek Social | JUNA | rumoured | junagoa |
| 2026-12-31 | 18:00 | Club Tito's NYE '27 | Club Tito's | confirmed | clubtitosgoaofficial |
| 2026-12-31 | 20:00 | Chapora Reloaded - New Year's Eve 2027 | House of Chapora | confirmed | houseofchapora |
| 2026-12-31 | 20:00 | Chasing 2027 - New Year's Eve at LPK Waterfront | LPK Waterfront | confirmed | lpkwaterfront |
| 2026-12-31 | 21:00 | Almost Human - Thursday techno night | Raeeth (Iriss Room) | rumoured | raeethgoa |
| 2026-12-31 | 21:00 | The Champagne Shot - New Year's Eve | Hammerzz Nightclub | confirmed | hammerzznightclub |
| 2026-12-31 | - | INDIGOA Thursday night | Twice in Nature | rumoured | twice_in_nature_arambol |
| 2026-12-31 | - | Massano - New Year's Eve | Gate No 3 | confirmed | nichoexperience |
| 2026-12-31 | - | Thirsty Thursday | Cohiba | rumoured | cohibagoa |
| 2027-01-01 | 17:00 | The Goa Collective Bazaar - Friday market | Hilltop | rumoured | thegoacollectivebazaar |
| 2027-01-01 | 18:00 | Bollywood Sundowner | Club Tito's | rumoured | clubtitosgoaofficial |
| 2027-01-01 | 21:00 | Blockbuster Friday - Bollywood night | Cohiba | rumoured | cohibagoa |
| 2027-01-01 | 21:00 | Friday live music at The Quarter Bar | Cavala | rumoured | cavalagoa |
| 2027-01-01 | 21:00 | Jungle Riot - Friday night | Leopard Valley | rumoured | leopardvalleygoa |
| 2027-01-02 | 03:00 | Satellite Beachside 10th edition - sunrise session (day 1) | Malaga | confirmed | satellitebeachside |
| 2027-01-02 | 16:00 | Satellite Beachside 10th edition - sundowner session (day 1) | Thalassa Beach Boutique Resort | confirmed | satellitebeachside |
| 2027-01-02 | 19:30 | Silent South headset trance party | The Mount | rumoured | southgoalife |
| 2027-01-02 | 21:00 | Retro Saturday | Cohiba | rumoured | cohibagoa |
| 2027-01-02 | 21:00 | Valleywood Saturday - Bollywood night | Leopard Valley | rumoured | leopardvalleygoa |
| 2027-01-02 | - | Saturday Night Jazz | The Rice Mill | rumoured | thericemill |
| 2027-01-02 | - | Zamna Goa (day 1) | Gate No 3 | confirmed | nichoexperience |
| 2027-01-03 | 03:00 | Satellite Beachside 10th edition - sunrise session (day 2) | Malaga | confirmed | satellitebeachside |
| 2027-01-03 | 16:00 | Satellite Beachside 10th edition - sundowner session (day 2) | Thalassa Beach Boutique Resort | confirmed | satellitebeachside |
| 2027-01-03 | 21:00 | The Sunday Roar | Leopard Valley | rumoured | leopardvalleygoa |
| 2027-01-03 | - | Hilltop Sunday session | Hilltop | rumoured | hilltopgoa |
| 2027-01-03 | - | Mojito Sunday | Cohiba | rumoured | cohibagoa |
| 2027-01-03 | - | Zamna Goa (day 2) | Gate No 3 | confirmed | nichoexperience |

## Next run

First re-run the Instagram check in `research/ACCESS.md`. Then re-read the accounts whose Christmas and New Year plans were not posted yet (hilltopgoa, w_goa, titliegoa, saludgoa, soul.travelling, serendipityartsfestival, oceanpiratescafe), and find the real handles for RROV and The Loft from their websites, not Instagram search.
