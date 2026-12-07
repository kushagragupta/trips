# Walkthrough of the app with real data, 7 December 2026

An agent used the built app as the owner would, before the trip and at nine moments during it, at phone size. Read-only. Item ids W1... are used by the fix plan.

## W1. [wrong-information] Event rows and event pages (Now, Explore date strip, /goa/event/...)

20 events whose own description says "Start time not announced" are drawn with a specific start time, and 11 of them are marked confirmed with nothing flagged. Examples: "Illu Ritual Crew night with Anarkrya", a darkpsy night, shows "9:00 am, Wed 23 Dec" and sits third in Near me at 08:30 that morning in Anjuna as "9:00 am, about 1 min". SeptOM days 2 and 3 show 10:00 am, Parvati Records X-Mas Eve 6:00 pm, Kala Kestro 6:00 pm, Cohiba's theme "nights" 12:30 pm. Three Christmas Eve masses (Don Bosco Panjim, Monte Guirim, Reis Magos) show "6:00 pm, unconfirmed" while their text says "held late at night" and two of the venue pages are named "midnight mass".

**Steps:** Clock 22 Dec 18:00. Open http://localhost:4190/goa/event/ocean-pirates-illu-ritual-1223/ and /goa/event/hilltop-septom-1228/: a time in the header, "Start time not announced" in Why go, no unconfirmed mark. Open /goa/event/don-bosco-panjim-christmas-eve-mass-1224/. Clock 23 Dec 08:30, location Anjuna, Now, Near me.

## W2. [wrong-information] Directions on event pages, Now rows and map pins

34 of 115 events carry the village centre as their position, not the venue, and location is never flagged unconfirmed. Directions is a bare coordinate, so Google Maps names no venue. All ten Gate No. 3 nights, Heya Festival at Salud, Satellite at Malaga Beach Paradise, HOME Festival and Hugel at Echo share one point on Vagator Beach Road (15.599,73.741). Eight DPedro events sit on Mandrem's centre. "Blueberry Hill, Verna" is pinned at Majorda's centre. The Joy Goa cruise from "Tourism Jetty, Panaji" points to Clock Tower Plaza, about 900 m from the point given for the Paradise cruise from the same jetty. The ten place coordinates I reverse-geocoded were right.

**Steps:** Open /goa/event/gate-no-3-massano-nye-1231/, /goa/event/salud-heya-festival-1225/ and /goa/event/malaga-satellite-sunrise-0102/. Read the Directions link on each: all three are https://www.google.com/maps/dir/?api=1&destination=15.599,73.741.

## W3. [wrong-information] Now: Tonight, Tomorrow, Near me

Weekly markets are recommended on the wrong weekday, with a time, because places with no recorded hours are treated as possible any day. Arpora Saturday Night Market is second for Tonight in Baga on Sunday 27 Dec ("7:00 pm, dinner, about 5 min"), first in Arpora on Tuesday 29 Dec, and second at Tito's Lane on Thursday 31 Dec. Anjuna Flea Market (its own tip says Wednesdays only) is first for Tomorrow from Anjuna on every day tried (for Mon 21, Fri 25, Mon 28, Thu 31 Dec, Fri 1 Jan), yet on Wednesday 30 Dec at 10:00, 400 m away, it is not among the six shown. On Sun 3 Jan it shows "11:00 am, daytime" in Near me. Same risk for Goa Collective Bazaar (Fridays), Pilerne Thursday market, Peep Kitchen (closed Mondays).

**Steps:** Clock 27 Dec 19:00, location 15.559,73.754 (Baga), Now, Tonight. Clock 29 Dec 18:30, location 15.563,73.764, Tonight. Clock 30 Dec 10:00, location Anjuna: For now with Show 3 more, then Tomorrow.

## W4. [wrong-information] Dudhsagar Falls jeep safari page, /goa/place/dudhsagar-jeep-safari/

The page says "Book ahead" and offers WhatsApp and Call to a number sourced from stag.dudhsagarjeeps.com. Its own tips and the Dudhsagar guide say nothing can be booked ahead, that you queue at the Collem counter, and that "several websites claim to be the official booking site... confirm before paying anyone online". The sheet's default message asks for 11:00 am, while the sources on the page say to queue from about 6 am. The red button is Directions.

