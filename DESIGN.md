---
name: Goa, what next
description: A phone-first trip app that pins every plan to the day's arc of sun.
colors:
  foam: "#f5fafa"
  raised-white: "#ffffff"
  deep-sea-ink: "#0b3c49"
  sea-ink-2: "#2f5f6b"
  hairline: "#bfd3d8"
  flag-red: "#d7261e"
  on-flag-red: "#ffffff"
  flag-yellow: "#ffc400"
  night-ground: "#062a34"
  night-raised: "#0b3c49"
  night-ink: "#f1f8f8"
  night-ink-2: "#b5ced3"
  night-hairline: "#24505c"
  night-flag-red: "#ff776b"
  night-on-flag-red: "#062a34"
typography:
  display:
    fontFamily: "Sofia Sans Condensed, Sofia Sans, sans-serif"
    fontSize: "2.625rem"
    fontWeight: 800
    lineHeight: 1
  headline:
    fontFamily: "Sofia Sans Condensed, Sofia Sans, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1
  figure:
    fontFamily: "Sofia Sans Condensed, Sofia Sans, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 0.95
  figure-medium:
    fontFamily: "Sofia Sans Condensed, Sofia Sans, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "tnum"
  title:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "1.4375rem"
    fontWeight: 700
    lineHeight: 1.15
  title-small:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.5
  body-large:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.4
  label:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.3
  label-small:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "0.78125rem"
    fontWeight: 700
    lineHeight: 1.3
rounded:
  full: "9999px"
spacing:
  gutter: "20px"
  row-y: "14px"
  column-gap: "10px"
  when-column: "92px"
  action-gap: "6px"
  section: "24px"
components:
  button-primary:
    backgroundColor: "{colors.flag-red}"
    textColor: "{colors.on-flag-red}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "44px"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.deep-sea-ink}"
    rounded: "{rounded.full}"
    padding: "0 12px"
    height: "36px"
  button-line-large:
    backgroundColor: "transparent"
    textColor: "{colors.deep-sea-ink}"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "44px"
  button-on:
    backgroundColor: "{colors.deep-sea-ink}"
    textColor: "{colors.foam}"
    rounded: "{rounded.full}"
    padding: "0 12px"
    height: "36px"
  segmented-switch:
    backgroundColor: "transparent"
    textColor: "{colors.deep-sea-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    height: "44px"
  segmented-switch-checked:
    backgroundColor: "{colors.deep-sea-ink}"
    textColor: "{colors.foam}"
  input-field:
    backgroundColor: "{colors.raised-white}"
    textColor: "{colors.deep-sea-ink}"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "44px"
  tab-bar:
    backgroundColor: "{colors.raised-white}"
    textColor: "{colors.deep-sea-ink}"
    typography: "{typography.label}"
    height: "64px"
  sample-banner:
    backgroundColor: "{colors.raised-white}"
    textColor: "{colors.deep-sea-ink}"
    typography: "{typography.label}"
    padding: "8px 20px"
---

# Design System: Goa, what next

## Overview

**Creative North Star: "The Sunset Clock"**

The day is one arc of sun, and every plan is pinned to it. The system reads like a lifeguard's tide table posted on a beach hut: a foam-white ground, deep-sea ink, large condensed numerals stacked in a left column, and hairline rows between them. Nothing sits in a box. The one red in the palette is the lifeguard's flag: it marks what to do next and when, and it marks what is already committed. Flag yellow belongs to the sun alone.

Density is phone-first and decisive. A 390-pixel screen holds the arc, the four-way switch and three full rows, each with its actions, above the tab bar. The type is heavy on purpose. The app is read in bright sun and in dim bars, one-handed, so no text drops below semibold, and every control is a pill at least 44 pixels to the finger.

Light and dark are the same world: by night the foam ground turns to deep sea, the ink turns to foam, and the red lifts to a coral that still reads on the dark ground. The theme follows the device unless the app sets it.

