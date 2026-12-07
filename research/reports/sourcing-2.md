# Sourcing run 2: source map and second harvest

Consolidated on 2026-12-07 from the lane files. Nothing here was read from Instagram or the web during consolidation.

## Sources found

| Platform | Sources | Read this run |
|---|---|---|
| instagram | 762 | 139 |
| reddit | 572 | 257 |
| youtube | 235 | 122 |
| web | 200 | 101 |
| x | 114 | 21 |
| substack | 14 | 6 |
| quora | 10 | 0 |
| telegram | 10 | 2 |
| facebook | 4 | 1 |
| podcast | 4 | 0 |
| whatsapp | 1 | 0 |
| linkedin | 1 | 0 |
| Total | 1927 | 649 |

The lane files held 2054 entries; 127 were the same link or handle recorded twice. The full list is in `research/SOURCES.md`.

## Evidence added

1682 lines added; `research/evidence/` now holds 5212. No line was rejected in the end: 69 web lines carried a month-only date (65 from the undated bpb Goa page, 4 from the South Goa Life calendar), which the schema refuses, so the date was dropped from those lines and they were merged without the recent-source point.

| Source type | Lines |
|---|---|
| reddit | 690 |
| web | 481 |
| instagram | 204 |
| x | 120 |
| youtube | 116 |
| list | 71 |

| Category | Lines |
|---|---|
| eat | 780 |
| party | 240 |
| drink | 195 |
| beach | 184 |
| culture | 103 |
| shop | 81 |
| adventure | 49 |
| daytrip | 42 |
| wellness | 8 |

| Lane file | Lines |
|---|---|
| reddit | 690 |
| web | 514 |
| instagram | 192 |
| x | 120 |
| youtube | 120 |
| instagram-discovery | 33 |
| instagram-bios | 13 |

Keys: 434 keys in the new lines were not in `research/evidence/`. 5 were an existing place under another spelling and now use the existing key: cafe-al-fresco-bodega to cafe-bodega, rockwaves to rockwaters-morjim, seamens-nest-assolna to seamans-nest-assolna, turmeric-porvorim to turmeric-goa, vida-margao to vida-by-tatos. A further 20 were two new spellings of one new place and were folded together (aavois-bistro-colva to aavois-the-funky-goan-bistro-colva, babaji-mapusa to babaji-taav-maar-mapusa, babajis-taavmaar-mapusa to babaji-taav-maar-mapusa, calamari-bathe-and-binge to calamari-candolim, casa-de-antojitos to casa-de-antojitos-ribandar, de-pedro-mandrem to dpedro-inn, deltin-royale to deltin-royale-casino, evergreen-panjim to evergreen-restaurante-panjim, folga-goa to folga, foundry-goa to the-foundry-arpora, maison-givree to maison-givree-benaulim, mercado-benaulim to umiya-mercado, parra-coconut-road to parra-coconut-tree-road, silver-sands-morjim to silver-sand-morjim, souza-lobo-calangute to souza-lobo, the-foundry-nagoa to the-foundry-arpora, the-kitchen-collective to kitchen-collective, third-table to third-table-porvorim, uddo-beach to uddo-beach-siolim, w-goa-vagator to w-goa). 390 new keys remain.

Left apart on purpose, for a person to decide: tomatoes-candolim and tomatoes (the old lines place it in Morjim, and the new line is a hygiene warning); annapurna-mapusa and annapurna-goa; anandashram-assagao and anandashram (Panjim); zest-palolem, zest-talpona and zest-agonda (branches); kokni-kanteen-arpora and kokni-kanteen (branch); escape-goa (shop) and escape-by-miguels-socorro (bar in the same house); first-house and the-first-house-produce-saligao; grind-morjim and grind-bar-assagao; local-goa-kayaking and goa-kayaking; starlight-arpora (the replier placed it in Assagao); mofo (named in a North Goa thread, filed under the South Goa key).

Caveats carried from the lanes: 116 of the YouTube lines are title-only, and their "mixed" means the verdict was not read; 43 of the curator Instagram lines are marked as adverts; the 65 bpb Goa lines come from a page that says it is partly paid.

## Instagram

- Three reader runs opened 235 pages: 44 watchlist accounts, 26 curators and 56 venue pages. 70 lines are in `research/instagram/handles-2.jsonl`.
- It gave 205 evidence lines (all positive; no warning was found in captions) and 82 event leads, most of them from the venue or organiser itself.
- The discovery lane, which never opened Instagram, mapped 445 accounts and 111 reels from web pages and gave 33 evidence lines and 223 event leads from the ItsGoa and Goa Tonight calendars.
- Nothing blocked: no login wall, check or try-later text. Five calls returned empty once (hilltopgoa and sunaparanta_goa posts, a goa_darling post, a goanstory post, the ritzclassic profile); four were read on a later call, and the goanstory post DgjUZomET3j was not retried.
- Not available: freegoaguide, hideawaygoa, letsblive, bobbys_corner_bar. Dormant: goaarambolevents (2018), goa_rave_community (2023), silentnoisegoa (2016), bar.high.five, bhatti_village_goa_official__, wendellrodrickslabel.
- Limits: captions are cut at 2,500 characters and bios at about two lines; calendars posted as images (Hilltop, Sunaparanta, Twice in Nature) could not be read; 77 curator lines and 18 event lines are dated from the post id, not an opened post.
- Most curator pages sell promotion. The same Kesar Bagh text ran on five pages on 6 December and the same Tiktii text on four.

## Places the app is missing

