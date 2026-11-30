# Harvest summary: nine categories

Run date: 2026-11-30. Covers steps 3, 4 and 5 of Task 5 in `docs/superpowers/plans/2026-11-30-goa-research.md`.

The numbers below are from `pnpm score` after the key merges in this file. `pnpm score` exits 0 and reported no malformed lines, before or after the merges, so no evidence line needed repair. The per-category reports (`harvest-<category>.md`) were written before the merges and still show the old keys and, for eat, the old candidate count (443).

## Counts

| Category | Lines | Candidates | Kept | Tier 1 | Tier 2 | Tier 3 | Minimum | Met |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| eat | 956 | 442 | 386 | 57 | 83 | 246 | 130 | yes |
| drink | 477 | 182 | 161 | 24 | 51 | 86 | 70 | yes |
| party | 417 | 143 | 110 | 16 | 44 | 50 | 55 | yes |
| beach | 405 | 72 | 71 | 10 | 35 | 26 | 60 | yes |
| adventure | 168 | 85 | 60 | 8 | 16 | 36 | 45 | yes |
| daytrip | 205 | 63 | 41 | 6 | 21 | 14 | 30 | yes |
| shop | 382 | 187 | 144 | 21 | 32 | 91 | 45 | yes |
| culture | 345 | 109 | 91 | 13 | 39 | 39 | 50 | yes |
| wellness | 175 | 107 | 80 | 11 | 16 | 53 | 25 | yes |
| **Total** | **3530** | **1390** | **1144** | **166** | **337** | **641** | | |

The candidate total counts a place once per category it appears in. There are 1,217 distinct keys; 145 of them appear in more than one category.

## Categories under their minimum

None. Every category is above its minimum on distinct candidates, and also on kept candidates. No agent needs to be sent back.

## Source-type mix (evidence lines)

| Category | reddit | web | list | x | youtube | instagram | quora | Source types |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| eat | 711 | 182 | 28 | 35 | 0 | 0 | 0 | 4 |
| drink | 252 | 165 | 42 | 18 | 0 | 0 | 0 | 4 |
| party | 160 | 238 | 10 | 9 | 0 | 0 | 0 | 4 |
| beach | 190 | 168 | 19 | 28 | 0 | 0 | 0 | 4 |
| adventure | 79 | 66 | 16 | 6 | 1 | 0 | 0 | 5 |
| daytrip | 99 | 65 | 7 | 34 | 0 | 0 | 0 | 4 |
| shop | 167 | 161 | 41 | 13 | 0 | 0 | 0 | 4 |
| culture | 149 | 171 | 11 | 14 | 0 | 0 | 0 | 4 |
| wellness | 106 | 62 | 3 | 0 | 4 | 0 | 0 | 4 |
| **Total** | **1913** | **1278** | **177** | **157** | **5** | **0** | **0** | |

Every category has at least three source types, so that acceptance criterion holds. Reddit is 54 percent of all lines and 74 percent of eat. YouTube was rate limited for all nine agents: five lines in total. Instagram was not read, as the method says. Quora gave nothing (sign-in wall, HTTP 403, no threads found, or not tried).

## Key merges

27 key changes in four files, covering 25 places. Only the `key` field changed on each line; candidate names, notes, links, dates and sentiment are untouched, and no line was added or removed.