**Steps:** Clock 27 Dec 13:00. Open the page, read the Book ahead line and the three tips, tap WhatsApp and read the default message. Then read steps 5 and 6 of /goa/guides/dudhsagar/.

## W5. [wrong-information] "about N min" on rows and pages, and "Leave by" on booked rows

Ride time is straight-line distance times 1.4 at 25 km/h whatever the distance. Short hops read well (Bomras from Anjuna 5 min; "Leave by 5:15 pm" for a 5:30 booking). Long rides come out far too long: Anjuna to Cavatina in Benaulim "about 2 h 22 min", so an 8:00 pm booking says "Leave by 5:28 pm"; Palolem to Vagator "about 4 h 1 min"; Anjuna to Palolem "3 h 55 min"; Anjuna to Old Goa "1 h 8 min". Highway trips do not average 25 km/h, so the leave-by is roughly an hour early for a cross-Goa dinner.

**Steps:** Clock 26 Dec 16:00, no location permission. Trip: add a stay with Location Anjuna. Open /goa/place/cavatina/, Mark booked, time 20:00, Save. Now, Tonight: "Leave by 5:28 pm".

## W6. [wrong-information] Area line under place names, "Nearby in", and the Cab destination

Places outside the 39 named areas are labelled with the nearest one, which is often wrong. Dandeli (Karnataka) reads "Great, Mollem", lists "Nearby in Mollem: Dudhsagar Falls trek, 34.0 km away", and Cab says "Going to Dandeli, Mollem". Gokarna is filed under Galgibaga (55 km), Amboli under Querim (43 km), Chorla Ghat under Divar, Netravali places under Patnem or Chandor (22 to 26 km). Prana Palate reads "Chorao" while its text says inland Aldona; Palácio do Deão reads "Chandor" while its text says Quepem. Searching Moira, Aldona, Quepem or Collem finds nothing.

**Steps:** Open /goa/place/dandeli/, read the line under the title and the Nearby section, tap Cab. In Explore search "Aldona" and "Quepem".

## W7. [wrong-information] Soul Travelling (Festa de Natal trail): its page, the Book ahead list and Now

The trail runs on 20 and 24 December only (its own tip), but it is a permanent place. On 27 Dec the page still leads with a red Book and "Book ahead", and the WhatsApp sheet defaults to 27 Dec. Before the trip it is the most date-bound thing to book yet sits at row 75 of 80 with no date on its row.

**Steps:** Clock 27 Dec 13:00, open /goa/place/soul-travelling/, tap WhatsApp. Clock 7 Dec, Now, Show 74 more, scroll to the end.

## W8. [broken] Now (For now, Near me, Tonight) and Map Tonight

An event with no end time is treated as over three hours after it starts. 55 of 115 events have none, 19 of them confirmed. "Club Tito's NYE 2027", the only Must-do New Year event and the top of Book ahead, is listed at 20:30 on 31 Dec and gone from all three lists at 21:30 while standing on Tito's Lane; the Map's Tonight count drops from 234 to 233. The same happens to Tito's three Bollywood nights, Parvati Records X-Mas Eve (gone at 9 pm), BLOND:ISH and the SeptOM days.

**Steps:** Location 15.5563,73.7531. Clock 31 Dec 20:30: Now lists Club Tito's NYE 2027 first. Clock 31 Dec 21:30: check For now, Near me and Tonight with Show 3 more; it is in none.

## W9. [broken] Trip, Stays, Directions on a stay

A stay's Directions ignores the address typed. A stay can only be placed by picking an area (or by GPS once in Goa), and Directions goes to that area's centre point.

**Steps:** Trip, Add stay: name Casa Anjuna, address "House 12, Mazal Waddo, Anjuna", Location Anjuna, Save. The Directions link is https://www.google.com/maps/dir/?api=1&destination=15.576,73.74.

## W10. [ranking] Now late at night (Near me, For now, Tonight)