**Key Characteristics:**
- Foam ground, deep-sea ink, one flag red, one flag yellow kept for the sun.
- A tide-table grid: a fixed 92px "when" column of condensed numerals, then the item.
- Hairline rows (1.5px) in place of cards; heavier ink rules over section labels.
- One shape for every control: the full pill.
- Flat. No shadows, no raised surfaces beyond a white sheet and bar.
- One moving thing: the now marker on the arc.

## Colors

A tide-table palette: sea and foam for everything, red for what is next, yellow for the sun.

### Primary
- **Lifeguard Flag Red** (flag-red; night-flag-red at night): the primary action pill on the lead row and in sheets, the lead row's clock time, the booked mark, error text and borders, the now marker's ring, and the short tick over the current tab. Text on it uses on-flag-red.

### Secondary
- **Flag Yellow** (flag-yellow, same in both themes): the elapsed daylight stroke on the arc, the now marker's fill while the sun is up, and the lower band of the lifeguard flag. Nothing else.

### Neutral
- **Foam** (foam): the page ground by day.
- **Raised White** (raised-white): sheets, inputs, the tab bar and the sample-data banner; the one step above the ground.
- **Deep Sea Ink** (deep-sea-ink): all text, outlines of pills and inputs, selected segments and "on" pills, focus rings, text selection, and the browser's accent and caret.
- **Sea Ink Two** (sea-ink-2): secondary text and the arc's daylight curve.
- **Hairline** (hairline): row dividers, the arc baseline and pin stems, the tab bar's top edge, skeleton outlines. Too faint to be the edge of a control.
- **Night Ground, Night Raised, Night Ink, Night Ink Two, Night Hairline**: the same roles at night. Night Raised is the day's deep-sea ink, so the sea turns over rather than going grey.
- **Scrim**: deep sea at 55% opacity by day (`rgb(11 60 73 / 0.55)`), near-black sea at 72% by night, behind a sheet.

### Named Rules
**The Lifeguard Flag Rule.** Red means go or committed: the next action, the next time, a booking, a problem. It is never decoration, never a heading, never a ride time or a status word.

**The Sun Only Rule.** Flag yellow appears only where the sun is: the arc's elapsed daylight, the marker while the sun is up, and the flag's lower band. Never text, never a fill behind text.

**The Drained Map Rule.** Map tiles are drained of their own colours and washed toward the sea (a CSS filter on the tile layer, set per theme), so the map carries no hue the palette does not own.

## Typography

**Display Font:** Sofia Sans Condensed, weights 700 and 800 (with Sofia Sans, sans-serif)
**Body Font:** Sofia Sans (with system-ui, sans-serif)

**Character:** A condensed extra-bold for numbers and titles, like the figures painted on a tide board, over a sturdy humanist sans that stays legible at a glance in glare.

### Hierarchy
- **Display** (800, 2.625rem, 1): screen titles on Now and the browsing screens ("Next up", "Explore").
- **Headline** (800, 2.25rem, 1): titles of a place, event, list or guide page.
- **Figure** (800, 2.5rem, 0.95): the clock time that leads a row in the when column. Status words there ("Open", "Closed") drop to 2.125rem with line-height 1.1 so they fit.
- **Figure Medium** (800, 1.875rem, 1, tabular): counts and step numbers in the when column, the sheet title, and secondary displays.
- **Title** (700, 1.4375rem, 1.15): the item name on a Now row.
- **Title Small** (700, 1.1875rem, 1.2): item names in browse lists, Saved, Trip and detail sub-lists.
- **Body** (600, 0.875rem, 1.5): why-lines, header sublines, pill labels.
- **Body Large** (600, 0.9375rem, 1.4): detail-page prose, hours tables, prices.
- **Label** (700, 0.8125rem, 1.3): field labels, tab labels, the sample banner, inline errors.
- **Label Small** (700, 0.78125rem, 1.3): the small lines under a figure ("pm, sunset", "about 54 min").

### Named Rules
**The Sunlight Weight Rule.** No text is set below semibold (600). The app is read outdoors, in glare and in the dark.

**The Tide Table Rule.** Times, counts and dates lead in the condensed face, large, in the left column. Words follow in the body face. A ride time is never the large figure.

**The Plain Label Rule.** Labels are sentence case at normal tracking. No uppercase tracked labels.

## Layout