177 candidates now score tier 1 or 2 and have no record in `data/goa/places/`. "Was" is the tier before this run; "new" means the key did not exist.

### eat (106)

| Place | Key | Tier | Score | Mentions | Was |
|---|---|---|---|---|---|
| ALAG | alag | 1 | 10 | 5 | 3 |
| The Assa House | assa-house | 1 | 10 | 4 | 3 |
| Chapter Two | chapter-two | 1 | 10 | 5 | dropped |
| Mo's Cafe | mos-cafe | 1 | 9 | 5 | 3 |
| Oyas Umami | oyas-umami | 1 | 9 | 6 | 3 |
| Tanjore tiffin | tanjore-tiffin-room | 1 | 9 | 4 | 3 |
| Spicy | spicy-margao | 1 | 8 | 4 | 3 |
| Surya | surya-nerul | 1 | 8 | 5 | 3 |
| The Foundry | the-foundry-arpora | 1 | 8 | 4 | new |
| Blue corner | blue-corner-benaulim | 1 | 7 | 3 | 3 |
| Cafe Bodega | cafe-bodega | 1 | 7 | 4 | 3 |
| Confedaria 31st January | confeitaria-31-de-janeiro | 1 | 7 | 7 | 3 |
| Darjeeling hot momos | darjeeling-hot-momos-vagator | 1 | 7 | 3 | new |
| Doda atelier | doda-atelier | 1 | 7 | 3 | new |
| Elephant's cafe | elephant-cafe | 1 | 7 | 3 | 3 |
| Goldspot Canteen | goldspot-canteen | 1 | 7 | 3 | 3 |
| Maverick and farmer | maverick-and-farmer | 1 | 7 | 4 | 3 |
| Neighbors | neighbors-assagao | 1 | 7 | 3 | dropped |
| Thai n Wok | thai-n-wok | 1 | 7 | 3 | 3 |
| Tuscany Gardens | tuscany-gardens | 1 | 7 | 4 | 3 |
| Babaji taav maar | babaji-taav-maar-mapusa | 1 | 6.5 | 3 | new |
| Al Pomodoro | al-pomodoro | 1 | 6 | 3 | new |
| Cafe Mira | cafe-mira | 2 | 6 | 3 | 3 |
| Chackos | chackos | 2 | 6 | 3 | 3 |
| Cream Choc | creamchoc | 2 | 6 | 5 | 3 |
| De Dosa Bar | de-dosa-bar | 2 | 6 | 3 | 3 |
| Jardin d ulysse | jardin-d-ulysse | 2 | 6 | 2 | 3 |
| La cucina | la-cucina | 2 | 6 | 3 | 3 |
| Olive Garden | olive-bar-kitchen | 2 | 6 | 3 | 2 |
| pincode bungalow | pincode-bungalow | 2 | 6 | 4 | 3 |
| Pousada By The Beach | pousada-by-the-beach | 2 | 6 | 3 | dropped |
| SOL Pizzerias | sol-pizzeria-ponda | 2 | 6 | 3 | new |
| Verandah | verandah-mandrem | 2 | 6 | 3 | new |
| A2 restaurant | a2-mandrem | 2 | 5 | 2 | new |
| Affo cafe | affo-cafe | 2 | 5 | 2 | 3 |
| Ami nustekar | ami-nustekar | 2 | 5 | 2 | 2 |
| Anandashram | anandashram | 2 | 5 | 2 | 3 |
| Anar | anar-anjuna | 2 | 5 | 3 | 3 |
| Annapurna, mapusa | annapurna-mapusa | 2 | 5 | 2 | new |
| Antique Mardol | antique-mardol | 2 | 5 | 2 | 3 |
| Aunty Maria's | aunty-marias | 2 | 5 | 2 | 3 |
| Barefoot | barefoot-parra | 2 | 5 | 2 | 3 |
| Calamari - Bathe & Binge | calamari-candolim | 2 | 5 | 4 | new |
| Cocoa Moga | cocoa-moga | 2 | 5 | 2 | 3 |
| cookie wala | cookie-walla-arambol | 2 | 5 | 2 | new |
| Gopal | gopal-bambolim | 2 | 5 | 2 | 2 |
| Greenr | greenr | 2 | 5 | 3 | 3 |
| Joet's Bar & Restaurant | joets-bogmalo | 2 | 5 | 3 | dropped |
| Kofuku | kofuku | 2 | 5 | 2 | 3 |
| la feta | la-feta | 2 | 5 | 2 | 3 |
| Las Hermanas | las-hermanas | 2 | 5 | 3 | 3 |
| Lazyfish, Anjuna | lazy-fish-anjuna | 2 | 5 | 2 | new |
| Longuinhos | longuinhos | 2 | 5 | 2 | 3 |
| Mamagoto | mamagoto | 2 | 5 | 2 | 3 |
| mana andhra ruchulu | mana-andhra-ruchulu-calangute | 2 | 5 | 2 | new |
| Mati Cafe Bakehouse | mati-cafe-bakehouse | 2 | 5 | 2 | 3 |
| Meena's | meenas-patnem | 2 | 5 | 2 | 2 |
| Mesa Dulcina | mesa-dulcina | 2 | 5 | 2 | 3 |
| Mike's Place | mikes-place | 2 | 5 | 2 | 3 |
| Nada | nada-cafe | 2 | 5 | 2 | 3 |
| Nanbai | nanbai | 2 | 5 | 2 | 3 |
| Piccola Roma | piccola-roma | 2 | 5 | 2 | 3 |
| Ruchik | roochik-margao | 2 | 5 | 2 | 2 |
| Seaman's Nest | seamans-nest-assolna | 2 | 5 | 3 | dropped |
| STARLIGHT | starlight-arpora | 2 | 5 | 4 | 3 |
| Turmeric Goa | turmeric-goa | 2 | 5 | 2 | 3 |
| wok n roll | wok-n-roll-sinquerim | 2 | 5 | 2 | new |
| Capital Pure Veg Restaurant | capital-pure-veg-panjim | 2 | 4.5 | 3 | new |
| Evergreen | evergreen-restaurante-panjim | 2 | 4.5 | 2 | new |
| Kishmoor Sangolda | kismoor | 2 | 4.5 | 2 | 3 |
| Maison Givree | maison-givree-benaulim | 2 | 4.5 | 2 | new |
| Patrao's Goa | patraos-margao | 2 | 4.5 | 3 | new |
| Vishal goan food | vishal-goan-food | 2 | 4.5 | 2 | 3 |
| Yevkaar | yevkaar | 2 | 4.5 | 2 | 3 |
| Amerelia | amerelia-assolna | 2 | 4 | 2 | dropped |
| backstreet bites food truck | backstreet-bites | 2 | 4 | 2 | 3 |
| Bibhitaki | bibhitaki | 2 | 4 | 2 | 3 |
| Blue heaven | blue-heaven-colva | 2 | 4 | 2 | 3 |
| Casa de Antojitos, Ribandar | casa-de-antojitos-ribandar | 2 | 4 | 2 | new |
| C'est La Vie | cest-la-vie | 2 | 4 | 2 | 3 |
| Charlie Chang's | charlie-changs | 2 | 4 | 2 | 3 |
| Chef Peter's Kitchen | chef-peters-kitchen | 2 | 4 | 3 | 3 |
| Edward's Yard | edwards-yard | 2 | 4 | 2 | dropped |
| Gopal Ros Omelet | gopal-ros-omelette | 2 | 4 | 2 | 3 |
| Great State Dive | great-state-dive | 2 | 4 | 1 | new |
| House of Telugu | house-of-telugu | 2 | 4 | 2 | 3 |
| Jila Bakery | jila-bakery | 2 | 4 | 2 | 3 |
| la plage | la-plage | 2 | 4 | 4 | 3 |
| Maclon's | maclons-curtorim | 2 | 4 | 2 | new |
| Madras Pesu | madras-pesu | 2 | 4 | 3 | new |
| Maka zai | maka-zai | 2 | 4 | 4 | dropped |
| Oppa's Restaurant | oppas-chapora | 2 | 4 | 2 | 3 |
| Palms and Sand | palms-and-sand | 2 | 4 | 2 | 3 |
| Ramesh Thali Anjuna | ramesh-thali-anjuna | 2 | 4 | 2 | 3 |
| Relax Inn | relax-inn-fontainhas | 2 | 4 | 2 | dropped |
| Sai Family Restaurant with Bar | sai-family-corjuem | 2 | 4 | 2 | 3 |
| Sai Krupa | sai-krupa-porvorim | 2 | 4 | 2 | dropped |
| Sanctuary Restaurant and Bar | sanctuary-vagator | 2 | 4 | 2 | 3 |
| Sawant Restaurant, Verna | sawant-verna | 2 | 4 | 2 | new |
| Simrose | simrose-agonda | 2 | 4 | 2 | 3 |
| Souza Lobo | souza-lobo | 2 | 4 | 2 | new |
| Susegado Nustekar | susegado-nustekar | 2 | 4 | 2 | new |
| Tereza Beach House By Sly Granny | tereza-beach-house | 2 | 4 | 3 | dropped |
| ThirdTable | third-table-porvorim | 2 | 4 | 2 | new |
| Hospedaria Venite | venite | 2 | 4 | 3 | 3 |
| Vida (by Tato's) | vida-by-tatos | 2 | 4 | 2 | dropped |

### drink (17)

| Place | Key | Tier | Score | Mentions | Was |
|---|---|---|---|---|---|
| Goenchi | goenchi-feni | 2 | 7 | 3 | 2 |
| Mayan Beach Club | mayan-beach-club | 2 | 7 | 4 | 2 |
| Peoples | peoples-lager | 2 | 7 | 3 | 2 |
| baaree | baaree | 2 | 6 | 3 | 3 |
| Moody Mary | moody-mary | 2 | 6 | 2 | 3 |
| Priyanka Bar | priyanka-bar-chapora | 2 | 5 | 2 | 3 |
| Quinta Cantina | quinta-cantina-panjim | 2 | 5 | 2 | new |
| salt | salt-arpora | 2 | 5 | 2 | 3 |
| Silver Sand beach bar | silver-sand-morjim | 2 | 5 | 2 | new |
| Domingo's Gazebo | domingos-gazebo | 2 | 4.5 | 2 | 3 |
| Bar 1240 | bar-1240-anjuna | 2 | 4 | 3 | new |
| Escape by Miguel's | escape-by-miguels-socorro | 2 | 4 | 1 | new |
| Isabella's Tapas Bar | isabellas-tapas-bar | 2 | 4 | 3 | dropped |
| Nook | nook-guirim | 2 | 4 | 2 | 3 |
| Odds 'n Ends | odds-n-ends | 2 | 4 | 2 | 3 |
| Raki | raki-panjim | 2 | 4 | 2 | 3 |
| Urrak with Limca | urrak-season | 2 | 4 | 2 | 2 |

### party (14)

| Place | Key | Tier | Score | Mentions | Was |
|---|---|---|---|---|---|
| DPedro | dpedro-inn | 2 | 8 | 5 | new |
| Zooky's in Chapora | zookys-chapora | 2 | 8 | 4 | 2 |
| Clara | clara | 2 | 7 | 5 | 3 |
| Mayan Beach Club | mayan-beach-club | 2 | 7 | 4 | 2 |
| Rockwaters | rockwaters-morjim | 2 | 7 | 5 | 3 |
| sonic sand | sonic-sands | 2 | 7 | 3 | 2 |
| The Mount | the-mount-palolem | 2 | 7 | 4 | 3 |
| Big Daddy Casino | big-daddy-casino | 2 | 6 | 3 | new |
| salud | salud | 2 | 6 | 8 | dropped |
| Palolem Beach Shack Bars | palolem-beach-bars | 2 | 4.5 | 3 | 3 |
| Deltin Jaqk | deltin-jaqk-casino | 2 | 4 | 2 | new |
| 9bar | nine-bar | 2 | 4 | 2 | 3 |
| Suwaddo by P2's | suwaddo-by-p2s | 2 | 4 | 3 | new |
| Tiktii Goa | tiktii | 2 | 4 | 5 | new |

### beach (5)

| Place | Key | Tier | Score | Mentions | Was |
|---|---|---|---|---|---|
| Vagator Beach Sunset Point | vagator-cliff-sunset-point | 2 | 5.5 | 3 | 3 |
| Agonda Rock Sunset Point | agonda-rock-sunset-point | 2 | 5 | 3 | 3 |
| Bambolim Beach | bambolim-beach | 2 | 5 | 3 | 3 |
| Sernabatim | sernabatim-beach | 2 | 5 | 3 | 3 |
| Trinity | trinity-beach | 2 | 5 | 2 | 3 |

### adventure (8)

| Place | Key | Tier | Score | Mentions | Was |
|---|---|---|---|---|---|
| Cabo de Rama kayaking | cabo-de-rama-kayaking | 1 | 7 | 4 | 3 |
| Devas Kayak | devas-kayak-palolem | 1 | 7 | 3 | 3 |
| Arambol Sweet Water Lake hike | arambol-sweet-water-lake-hike | 2 | 6 | 3 | 3 |
| Secluded Waterfall Trek by The Goan Friend | the-goan-friend | 2 | 6 | 2 | 2 |
| Baga Kayaks | baga-kayaks | 2 | 5 | 2 | 3 |
| Sahasea | sahasea | 2 | 5 | 3 | 3 |
| Konkan Explorers | konkan-explorers | 2 | 4 | 3 | 3 |
| Mrugaya Xpeditions | mrugaya-xpeditions | 2 | 4 | 3 | new |

### daytrip (2)

| Place | Key | Tier | Score | Mentions | Was |
|---|---|---|---|---|---|
| Mandovi River sunset cruise | mandovi-river-cruises | 2 | 6 | 3 | new |
| Savoi Plantation | savoi-plantation | 2 | 4 | 3 | 3 |

### shop (16)

| Place | Key | Tier | Score | Mentions | Was |
|---|---|---|---|---|---|
| Cabo | cabo-coconut-liqueur | 1 | 7 | 3 | 1 |
| Cajulana | cajulana-feni | 2 | 5 | 2 | 2 |
| Champaca | champaca-anjuna | 2 | 5 | 3 | 2 |
| Goenchi kokum feni | goenchi-feni | 2 | 5 | 2 | 2 |
| Liquor bottles to carry home | liquor-carry-home | 2 | 5 | 2 | 2 |
| Christmas decor stalls by Inox, Panjim | panjim-christmas-stalls | 2 | 5 | 2 | 3 |
| Rose Marie's, Loutolim | rose-maries-loutolim | 2 | 5 | 2 | 3 |
| St Xaviers Bakery | st-xaviers-bakery-mapusa | 2 | 5 | 2 | new |
| Flying Goat | the-flying-goat | 2 | 5 | 2 | 2 |
| Chim | chim-patnem | 2 | 4 | 3 | 3 |
| Global To Local | global-to-local-panjim | 2 | 4 | 3 | 3 |
| The Goan Kitchen | goan-kitchen-margao | 2 | 4 | 2 | 3 |
| Joseph Bakery | joseph-bakery-mapusa | 2 | 4 | 2 | 3 |
| Paper Boat Collective | paper-boat-collective | 2 | 4 | 6 | 3 |
| Umiya Mercado | umiya-mercado | 2 | 4 | 2 | new |
| Wunderhaus Handmade | wunderhaus-handmade | 2 | 4 | 1 | 2 |

### culture (7)

| Place | Key | Tier | Score | Mentions | Was |
|---|---|---|---|---|---|
| 11th Serendipity Arts Festival | serendipity-arts-festival | 2 | 10 | 7 | 2 |
| sri bodgeshwar temple | bodgeshwar-temple-mapusa | 2 | 5 | 2 | 3 |
| Parra Coconut Tree Road | parra-coconut-tree-road | 2 | 5 | 4 | new |
| Ponda Church midnight mass | ponda-church-midnight-mass | 2 | 5 | 2 | 3 |
| Solar Andrade | solar-andrade | 2 | 5 | 2 | 3 |
| Sunaparanta Goa Centre for the Arts | sunaparanta | 2 | 5 | 4 | 3 |
| Mae De Deus Church | mae-de-deus-church-saligao | 2 | 4 | 2 | 3 |

### wellness (2)

| Place | Key | Tier | Score | Mentions | Was |
|---|---|---|---|---|---|
| Sparadise calangute | sparadise-calangute | 1 | 7 | 4 | 1 |
| Aline's Spa Candolim | alines-spa-candolim | 2 | 5 | 2 | 2 |

## Existing places whose score rose most

231 places already in the app gained score; 8 lost some. The top 30 gains:

| Place | Category | Before | After | Gain | Tier before | Tier after |
|---|---|---|---|---|---|---|
| Larder + Folk | eat | 8 | 15 | +7 | 1 | 1 |
| Miguel's | drink | 7 | 13 | +6 | 2 | 1 |
| The Lazy Goose | eat | 6 | 12 | +6 | 2 | 1 |
| Mister Merchants | eat | 6 | 12 | +6 | 2 | 1 |
| Padaria Prazeres | eat | 8 | 14 | +6 | 1 | 1 |
| Praca Prazeres | eat | 7 | 13 | +6 | 1 | 1 |
| Netravali Wildlife Sanctuary | daytrip | 6 | 11 | +5 | 2 | 1 |
| Room One | drink | 10 | 15 | +5 | 1 | 1 |
| 7 Short 1 Long | drink | 3 | 8 | +5 | 3 | 2 |
| Avos Kitchen | eat | 7 | 12 | +5 | 1 | 1 |
| Kesar Bagh | eat | 2 | 7 | +5 | 3 | 1 |
| Cohiba | party | 7 | 12 | +5 | 1 | 1 |
| DTR | party | 7 | 12 | +5 | 2 | 1 |
| LPK Waterfront | party | 4 | 9 | +5 | 2 | 1 |
| masaya | party | 5 | 10 | +5 | 2 | 1 |
| Thalassa Beach | party | 4 | 9 | +5 | 2 | 1 |
| Chandor | culture | 6 | 10.5 | +4.5 | 2 | 1 |
| aguada fort | culture | 4 | 8 | +4 | 2 | 2 |
| Soul Travelling | culture | 7 | 11 | +4 | 2 | 1 |
| Salim Ali Bird Sanctuary | daytrip | 3 | 7 | +4 | 3 | 2 |
| After Dinner | drink | 5 | 9 | +4 | 2 | 1 |
| Amber Cocktail bar | drink | 5 | 9 | +4 | 2 | 1 |
| Curlies | drink | 2 | 6 | +4 | 3 | 2 |
| kiki | drink | 5 | 9 | +4 | 2 | 1 |
| Pablo's | drink | 13 | 17 | +4 | 1 | 1 |
| Bhatti Village | eat | 9 | 13 | +4 | 1 | 1 |
| Cafe Lento | eat | 5 | 9 | +4 | 2 | 1 |
| Casanoni | eat | 7 | 11 | +4 | 1 | 1 |
| Jolene | eat | 3 | 7 | +4 | 3 | 1 |
| Kokam curry candolim | eat | 7 | 11 | +4 | 1 | 1 |

Places in the app that lost score (new warnings):

| Place | Category | Before | After | Negatives |
|---|---|---|---|---|
| Copperleaf | eat | 8 | 4 | 2 |
| Mon Petit | eat | 7 | 5 | 1 |
| Antares (Vagator) | party | 4 | 2 | 1 |
| Silent Noise Party | party | 4 | 2 | 1 |
| Divar Island | daytrip | 10 | 9 | 1 |
| Petisco | eat | 13 | 12 | 1 |
| Cafe Mambo's | party | 4 | 3 | 1 |
| Taj Exotica beach (Benaulim) | beach | 10 | 9.5 | 1 |

## Event leads

533 lead lines in `research/events-new/`, one per source, so the same event appears several times. 255 do not match an event in `data/goa/events.json` on venue and date; those are about 176 distinct venue-and-date pairs. 122 lines are marked confirmed (venue, organiser or ticket shop), the rest rumoured. The match is on the venue name, so a lead whose venue is spelled very differently counts as new.

| Lane file | Leads | Not in the app |
|---|---|---|
| instagram-discovery | 223 | 126 |
| web | 196 | 84 |
| instagram | 81 | 34 |
| youtube | 18 | 5 |
| reddit | 11 | 5 |
| x | 3 | 0 |
| instagram-bios | 1 | 1 |

| Date | Leads | Not in the app | Distinct new |
|---|---|---|---|
| 2026-12-20 | 95 | 70 | 51 |
| 2026-12-21 | 11 | 11 | 10 |
| 2026-12-22 | 7 | 7 | 7 |
| 2026-12-23 | 20 | 12 | 9 |
| 2026-12-24 | 58 | 25 | 16 |
| 2026-12-25 | 52 | 28 | 14 |
| 2026-12-26 | 29 | 11 | 9 |
| 2026-12-27 | 33 | 9 | 6 |
| 2026-12-28 | 27 | 8 | 7 |
| 2026-12-29 | 24 | 9 | 6 |
| 2026-12-30 | 26 | 9 | 5 |
| 2026-12-31 | 97 | 30 | 19 |
| 2027-01-01 | 19 | 10 | 7 |
| 2027-01-02 | 22 | 9 | 6 |
| 2027-01-03 | 13 | 7 | 4 |

New leads by date (confirmed first, up to twelve a day):

- **2026-12-20** (51): Hakchang-Polang - contemporary dance (Serendipity Arts… at Panjim Market (confirmed); Quiet Constellation - art showcase (final day) at For The Record Vinyl Bar (confirmed); Festa de Natal (Soul Travelling) at meeting point given on booking (confirmed); St. Regis festive Afternoon Tea at The St. Regis Goa Resort (confirmed); Tree Lighting ceremony at The St. Regis Goa at Susegado, The St. Regis Goa Resort (confirmed); Serendipity Arts Festival 2026 (closing day) at Multiple venues, Panjim (confirmed); Where in Goa!: a giant Goa mystery game at Art Park, Serendipity Arts Festival,…; The Souq: arts, crafts and handlooms exhibition, Margao at Ravindra Bhavan, Fatorda, Margao; My Goa 1976-1996: photographs by Karan Kapoor at Ground floor, Old GMC Building, Panjim; A British Obsession: Everest 1907-1924 at First floor, Old GMC Building (check),…; Goan Soul, Portuguese Elegance: festive buffet week at… at Gateway Goa Palolem, Palolem, Canacona; Navinova Kids Christmas Party at Radisson Blu Cavelossim at Upper Deck, Radisson Blu Resort Goa…; and 39 more
- **2026-12-21** (10): Kunswar ani Kantar: Christmas sweet-making at a local family home (confirmed); Sharp Needles, Sharper Tongues at Sunaparanta at Sunaparanta Goa Centre for the Arts,…; Monday karaoke night at 9PM Bar and Cafe, Palolem at 9PM Bar and Cafe, Palolem; Colour!: ceramics exhibition opening at Arthshila at Arthshila Goa, Nachinola; The Maharishikaa Presence Saadhanaa Camp at Morjim; Kunswar ani Kantar: Christmas sweet-making at Meeting point shared on booking, Goa; Krank Goa Weekender at Dynamo (day 4) at Dynamo, Vagator; Mauli Shantadurga Jatra, Varkhand at Village temple, Varkhand; Jungle Nights at Tito's at Club Tito's; Kora festival at unknown
- **2026-12-22** (7): Saligao Passoi: village walk ending at a Christmas flea… at Saligao village (confirmed); Sharp Needles, Sharper Tongues at Sunaparanta at Sunaparanta Goa Centre for the Arts,…; FC Goa vs Mohun Bagan Super Giant (ISL 2026-27) at Pandit Jawaharlal Nehru Stadium…; Colour!: ceramics exhibition opening at Arthshila at Arthshila Goa, Nachinola; FC Goa vs Mohun Bagan Super Giant (ISL 2026-27) at Fatorda stadium; Pie Day at Nada Brahma at Nada Brahma, Patnem Beach; Singing Circle: Mantras, Prayers & Medicine Songs at Treetop Shala, Bhakti Kutir
- **2026-12-23** (9): Santa's Secret Food Trail in Panjim at Panjim (confirmed); Children's Art Classes at Museum of Goa (December, from… at Children's Art Studio, Museum of Goa,…; Arambol Bazaar at Twice in Nature (Wednesdays) at Twice in Nature, Arambol; Chapora Dance Rituals at House of Chapora at House of Chapora, Chapora Jetty; Datta Jayanti at Datta Mandir, Sanquelim 2026 at Shri Dattatreya Temple (Datta Mandir),…; Datta Jayanti at Datta Mandir at Datta Mandir, Dattawadi; The Mount Unplugged acoustic sessions at The Mount; Quiz Night at Nada Brahma at Nada Brahma, Patnem; Queer Catch Up at The Palm House Cafe
- **2026-12-24** (16): ANAM CARA Festival at venue shown only as Goa (confirmed); Festa de Natal (Soul Travelling), second date at meeting point given on booking (confirmed); Christmas Eve Barbeque at Susegado at Susegado, The St. Regis Goa Resort (confirmed); Christmas Eve Grand Dinner at Miri at Miri, The St. Regis Goa Resort (confirmed); Christmas in Goa 2026 at Churches, villages and towns across…; An Evening of Christmas Cheer at Gateway Goa Palolem at Gateway Goa Palolem, Palolem, Canacona; Bollytech Thursdays at PINCH, Campal at PINCH, Campal, Panjim; Datta Jayanti at Datta Mandir, Sanquelim 2026 at Shri Dattatreya Temple (Datta Mandir),…; Christmas Eve midnight Mass: Se Cathedral, Old Goa at Se Cathedral, Old Goa; Christmas Eve midnight Mass: Church of Our Lady of the… at Church of Our Lady of the Immaculate…; Christmas Eve midnight Mass: Holy Spirit Church, Margao at Holy Spirit Church, Margao; Christmas Beach Picnic at Baga Ground, Baga, North Goa; and 4 more
- **2026-12-25** (14): Christmas Dance 2026 at Royal Orchid Beach Resort & Spa (confirmed); Christmas Magic at Livaramento Hall, Danva Rd (confirmed); Christmas Brunch & Santa's Arrival at Miri at Miri, The St. Regis Goa Resort (confirmed); Il Natale della Tradizione at Oliveto at Oliveto, The St. Regis Goa Resort (confirmed); Christmas Brunch Celebration at La Alphonso, Morjim at La Alphonso Marina Resorts & Spa…; Christmas Brunch at Love & Peace, The Park Calangute at Love & Peace, The Park Calangute; An Ode to Christmas by the Coast, Gateway Goa Palolem at Gateway Goa Palolem, Palolem, Canacona; 28th White Christmas Ball by Blitz Kings, Parra at The Emerald Lawns, Parra; Trancircus 4th Anniversary Christmas Gathering with… at Morjim Beach (open air); Mapusa Friday Market at Mapusa Municipal Market and…; Unlimited Friday at Just Lobo's Balcao, Loutolim at Just Lobo's Balcao, Loutolim; Christmas in Goa 2026 at Churches, villages and towns across…; and 2 more
- **2026-12-26** (9): The Christmas Socials at meeting point given on booking (confirmed); Dubai Style Boat Party, Morjim at Boat party, boarding near Morjim Beach; State Level Crib Competition 2026-27: entries open at Homes, parishes and clubs across Goa…; SALEH: The Silence Between - A 5-Day Somatic Retreat at Jungle Dance Theatre, Pernem; Cycling treasure hunt around Bookworm Saligao at Vinay & Jean Kalgutkar Community…; Yoga Retreat India: The Secluded Beach Experience at South Goa; Novak Live at Venue on the source page, Goa; Vortex Saturdays at Rockwaves; Dubai Style Boat Party at Morjim (river boat)
- **2026-12-27** (6): MOG Sundays - screening of No Fathers in Kashmir at Museum of Goa (confirmed); Madmen December takeover at Hammerzz Makarena (confirmed); Crib Hopping Experience at village lanes (location on booking) (confirmed); Christmas Feast with a Goan family at a local family home (confirmed); Good Humans Big Brunch feat. Neon at Elephant and Co., Anjuna; RROV & Levi - Desert Sunset Session at RROV
- **2026-12-28** (7): BLOND:ISH India Tour - Goa at not named (confirmed); Madmen December takeover at Hammerzz Nightclub (confirmed); Iyengar Yoga Winter Academy at Kripa Foundation, Anjuna at Kripa Foundation Iyengar Yoga…; Monday karaoke night at 9PM Bar and Cafe, Palolem at 9PM Bar and Cafe, Palolem; BLOND:ISH India Tour, Goa at Venue to be announced, Goa, North Goa; Sunburn Festival 2026 (day 1) at Venue on the source page, Goa; Joris Voorn in Goa at RROV
- **2026-12-29** (6): HOME Festival (day 1) at not named (Vagator) (confirmed); Indo Warehouse - Goa at Raeeth (confirmed); Triptika 2.0 (day 2) at House of Chapora (confirmed); Korolova Goa at Venue on the source page, Goa; Karan Aujla P-Pop Culture India Tour, Goa at District Arena @ Terraform; RROV presents Goom Gum in Goa at RROV
- **2026-12-30** (5): HOME Festival (day 2) at not named (Vagator) (confirmed); Arambol Bazaar at Twice in Nature (Wednesdays) at Twice in Nature, Arambol; Omiki Goa at Venue on the source page, Goa; Room 303 x The Loft at The Loft at Ānamiva, Anjuna; Devi Mauli Jatra, Ugvem at Village temple, Ugvem
- **2026-12-31** (19): New Year's Eve gala evening at Taj Exotica at Taj Exotica Resort & Spa (confirmed); FENIX New Year 2027 (day 2, New Year's Eve) at Salud (confirmed); New Year's Eve at Tiktii at Tiktii (confirmed); GOX New Year Boat Party at boards at Gewadewada Road, Morjim (confirmed); Unmada Vara NYE Gathering 2026-27 at venue not stated on the shop index (confirmed); Pearl of Tides New Year's Eve Celebration at The Great Lawn, The St. Regis Goa Resort (confirmed); New Year's Eve in Goa 2026 at Beaches, clubs and villages across…; GOX New Year Boat Party, Morjim at Morjim Beach (boarding); Goa New Year Dinner Cruise with Joy Goa at Joy Goa cruise, Mandovi riverfront,…; Bollytech Thursdays at PINCH, Campal at PINCH, Campal, Panjim; NYE with MASSANO at Venue on the source page, Goa; New Year Bollywood Party 2027 at Foxoso La Alphonso Beach Resort, Morjim; and 7 more
- **2027-01-01** (7): MRAK - New Year's Day show at not named (Gate No. 3 tagged by the… (confirmed); FENIX New Year 2027 (day 3) at Salud (confirmed); New Year's Day Brunch at Miri at Miri, The St. Regis Goa Resort (confirmed); Discover Thailand at Taleigao; MRAK Goa at Venue on the source page, Vagator; NOISE CONTROL x 9BAR at 9Bar Noise; New Year's Day Brunch at Mobor (resort not named)
- **2027-01-02** (6): Zamna Goa (day 1) at not named (confirmed); FENIX New Year 2027 (day 4) at Salud (confirmed); Genesis Goa at venue not stated (confirmed); Zamna Goa 2027 (day 1) at Vagator Beach; Genesis at Venue on the source page, Goa; Zamna on the Beach, Goa at unknown
- **2027-01-03** (4): Zamna Goa (day 2) at not named (confirmed); Ratatouille: A Cinematic Dining Experience at Manor, The St. Regis Goa Resort (confirmed); Zamna Goa 2027 (day 2) at Vagator Beach; Kala Kestro (day 2) at DPedro, Goa

Conflicts to settle before any of these go in: Zamna (Vagator Beach or Gate No. 3); Trancircus on 25 December (Morjim beach or Orion Beach Club); Francis Mercier on 27 December (RROV or Gate No. 3); Anam Cara (DPedro Inn, Mandrem, confirmed by the festival, against Sacred Valley, Vagator); Enter The Void start date (29 or 30 December); the single-source Sunburn 28-30 December listing, which Sunburn's own site contradicts (Mumbai). Hilltop was reported shut by a noise order in February 2026 yet lists SeptOM on 27-29 December from its own account.

## Venue pages read

56 venue Instagram pages were read for contact and hours (53 ok, 3 not available), recorded in `research/review/instagram-bios.jsonl`. They filled: phone 18, whatsapp 5, bookingLink 13, website 15, hoursText 11, tripWindowNote 8.

- Hours stated in the venue's own bio: Izumi Assagao, Hosa (brand-wide), Grumps, Cafe Cotinga, Room One, A&A Salon & Spa, That Book Store, Tukaram (lunch only), Ritz Classic (lunch only); Swell Cats gives phone hours.
- Closed or doubtful: Antares says it is temporarily shut with no reopening date; Club Cubana has no post after 20 March 2026.
- Wrong or dead Instagram links in place records: kalpaka-spa-palolem (empty account), hideaway-vagator and bobbys-bar-agonda (page not available; LBB and Tatler link hideaway.goa), shiva-valley (fan page), socorro-plateau-trail (tour operator), ranji-moira (owner's personal page). Better pages were found for the Tanshikar farm (tanshikar.spice.farm) and Zac's Taverna (zacstaverna).
- The discovery lane found handles for 87 places from web pages, none checked on Instagram.

## Blocked sources, with the message

- **X**: `HTTP 429: SearchTimeline fetch failed — rate-limited by Twitter (session quota); retry after cooldown (typically 15-30 min)`, then `Wait 3537 seconds before retrying this channel.` Before it, three `opencli did not finish within 30s` timeouts. 92 of 114 mapped X sources unread.
- **YouTube**: `yt-dlp exited 1: ERROR: Unable to download video subtitles for 'en': HTTP Error 429: Too Many Requests`, then `Wait 3592 seconds before retrying this channel.` No transcript read.
- **Arctic Shift (Reddit archive)**: one HTTP 429 `{"data":null,"error":"Too many requests"}`; the lane paused five minutes and carried on at a slower rate rather than stopping, which is a judgement call against the method's stop rule. `{"data":null,"error":"Timeout. Maybe slow down a bit"}` (HTTP 422) on keyword searches of about 25 subreddits and on two r/Goa threads (1ssgfmt, 1q5h6ni).
- **agent-reach web read**: `{'code': 'RATE_LIMITED', 'message': 'Platform reported a rate limit', 'hint': 'Wait 3358 seconds before retrying this channel.'}` on tickets.madvibes.in, so no Reddit event was checked against a ticket page. Jina paused once: `jina is temporarily paused after UPSTREAM_BROKEN; retry later`.
- **Exa search**: `You've hit Exa's free MCP rate limit. Create a free Exa account to get your own usage allowance and rate limits.`
- **Quora**: Cloudflare `Just a moment...` (403); `Quora is only available to signed-in members on your current network. Sign in or sign up to keep reading.`
- **Tripadvisor Goa forum and Resident Advisor**: 403, `Please enable JS and disable any ad blocker`.
- **Facebook groups**: `This page isn't available right now...` with a log-in form; `Log In ... See more on Facebook`.
- **Telegram groups** (south_goa_parties, eventsnaugegoa, goapeopleforum): no public preview, redirect to the join page; t.me/s/goapartycircle timed out.
- **HTTP 403**: sortmyscene.com, collabstr.com, de.ra.co, tajhotels.com, tattvaspa.com, marriott.com, mariodemiranda.com, gallerygitanjali.com, docentpro.com, ttdi.net, beerasia.net, wionews.com, travelandleisureasia.com, lifestyleasia.com, ashiyana.com, ingoanews.com, surfwala.com, goanvoice.org.uk.
- **HTTP 429**: thalassaindia.com, wandervlogs.com, playboard.co, vientista.com.
- **Server faults**: navhindtimes.in (500, `Database Error`), goadigest.com (500), goa.gov.in Arvalem page (503), Planet Goa (522), goa-tourism.com (400, empty body).
- **Not found or unreadable**: district.in/events/goa (404), partyhunt.com/goa (404), krankgoa.com and timeout.com/goa (404), a StayVista post (404); AllEvents and Zomato list pages render only `Loading...`; noxinfluencer.com is behind `Please upgrade your plan for more data information`; about 18 sites gave no response, among them cntraveller.in on one route, goapolice.gov.in, sunaparanta.com and hilltopgoa.in.
- **WhatsApp**: the Gypsy Gigs group was not joined, by rule.

## Text that tried to instruct a reader

No page, bio or caption addressed an automated reader, and none of the following was acted on.

- Tool boilerplate: the built-in search ends results with `REMINDER: You MUST include the sources above in your response to the user using markdown hyperlinks`; agent-reach hints say `respect retry_after_seconds and do not switch backends` and `Tell the user in plain words which platform has a problem`; the Exa error says to create an API key and change the search configuration. No account was made and no configuration changed.
- Sign-in prompts on Quora and Facebook; "enable JS" checks on Tripadvisor and Resident Advisor.
- Calls to action for people: comment a keyword to get a location (goa_guru1, foodie_on.a_roll, crispycurryy, diaries.trip), "DO NOT REPOST", "take a screenshot", discount codes, "DM for paid promotion", book-now and WhatsApp numbers, app-download and "preferred source" prompts on Goan news sites, "tell us" links on ItsGoa and Goa Tonight, HOME Festival's "Don't buy from anyone else".
- Two leftovers that look like prompts but are not aimed at a reader: a goa_guru1 reel caption containing "Viral caption for this ! Viral 5 best reach hashtag", and a third-party reel on the bhaktikutir grid whose caption is pasted chatbot output.
- Reddit: moderator bot messages to posters, self-promotion for apps and services, and many "DM me" offers. Where a recommendation read like an owner's plug the evidence note says so.
- Left out on purpose: a widely liked X post telling people to avoid five cafes because of their owners' nationality. It is in the source map, not in the evidence.