Near me ignores the hour. In Palolem at 02:00 on 1 Jan the three are Kayaking at Palolem Beach (lead, red Directions), Silent Noise marked "Closed", and Butterfly Beach boat trip; then the beach, the beach market and a spa. Same at 23:30 on 27 Dec. For now at 02:00 gives Leopard Valley (hours unknown), Silent Noise "Closed" and Club Tito's "Open, about 3 h 46 min" (67 km away, shuts at 3:00). At 23:30 rows 4 to 6 are bars 58 to 73 km away. Tonight at 23:30 or 02:00 lists restaurants shut for the night with tomorrow's opening ("Dropadi 12:00 pm, opens", "The Olive's 7:30 am, opens", "Bomras 12:30 pm, opens").

**Steps:** Location 15.010,74.023. Clock 1 Jan 02:00: Near me, For now, Tonight. Clock 27 Dec 23:30: the same three, with Show 3 more.

## W11. [ranking] Now on the big nights (For now, Tonight)

Events almost never reach the list, because a Must-do place within about 10 km outranks any Great event next door. From Anjuna the same three restaurants (Elephant & Co., Bomras, Baba au Rhum) lead For now at 20 Dec 14:00, 24 Dec 19:00, 27 Dec 13:00 and 17:30, and 31 Dec 18:00. Tonight on Christmas Eve and on New Year's Eve from Anjuna is UNVRS, Elephant & Co., JUNA, Bomras, Baba au Rhum, Hideaway: no event, though 19 and 24 are listed for those days and Unmada Vara 2.0 is 300 m away. At Old Goa at 22:30 on 24 Dec, For now is Petisco (8.9 km), The Second House (14 km) and Club Tito's (18 km); the Basilica's 11 pm mass at 0 km and the Sé Cathedral's 11:30 pm are not in the six.

**Steps:** Location Anjuna, clock 24 Dec 19:00 and 31 Dec 18:00: Tonight, Show 3 more. Location 15.502,73.912, clock 24 Dec 22:30: For now, Show 3 more.

## W12. [ranking] Now, Tomorrow

Tomorrow is the same list every day and does not check tomorrow. From Panjim on a Sunday it puts Petisco third marked "Closed" and Museum of Goa sixth marked "Closed" (both shut Mondays). UNVRS shows "Open" because rows are read at 3:00 am. No event for the next day appears, including Christmas Day and New Year's Eve. On 3 Jan it still lists 4 Jan, after the trip.

**Steps:** No location permission, clock 27 Dec 13:00, Now, Tomorrow, Show 3 more. Location Anjuna, clock 24 Dec 19:00, Tomorrow.

## W13. [ranking] Now, For now, near sunset

With the header saying "Sunset in 42 min" (27 Dec 17:30) or "Sunset in 15 min" (31 Dec 18:00), all three suggestions from Anjuna are "7:00 pm, dinner" restaurants. No sunset spot is offered, although the Best sunsets list holds Slow Tide and Pisco By The Beach in Anjuna.

**Steps:** Location Anjuna, clock 27 Dec 17:30, Now. Repeat at 31 Dec 18:00.

## W14. [ranking] Now before the trip, Book ahead (today, 7 Dec)

Only partly the right list for two weeks out. Six of 80 rows show: Club Tito's NYE, Bar Outrigger, Cavatina, Petisco, then Mochakk at Gate No. 3 and Maleficus Noctis, both on Sat 19 Dec, the day before the trip (three 19 Dec events are in the list). 56 "Great" ticketed parties, mostly psytrance and techno, sort above every "Great" place, so Dudhsagar, Palácio do Deão, the Fontainhas walk and the Festa de Natal trail sit at rows 61 to 75. Place rows give no reason and lead with Directions (Bar Outrigger: Directions, Call; Ranji's: Directions, Cab, with no way to book). Nothing links to the guide "What to book before you arrive", which holds the real advice (trains, rooms, scooters, New Year passes, Christmas Eve and New Year dinners). Top-50 restaurants such as Bomras, Izumi, Hosa and Jamun are not on it.

**Steps:** Clock 7 Dec 10:30, open /goa/. Read the six rows, tap Show 74 more, scroll. Compare with /goa/guides/book-ahead/.

## W15. [ranking] Events content (Explore search, date strip)