A single column, max 32rem (512px) wide and centred, with a 20px gutter. The page is padded for the top safe area and, at the bottom, for the 64px tab bar plus 24px of room and the bottom safe area.

The tide-table row is the unit: a two-column grid of a fixed 92px when column and the rest, 10px apart, with 14px of padding above and below. Rows are divided by 1.5px hairlines. On Now the lead row's actions run the full width under both columns; rows beneath keep their actions under their own text. Actions wrap with 6px between pills across and 8px down.

Section labels sit 24px above their rows on a 1.5px ink rule. Screen headers open 18px below the banners. The arc runs full width at the top of Now, roughly 120px tall at 390px wide, then the four-way switch, then the rows.

Desktop shows the same 512px column centred on the foam ground; the tab bar spans the window with its tabs held to the column.

## Elevation & Depth

Flat. There are no drop shadows. Depth comes from two tones only, the ground and the white (by night, the deep sea and a lighter sea) plus the scrim behind a sheet. The bottom sheet is set apart by its white ground and a 1.5px ink top edge, the tab bar by a 1.5px hairline top edge.

### Named Rules
**The Flat Beach Rule.** Surfaces never float. If something must sit above the ground, it gets the raised tone and a 1.5px edge, not a shadow.

## Shapes

One radius: fully round. Every button, switch, input, count badge and loading skeleton is a pill. Everything else is square-edged and unboxed: rows are separated by hairlines, sections by ink rules, and the sheet and banners run edge to edge. Strokes are 1.5px throughout (pills, inputs, hairlines, rules); the arc uses 2px for daylight, 5px round-capped for elapsed sun, and a 3px dotted line for night.

## Components

### Buttons
Pills, confident and tappable.
- **Shape:** fully round, 1.5px border.
- **Primary (Go):** flag red with on-flag-red text, 44px tall, 16px across, semibold 0.875rem. Only the lead action carries it (Directions, Book, Tickets on the lead row; the submit in a sheet). Hover darkens slightly (brightness 95%), press further (90%).
- **Line:** transparent with an ink border and ink text, 36px tall to the eye (0.84375rem text, 12px across) with the hit area extended to 44px. Hover lays a 5% ink wash, press 10%.
- **Line large:** the same at 44px, for Cancel and empty-state links.
- **On:** solid ink with foam text, for a toggled pill (Saved, Done).
- **Focus:** a 2px ink outline, 2px offset, on every focusable element.

### Segmented switch
- **Style:** one pill with an ink border, 44px tall, split into equal segments of semibold 0.875rem labels. Native radios under each segment.
- **State:** the checked segment fills with ink and its text turns to the ground colour; hover and press use the 5% and 10% ink washes. An optional count sits in a small round badge (10% ink, or 20% ground when checked).

### Inputs / Fields
- **Style:** a 44px pill, raised-white ground, 1.5px ink border, 16px across, semibold 1rem text, with a bold 0.8125rem label above.
- **Focus:** the global ink outline. A date or time segment being typed into turns ink with ground text rather than the system blue.
- **Error:** the border turns red, and a bold red line with a filled warning icon sits under the field.

### Navigation
- **Tab bar:** fixed to the bottom, raised white with a 1.5px hairline top edge, 64px tall, five equal tabs of a 22px Phosphor icon over a 0.8125rem label.
- **States:** the current tab is bold with a filled icon and a 3px red tick along its top edge; the others are semibold with regular icons. Hover and press use the ink washes.

### Tide-table row (signature)
The unit of every list. The when column carries one large condensed figure (a clock time, a date, "Open", or a tier word) and small bold lines under it. The figure is red only on the lead row and only when it is a clock time; the red covers the figure and the line that finishes it ("pm, booked", "pm, leave by") and never the ride or any line after it. Beside it: the status mark, the item name as a link with a stretched hit area, a semibold why-line with source chips, and the actions.
- **On Now and under the map** the why-line holds two lines and carries no chips, so three rows fit above the tab bar; the whole line and its sources are on the item's page. A pinned booking whose time to leave has passed says "Leave now" in red.
- **A holiday's caveat is said once per screen** ("Holiday: hours may differ" under the four-way switch on Now, under "Distances from" on a day's page), not on each row. The header's countdown ("Sunset in 5 h") is ink: it is something to know, not a time to act on.
- **In a plan list** (a day's page, Saved's By day) every place that must be booked and is not says "Not booked" in ink under its slot; the one red pill is on the row that leads, and By day has one for the whole view.
- **Source chips** are one per kind of source ("List", "Reddit"), never the same label twice; every mention is listed under Sources on the page.
- **Count-led lines** (lists, guides) hold their line under the title to two lines.
- **Long lists are cut, not paged:** before the trip Now shows six book-ahead rows, then a full-width line pill, "Show N more", as the trip's own Now shows three.

