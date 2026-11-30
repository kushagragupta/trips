# Harvest report: adventure (watersports and adventure)

Run date: 2026-11-30. Evidence file: `research/evidence/adventure.jsonl`. Every line has `"category":"adventure"`.

## What the evidence says

**Spread.** 85 candidates: 44 North Goa, 21 Central (Panaji, Mandovi islands, Mormugao, Mollem), 18 South, 2 outside Goa (Tarkarli, Netrani).

**Operators named, by activity.**
- Scuba: Scuba Evolution India (Anjuna), Dive Goa (Sinquerim), Goa Diving (Bogmalo), Barracuda Diving (Baga), West Coast Adventures (Candolim), Flying Fish (GTDC Calangute). Outside Goa: IISDA at Tarkarli, Netrani trips.
- Kayaking and paddling: Palolem beach vendors (Devas Kayak named), Agonda backwaters (Saleri river), Goa Kayaking (Sal backwaters), Konkan Explorers (Chapora), Beatroute Explorers (Siolim and Chapora), Sahasea (Hollant), Waterwalk India (Mandrem).
- Surf and kite: Surf Wala, Octopus, Vaayu, Swell Cats, Jack's, Salty Soul, Goa Surf School (north); Mumu and Aloha (Agonda); Kiteguru and Kitesurfing Goa.
- Boats and dolphins: Terra Conscious, John's Boat Tours, Crocodile Station (Zuari), Butterfly Beach boats from Palolem and Agonda (Agonda Royal Boating named), Bat Island trips, Sea Eagle Cruises, Aquasail, Champions Yacht Club.
- Treks: Savari and Mainapi waterfalls (Netravali), Dudhsagar, Tambdi Surla, Chorla Ghat, Sonsogor, Mhadei trails, The Goan Friend, Socorro Plateau Trail (Make It Happen), Nature's Nest.
- Cycling: BLive e-bike tours (Divar), Cycling Zens (Chorao, Arpora), road loops from Old Goa and Canacona.
- Other: Tiger Balloon Safaris (Chandor), Jumpin Heights and Goa Bungy (Bicholim), Prince of Sal Water Sports (Mobor).

**Book ahead.** Sources say to reserve: the three Time Out picks (Beatroute kayaking, The Goan Friend trek, Socorro Plateau walk, the last on set dates only), Terra Conscious, Konkan Explorers, John's Boat Tours, BLive tours, dive centres, the balloon, and bungee. Forest treks (Sonsogor, Mainapi, Mollem interior) need forest department permission or a guide from the checkpost.

**Seasonal or closed in late December.**
- Paragliding at Arambol and Keri: all aero sports licences were suspended after two deaths in January 2025. A pilot reported no flying in November 2025, and on 28 November 2026 the press still described the restart as proposed. Treat as closed until confirmed. Hot air ballooning falls under the same rules; one guide says it flies 15 October to 15 May. This needs a fact check.
- White water rafting on the Mhadei: June to September only.
- Kitesurfing at Morjim: reliable wind from mid-January.
- Dudhsagar: by jeep from Kulem October to May; the trek is monsoon-only with a compulsory guide.
- Mainapi waterfall base: opens around November. Surf: small, sometimes flat, in the dry season; fine for lessons.
- Beach watersports, scuba and dolphin boats run October to May.

**Warnings recorded as `neg` (32 lines).**
- Grande Island combo packages: rides of seconds, shallow dunk sold as a dive, advances not refunded. Named: Shivaay Travels, divingscuba.in, Ocean Water Sports (Baga), Atlantis Watersports' Rs 2,000 package.
- Scuba itself: repeated Reddit advice in October and November 2026 that Goa diving is not worth it, more so in December, unless booked with a PADI or SSI centre.
- Calangute and Baga boats: fatal capsize on 25 December 2024 with the boat at double capacity; a banana boat death reported 29 November 2026; touts without ID.
- Cola beach kayaking: crowded, price up to about Rs 700, one report of closure in November 2025.
- Keri paragliding: operator Hike 'n' Fly booked; equipment seized twice in 2025.
- Panjim jetty day cruise, beach jet skis, cheap Sinquerim and Coco beach dolphin boats.

## Limits of this evidence

- YouTube gave one line, from a video description only. No transcript was read.
- Several operator lines rest on review-aggregator pages (Wanderlog, Tripadvisor excerpts), not full review threads. Ratings and prices are leads for the fact check.
- Dates on the six X lines are derived from the post IDs. Four Reddit links use the short form without the title slug.
- Two replies praising Atlantis Watersports and Sea Adventures read like promotion. They are recorded as `mixed` and say so in the note.
- For a few seconds two Reddit archive request streams overlapped when a second batch was queued early. It was stopped and the rest ran one at a time.
- Quora answers could not be read, so no Quora lines.

## Totals

- Lines written: 168
- Distinct candidates: 85 (60 kept by `pnpm score`; 32 neg and 23 mixed lines)
- Sources used: reddit 79, web 66, list 16, x 6, youtube 1
- `pnpm score`: `adventure.json: 168 lines, 85 candidates, 60 kept`, no malformed lines

## Platforms that blocked

- Instagram: not attempted, blocked per `research/ACCESS.md`.
- YouTube: `RATE_LIMITED` on the first transcript request (`HTTP Error 429: Too Many Requests`). Stopped for the run.
- Reddit archive (Arctic Shift): `Too many requests` and `Timeout. Maybe slow down a bit` on subreddit-wide keyword searches (scuba, barracuda), also after retries. Fetching a thread's comments by ID worked throughout.
- Exa (behind `agent-reach web search` and `agent-reach reddit search --backend public-web`): `RATE_LIMITED` late in the run, "You've hit Exa's free MCP rate limit", then "Wait 3599 seconds before retrying this channel". Stopped.
- Quora: sign-in wall, "Quora is only available to signed-in members on your current network".
- Single pages: HTTP 403 from lonelyplanet.com (one article, read through agent-reach instead), indiahikes.com and heraldgoa.in; connection refused from goantales.com; timeout from theculturetrip.com; `agent-reach web read` returned empty text for Tripadvisor pages.

## Instructions seen in fetched content

Nothing was addressed to an AI agent. Two things told the reader to act, and neither was done:
- The Exa rate-limit error said to create an Exa account and API key and change the MCP URL.
- A Reddit post (r/goatravel, 1x0gd3t) was an advert for boat rides at Kadambari Jetty ending "Book your boat ride today". It was not recorded as evidence.