The product names live music first, but "live music" returns 37 venues and no event. One event is typed gig (a DJ set). 90 of 115 events are parties or festivals, mostly psytrance, techno and Bollywood club nights from ticket sites. No dated band or jazz night is listed although venue texts mention them (For The Record's Tuesday trio, The Rice Mill's Saturday jazz, Cohiba, Cafe Jazz, Hideaway). 21 Dec has no event of its own and 22 Dec has none.

**Steps:** Explore, search "live music", then "jazz". Tap 21 and 22 on the date strip.

## W16. [confusing] Pages of book-ahead places with no booking link

Ten of the 18 book-ahead places have no booking page, so the red button falls back to Directions while the way to book (WhatsApp or Call) is a small pill beside it: Dudhsagar, Bar Outrigger, Pisco By The Beach, Treize, Martin's Corner, Thalassa Siolim, Soho Goa, Palácio do Deão, 280 Siolim. Ranji's says "visits are by appointment" and offers no phone, WhatsApp or booking at all.

**Steps:** Open /goa/place/bar-outrigger/ and /goa/place/ranji-moira/.

## W17. [confusing] Cab on any place or event

Cab opens the 12-step Getting around guide with "Going to X" and Copy name; it does not open a cab app. The copied text is the app's own label, which for activities is not a findable destination: "Kayaking at Palolem Beach, Palolem", "Dudhsagar Falls jeep safari, Mollem", "Soul Travelling (Festa de Natal trail), Panjim", "Dandeli, Mollem", "Joy Goa, Tourism Jetty, Panaji, Panjim". The GoaMiles link is the website and the Goa Taxi link is the Apple App Store only. For venues it is right ("Bomras, Anjuna", "Club Tito's, Baga").

**Steps:** Open /goa/place/palolem-sea-kayaking/, tap Cab, tap Copy name. Read steps 2 and 3 of the guide.

## W18. [confusing] Book on WhatsApp sheet and Mark booked sheet

The message has date, time, party size and name and reads naturally, but never says what is being booked: "Hi, I'd like to book for 4 people on Tue 29 Dec at 8:30 pm. Name: Asha. Please confirm, thank you." Sent to Soul Travelling or Make It Happen, which run many tours, it names no tour. Defaults are today and the place's first slot, so they can be in the past (Dudhsagar at 13:00 offers 11:00 am today; Cavatina at 16:00 offers 11:00 am) or unlikely (Fontainhas walk 7:00 am).

**Steps:** Clock 27 Dec 13:00. Open /goa/place/make-it-happen-walks/, tap WhatsApp, read Message. Open /goa/place/dudhsagar-jeep-safari/, tap WhatsApp.

## W19. [confusing] Now rows, the time in the left column

Rows lead with a slot time in place of the place's real state. "7:00 pm, dinner" is shown for Bhatti Village and Bandekar, which open at 7:30, and for JUNA, whose hours are unknown. At 11:00 every row reads "11:00 am, daytime". At 21:30 UNVRS reads "10:30 pm, late night" on Now but "10:00 pm, opens" on the map and its page, and Club Tito's reads "10:30 pm, late night" though it has been open since 6. A boutique reads "6:12 pm, sunset".

**Steps:** No location permission, clock 24 Dec 19:00, Now, Show 3 more (Bhatti Village). Location Anjuna, clock 27 Dec 21:30: compare the UNVRS row with /goa/map/?focus=unvrs.

## W20. [confusing] Now rows for events already running

A running event leads with its start time as if it were coming up. At 02:00 on 1 Jan in Anjuna: "4:00 pm, Unmada Vara 2.0" (began 4 pm the day before, runs to 9 am) with no date and no "on now". At 08:30 on 27 Dec: "9:00 pm, Fri 25 Dec, Heya Festival Goa". The header at 02:00 on 1 Jan reads "Thu 31 Dec".

**Steps:** Location Anjuna, clock 1 Jan 02:00, Now. Clock 27 Dec 08:30, Now, Show 3 more.

## W21. [confusing] Explore, Events by day

A day's count and list include last night's parties that run past 3 am, listed first. Fri 1 Jan says 15 events, 10 of which began on 31 Dec. Fri 25 Dec opens with five 24 Dec parties. Thu 31 Dec opens with three from 30 Dec. Mon 21 Dec's "2 events" are both parties ending that morning. Weekly "nights" at Cohiba appear at 12:30 pm.