### Date strip
The trip's days in one scrolling row: weekday, condensed day number, and the day's count in a chip, the chosen day filled with ink. On Explore it is held at the top of the screen with the day's heading and its hairline while that day's events scroll by, on the ground colour, so another day is one tap away; a day picked there starts from its first event.

### Map pins
The status marks, drawn on the map. With all of Goa in view they shrink to dots (4px, then 6px at town zoom) so four hundred places read as a coastline rather than a blot; from street zoom they are full size and carry the tick. The picked pin is always full size, and every pin keeps a 44px tap reach. A Must-do place not yet saved is a solid ink dot with no ring (4px, 5px, then 6px), drawn over the hollow marks; a saved or booked mark keeps its ground-coloured rim and is drawn a step larger than the dots (6px, then 8px), so the two are never taken for each other. The map opens fitted to the pins inside Goa, or on the visitor when location is on, and is fitted again when the filter changes.

### Status mark
One mark carries an item's state on its row, its map pin and its arc pin: a hollow circle (not saved), solid ink (saved), solid red (booked), a ticked circle (done), sized to the text beside it. On Now the lead row carries the lifeguard flag instead: a red band over a yellow band, still announcing the item's state to a screen reader.

### Sun arc (signature)
An SVG of the day to scale: a 2px sea-ink curve for daylight over a hairline baseline, a 5px yellow stroke for the daylight already spent, a 3px dotted ink line for the night after sunset, sunrise and sunset labels, and pins that carry the status marks. The now marker is a 10px circle with a 3px red ring, filled yellow while the sun is up and ground-coloured after. It is the only element that moves on its own: it travels to the present over 700ms on `cubic-bezier(0.16, 1, 0.3, 1)`.

### Bottom sheet
A native dialog pinned to the bottom of the column, raised white with a 1.5px ink top edge, over the scrim. A figure-medium title, the item's name, pill fields in a two-column grid, then a full-width primary pill beside a line pill. A tap on the scrim closes it.

### Sample-data banner
Raised white, edge to edge, with a 1.5px hairline bottom edge and a bold 16px info icon beside a 0.8125rem semibold line. Every screen carries it while the data is a sample. A save failure uses the same band with red top and bottom edges, a filled red warning icon and bold text, and sticks to the top.

## Do's and Don'ts

### Do:
- **Do** lead every row with when: a clock time, count or date in the condensed face in the 92px left column.
- **Do** separate rows with 1.5px hairlines and sections with a 1.5px ink rule under a bold 0.875rem label.
- **Do** give one action per screen or sheet the red primary pill; every other action is an ink line pill.
- **Do** keep every control a full pill at least 44px to the finger.
- **Do** keep text at semibold (600) or heavier.
- **Do** honour reduced motion: with it set, nothing animates, not even the arc marker.
- **Do** take icons from Phosphor; the sun arc and the lifeguard flag are the only drawn marks.

### Don't:
- **Don't** use flag yellow for anything but the sun: no yellow text, highlights or badges.
- **Don't** use red for headings, ride times, status words or decoration.
- **Don't** put items in cards or boxes, or float anything on a shadow.
- **Don't** use any radius other than fully round, and don't round anything that isn't a control or a skeleton.
- **Don't** lead a row with photos or star ratings; the travel-app default of photo cards on white is the thing this world refuses.
- **Don't** set colour outside the tokens; every colour comes from `src/app/globals.css`.
- **Don't** animate anything but the now marker.