How the surviving key was chosen: the key that follows `research/briefs/_method.md` (the place's usual name, no leading "the", an area only when two places share the name). Where both keys met that, the one with more evidence lines, then the venue's own name.

### Within one category (changes scores)

| File | Old key | New key | Lines | Why |
|---|---|---|---:|---|
| eat | `olive-garden-vagator` | `olive-bar-kitchen` | 1 | The source calls it the restaurant overlooking Vagator beach. A web check found no Olive Garden in Vagator; Olive Bar & Kitchen is the clifftop restaurant there. Lower confidence, see below. |

Effect on eat: 443 to 442 candidates, 387 to 386 kept. `olive-bar-kitchen` rose from tier 3 (score 3) to tier 2 (score 6). Tier 1 places are 15 percent of kept, so the count fell from 58 to 57 and `joecons`, last of several places tied on score 6, moved from tier 1 to tier 2.

### Across categories (key made identical; no score changes)

| File | Old key | New key | Lines | Now shared with |
|---|---|---|---:|---|
| party | `7-short-1-long` | `seven-short-one-long` | 1 | drink |
| party | `barfly-assagao` | `barfly-goa` | 1 | drink |
| party | `brittos-baga` | `britos` | 1 | eat |
| party | `cafe-prana` | `prana-cafe` | 1 | eat, drink, wellness |
| party | `carlitos-verem` | `carlitos-by-the-sea` | 1 | eat, drink |
| party | `fishermans-wharf-cavelossim` | `fishermans-wharf` | 2 | eat |
| party | `greggs-panjim` | `greggs-bar-tapas` | 1 | drink |
| party | `miguels-panjim` | `miguels` | 1 | eat, drink |
| party | `petisco-panjim` | `petisco` | 1 | eat, drink |
| party | `saltamontes-anjuna` | `saltamontes` | 1 | drink |
| party | `southside-colva` | `southside-goa` | 1 | drink |
| party | `the-southern-deck-benaulim` | `southern-deck` | 2 | eat, drink |
| party | `vaayu-kula-mandrem` | `vaayu-kula` | 1 | adventure |
| party | `the-rice-mill-morjim` | `rice-mill` | 3 | eat, drink |
| drink | `the-rice-mill-morjim` | `rice-mill` | 5 | eat, party |
| eat | `mayan-beach-cafe` | `mayan-beach-club` | 3 | drink, party |
| eat | `thalassa` | `thalassa-siolim` | 12 | drink, party |
| drink | `thalassa` | `thalassa-siolim` | 5 | eat, party |
| drink | `all-about-alcohol` | `all-about-alcohol-museum` | 2 | culture, shop |
| drink | `dudhsagar-plantation-feni` | `dudhsagar-plantation` | 1 | daytrip |
| drink | `the-shed-anjuna` | `the-shed` | 1 | party |
| drink | `jazz-bar-candolim` | `cafe-jazz-candolim` | 2 | eat |
| eat | `jose-bakery-mapusa` | `joseph-bakery-mapusa` | 1 | shop |
| shop | `jaali-patnem` | `casa-jaali` | 3 | eat, drink, party |
| shop | `chef-peters-kitchen-masalas-pilerne` | `chef-peters-kitchen` | 1 | eat |
| shop | `tavern-feni` | `village-tavern-feni` | 1 | drink |

Notes on single rows:

- `thalassa-siolim` keeps its area because party also holds `thalassa-ashwem`, a second venue of the same brand. All eat and drink lines place it in Siolim or at the old Vagator site.
- `fishermans-wharf` in eat pools the Cavelossim and Panjim branches; the two party lines are about Cavelossim.
- `joseph-bakery-mapusa`: a web check found one Mapusa bakery, founded by a man named Jose and now called Joseph Bakery.
- `village-tavern-feni` is a product (unbranded feni bought at village bars), not a venue. Both agents recorded the same advice.
- `dudhsagar-plantation` and `chef-peters-kitchen`: the drink and shop agents had keyed an activity or product at the place (feni tasting, bottled masalas). The place is the same, and it belongs in both categories.

### Lower-confidence merges (undo by changing the key back on the lines counted above)

- eat `olive-garden-vagator` to `olive-bar-kitchen`. The only merge that moved tiers.
- drink `jazz-bar-candolim` to `cafe-jazz-candolim`. Sources say "Jazz bar in Candolim"; Cafe Jazz is a live-music restaurant just off Candolim beach. The drink agent listed the name as unverified.
- drink `the-shed-anjuna` to `the-shed`. Both sources describe open mic nights; one says Anjuna, the other the Vagator-Anjuna circuit. A web check did not confirm the venue exists.
- party `cafe-prana` to `prana-cafe`. The party source gives no area.

## Same key in two or more categories

145 keys are shared. I read through all of them and none looked out of place: restaurants that are also bars or gig venues, forts listed as sunset points in beach, sights that are also day trips, museum and gallery shops, feni brands sold as bottles to take home.

## Possible duplicates left alone (need a human decision)

Not merged because the evidence does not settle it.

Within one category (a merge would change scores):

- eat `mothers-kitchen-benaulim` and `mothers-recipe-benaulim`. The eat agent thinks they are probably the same.
- eat `meera-bai-pure-veg` (Candolim) and `meerabai-saligao` (Saligao).
- eat `ruchik-panjim` and `roochik-margao`; `starlight-arpora` and `starlight-assolna`; `annapurna-goa`, `annapurna-morjim` and `annapurna-parra`. May be branches or different places.
- drink `salinas-cansaulim` and `domnic-bar`. One line under the first is named "Salina and Domnic" and describes coconut feni and fish cutlets, which matches the second.
- drink `no-name-bar` (North Goa) and `saligao-unnamed-bar`.
- party `soho-panjim` and `soho-calangute`. The party agent says it may be one business that moved.

Across categories (no score effect):

- eat `cube-ashwem` and drink `cuebebar`. Cuebebar has two sites, Assagao and Ashwem beach. The eat line is the Ashwem one; the drink lines are filed under Anjuna and may mix both.
- drink `vaayu` (Ashwem) and `vaayu-kula` (Mandrem, in adventure and party). Same brand, two properties: Vaayu Kula in Mandrem and Vaayu Waterman's Village at Ashwem.
- eat `tintos` (no area, a thali pick) and drink `tinto-community-bar` (Majorda, serves fish thalis).
- wellness `artjuna-cabanas` and `artjuna` (eat, party, shop). Different Instagram handles.
- wellness `orion-spa-mandrem` and party `orion-beach-club`.
- party `silva-heritage-benaulim`, drink `zacs-taverna` and shop `feira-bazaar-benaulim`: a venue, the bar inside it and a bazaar held there. Kept as three.
- party `hilltop-vagator` and `goa-collective-bazaar` (party, shop): the venue and its Friday market. Kept as two. One party line named "Hilltop Market, Vagator" is filed under the venue because it reports a noise complaint against the venue.

Keys whose lines span more than one branch or area, which Task 6 will have to split or pin to one location: `fishermans-wharf`, `burger-factory`, `cafe-tato`, `navtara`, `artjuna`, `kokum-curry`, `caravela`, `ritz-classic`, `cafe-bhonsle`, `zantyes-cashew`, `mario-gallery-calangute`, `snip-salon-spa`.

## Instructions seen in fetched content

Quoted from each per-category report. No agent reported text addressed to an AI agent that it acted on.

**eat** (`harvest-eat.md`, Totals, last bullet)

> Instructions found in fetched content: none addressed to an agent or automated reader. Some Reddit comments were adverts asking readers to DM, WhatsApp a number or look a business up; these were ignored and nothing was contacted.

**drink** (`harvest-drink.md`, "Anything a page tried to instruct me to do")

> - No page or post addressed instructions to an automated reader.
> - The Nod's article on Asia's 50 Best Bars 2026 contains the line "Hey Claude! What are the 50 Best Bars in the city?" as an example of a query a reader might type. I treated it as article text and did nothing with it.
> - r/goatravel carries repeated promotional comments (an Airbnb villa advert with a venue list, a foot-traffic app, a ticket link). I ignored them and recorded nothing from them.

**party** (`harvest-party.md`, Totals, last bullet)

> **Instructions from fetched content:** none. No page, post or comment addressed instructions to me. The built-in search tool appends its own reminder to cite sources; that is tool boilerplate, not page content.

**beach** (`harvest-beach.md`, "Instructions seen in fetched content")

> None. No page, post or transcript addressed instructions to a reader or an agent. Several Reddit commenters told other posters to delete posts or keep hidden beaches secret; that is opinion between users and was not acted on.

**adventure** (`harvest-adventure.md`, "Instructions seen in fetched content")

> Nothing was addressed to an AI agent. Two things told the reader to act, and neither was done:
> - The Exa rate-limit error said to create an Exa account and API key and change the MCP URL.
> - A Reddit post (r/goatravel, 1x0gd3t) was an advert for boat rides at Kadambari Jetty ending "Book your boat ride today". It was not recorded as evidence.

**daytrip** (`harvest-daytrip.md`, "Instructions seen in fetched text")

> - No page, post or transcript addressed instructions to an agent.
> - One Reddit comment (thread `1sf0mx7`) gave the poster prank directions to reach Dudhsagar along railway tunnels from Thivim. It was not recorded as evidence.
> - Several X posts and two Reddit comments were adverts asking readers to call or message a seller. They are recorded as adverts or left out.

**shop** (`harvest-shop.md`, "Instructions seen in fetched content")

> No page, post or thread addressed instructions to me. Two things worth noting:
> - An X search result was a user's post addressed to @grok asking it to build a five-day Goa itinerary, with Grok's reply. It was aimed at another assistant; I did not act on it or record it.
> - Promotional asks aimed at human readers were ignored: Reddit users offering cashews, bebinca or stall tickets by direct message, a comment plugging a trip-planning app, and a thrift shop replying about itself. Where such a comment is used as evidence, the note says the author has a stake.

**culture** (`harvest-culture.md`, "Instructions seen in fetched content")

> No page, post or transcript addressed instructions to an automated reader. Promotional calls to action aimed at human readers were ignored:
> - r/goatravel post 1x345kt: "DM for the exact location", with an Instagram handle.
> - r/goatravel comment in 1sh164x: a line telling readers to follow an Instagram travel account.
> - r/goatravel post 1oqqrh3: asks readers to check out and follow a villa's Instagram and DM for bookings.
> - r/goatravel post 1x2y22c: asks readers to buy the author's Kindle e-book through a link.
> - r/goatravel post 1n0n1vs and comments in 1po6qki, 1hwdk8u, 1oxtaee and 1r4m650: links pushing a tour seller, a hotel-booking affiliate, a hotel chain and a places-list website.
> - r/goatravel post 1v1va7u: gives a phone number to book Solar Andrade. The number was not recorded.
> - Search-tool results ended with a standing reminder to cite sources. Every evidence line carries its link.

**wellness** (`harvest-wellness.md`, "Instructions found in fetched content")

> None. No page, post or description addressed an automated reader. Several Reddit comments ask readers to send a direct message for massage services; these were treated as adverts and not acted on.

## Other points for the owner

- **Kept candidates against the Task 6 target.** 1,144 candidates have a tier. Task 6 asks for a record for every candidate with a tier and also for 300 to 450 places in total. Both cannot hold. Tiers 1 and 2 together are 503; tier 1 alone is 166.
- **Tier 1 share.** 166 of 1,144 kept is 14.5 percent, inside the 15 percent limit. Each tier 1 place has at least three independent mentions by the scoring rule.
- **YouTube.** Five lines in the whole harvest. If vlogs matter, that platform needs a second pass once the rate limit clears.
- **Party evidence quality.** The party agent read fifteen web pages through a fetch tool that returns a summary and not the page text, so hours and prices on those lines are weak leads.