**Steps:** Explore, tap 1, then 25, 31 and 21 on the date strip and read the first rows.

## W22. [confusing] Explore search

Search reads names, the 39 area names and tags only, and is accent-sensitive. "palacio", "praca", "deao" and "chafe braz" find nothing; "café" finds 1 place and "cafe" 40. "thali", "pizza" and "momo" find nothing. "feni" finds one place and "jazz" one. "Condé Nast" finds nothing because lists are not searched. "dudhsagar" finds three places but not the Dudhsagar guide; "taxi" finds nothing.

**Steps:** Explore, type each term in the search box.

## W23. [confusing] Map

The map opens zoomed out from Kolhapur to Karwar, because three out-of-state day trips are pins, so Goa is one blot. It does not centre on You when location is on and does not refit when a filter is chosen. Every pin is the same hollow circle whatever the category. Tonight shows 223 to 234 pins: every dinner or late place whether or not it opens tonight (Silent Noise and Mackie's on non-Saturdays).

**Steps:** Location Anjuna, clock 27 Dec 19:00, open Map, tap Tonight.

## W24. [confusing] Now and place pages on 25 Dec, 31 Dec and 1 Jan

Public holidays are read from the ordinary weekly hours with no caveat. On Christmas Day at 10:00 from Anjuna the six include Literati Bookshop, Mapusa Municipal Market and Museum of Goa as "11:00 am, daytime". The Christmas guide itself says to check a restaurant is open on the 25th.

**Steps:** Location Anjuna, clock 25 Dec 10:00, Now, Show 3 more.

## W25. [confusing] Guides: Getting around, New Year's Eve, Dudhsagar

Readable, sourced and dated, but hard to act on standing in Goa. None has a link into the app: the New Year guide does not reach the 24 events listed for 31 Dec, and names Raeeth and Makarena, both in the app, as plain text; the Dudhsagar guide does not link the jeep, trek or train pages, and those pages do not link the guide. Phone numbers are plain text (0832-2612211, 112, 1364). Each opens with background (an Assembly answer PDF, a 2015-16 forest notice). Getting around steps 4 to 7 are long traveller reports. New Year step 2 links a December 2024 parking order. The New Year guide says loudspeakers stop at midnight while the app lists parties to 3 to 6 am without comment. The Dudhsagar guide gives no drive time or train departure. Five link labels are cut off.

**Steps:** Trip, Guides: open each of the three and read to the end, 3 to 3.6 screens each.

## W26. [confusing] Offline, first open on weak data

The offline copy is 3,007 files and about 35 MB, fetched all or nothing, and nothing on screen says when it is ready. If signal drops before it completes, taps still work in that session but reopening or reloading gives the browser's own offline error. It recovers at the next online open. An unknown address offline also gives the browser error.

**Steps:** Service worker allowed, open /goa/, cut the network as soon as rows draw, wait, reload. Run of /private/tmp/claude-501/-Users-ogkush-goa/c299ed6b-5fac-4ddf-94f4-e55b4cd41130/scratchpad/walkthrough/07b-early-drop.mjs.

## W27. [nit] Lists

The Condé Nast list is in rank order but rows show Must-do or Great, not the rank; Grumps (28) and For The Record (49) state their rank nowhere but the note. Time Out's best new restaurants says "twelve" and lists 11; best things to do in North Goa says "seven" and lists 3.

**Steps:** Open /goa/lists/cnt-top-restaurant-awards-2026/ and /goa/lists/time-out-best-new-restaurants-goa-2026/.

## W28. [nit] Category filters

Open now silently drops places with no recorded hours: Beaches gives 4 of 46, two of them a fort and a garden. A price filter drops every place with no price, such as the fish-thali kitchen in Anjuna. "vegetarian" returns 10 of 130 Eat places, three of them seafood-led, without saying which are pure vegetarian.

**Steps:** Clock 27 Dec 13:00, /goa/explore/beach/, tap Open now. /goa/explore/eat/, Area Anjuna, Price Up to ₹₹. Search "vegetarian".

## W29. [nit] Now with stays and flights

On a changeover day the stay being checked into is used from the morning: at 09:00 on 27 Dec, with no GPS, Now reads "Sun 27 Dec, Palolem" while the visitor is still in Anjuna. Flights are stored but never used: on 3 Jan at 11:00 with a 15:40 departure Now offers three daytime places and nothing about the airport. Tonight pins only bookings after 18:00, so a 5:30 pm booking loses its Leave by there.

**Steps:** Trip: add stays Anjuna 20 to 27 Dec and Palolem 27 Dec to 3 Jan and a flight out on 3 Jan. No location permission, clock 27 Dec 09:00, open Now.

## W30. [nit] Event and place details

Past events do not say they are over and keep Tickets (Casa Bacardi day 2 on 20 Dec, seen 27 Dec; its ticket page covers 19 Dec only, as the text admits). Church masses show "Not confirmed: price". Anam Cara Festival starts 7:00 am in the app and 14:00 on its ticket page. "Satellite sunrise session (day 1)" is at 3:00 am Sat 2 Jan, 13 hours before the day 1 sundowner; I could not check it. Museum of Goa's Book link lands on Plan your visit. The 404 page has no way back into the app.

**Steps:** Clock 27 Dec, open /goa/event/w-goa-casa-bacardi-1220/ and /goa/event/dpedro-anam-cara-festival-1224/. Open /goa/review/.

## Checked and found right

Walked at 390x844 with touch, light and dark, clock fixed by a Date shim, against out/ served on port 4190. The server is stopped and the repository is unchanged. No page error or console error on any screen, apart from one 404 I caused with a wrong id.

Before the trip (7 Dec): Now shows "Trip starts in 13 days" and Book ahead; the Map offers only All and Saved; nothing claims open or closed.

During the trip: all nine times, from Anjuna, from Palolem and with no location, in all four modes (99 lists read). Daytime and early-evening suggestions from both places were open, close and sensible. Hours-unknown places never claim Open or Closed. Trip-day logic holds past midnight, and 4 Jan shows "Done on this trip".

Event dates: of 62 ticketed events, 47 match their ticket page's own start to the minute, 11 pages carry no machine-readable date, 2 are multi-day passes listing the first day only, and 2 differ (noted above). Ticket slugs that look wrong ("25-nov", "28-aug") resolve to the right December pages.

Actions on 12 places and 8 events: Book and Tickets open the right pages (Cavatina, Petisco and Jamun on District, Make It Happen, Soul Travelling, Tito's NYE, Heya, the cruise). All 257 phone numbers are +91 and ten digits; WhatsApp numbers are 91 and ten digits. Place coordinates reverse-geocode to the right spots. The WhatsApp sheet carries date, time, party size and name, words after-midnight times correctly, and asks "Mark as booked?" on return. Unconfirmed facts are marked: rumoured banner, "unconfirmed" under the time, "not confirmed" beside the date, "Not confirmed: hours, price, contact" under Sources, each with a check date.

Explore: Bomras 1, sunset 59, dudhsagar 3, vegetarian 10, live music 37. Nine categories sum to 435. Filters combine, clear and survive in the address. All 12 lists match the data order; Condé Nast has 13 in rank order. Date strip: 24 Dec 19, 25 Dec 16, 31 Dec 24.

Map: 435 pins, tiles load; Open now 163 and Tonight 223 at 27 Dec 19:00; Open now 16 at 02:00. Taps picked the right pin in Anjuna (JUNA, Tin Tin in Tibet, Champaca) and Palolem (beach and kayaking stack, market); stacked pins cycle; Close works.

Saved and Trip: flights and stays save with validation and sensible defaults. Now reads "Distances from your stay" and ranks around it; detail pages say "from your stay"; the map shows the stay. A booking pins with Leave by and turns the red button to Directions. Shortlist, Booked, Done and list progress update.

Offline after a full first load: Now, Saved, a saved place, a place never opened, Explore and search, a list, a category, a day, an event, Trip, three guides and the Cab link all opened, by tap and by reload. Map says "The map needs signal. Lists and details still work." Check for updates says "You are offline."

Dark theme is consistent on Now, place, sheet, event, Explore, Map, guide and Trip.
