import { fold } from './browse'
import { getArea, getPlace } from './data'
import type { LatLng } from './geo'
import type { GoaEvent, Guide, Hours, Meta, Place } from './schema'
import type { Stay } from './store'
import { addDays, dateOf, fmtDay, fmtMin, goaInstant, slotWindows, sunFor, toMin, tripDay } from './time'

/**
 * What to paste into a cab app. Where an activity starts when the data names it (`meetAt`); else the place, or an
 * event's venue, with its own town (`locality`) or its area. A part the name already says is not said again:
 * "Gate No. 3, Vagator" stays as it is, and Dandeli in "Dandeli, Karnataka" reads "Dandeli, Karnataka".
 */
export function cabText(item: Place | GoaEvent): string {
  if ('name' in item && item.meetAt) return item.meetAt
  const name = 'name' in item ? item.name : item.venueName
  const town = 'name' in item ? item.locality : item.placeId && getPlace(item.placeId)?.locality
  // Whole words, so Arambol is still added to a venue called "Arambolians".
  const words = (s: string) => ` ${fold(s).replace(/[^a-z0-9]+/g, ' ').trim()} `
  const rest = (town || getArea(item.area)?.name || '').split(',').map(part => part.trim())
  return [name, ...rest.filter(part => part && !words(name).includes(words(part)))].join(', ')
}

/**
 * The cab apps a guide links to, for the Cab block: its steps' store links, each address once. An iPhone is offered the
 * App Store's and an Android phone Google Play's; anything else gets both.
 */
export function cabApps(guide: Pick<Guide, 'steps'>, userAgent: string): { label: string; url: string }[] {
  const store = /iPhone|iPad|iPod/.test(userAgent) ? /^apps\.apple\.com$/ : /Android/.test(userAgent) ? /^play\.google\.com$/ : /^(apps\.apple|play\.google)\.com$/
  const links = guide.steps.flatMap(s => (s.link && store.test(new URL(s.link.url).hostname) ? [s.link] : []))
  return links.filter((l, i) => links.findIndex(o => o.url === l.url) === i)
}

type Destination = LatLng | Place | GoaEvent | Pick<Stay, 'name' | 'address' | 'lat' | 'lng'>

/**
 * Google Maps directions. To the coordinates when the pin is exact. An `approx` pin is a street or village centre, so
 * the destination is named instead ("name, town or area, Goa") and Maps finds the door. A stay goes to the address
 * typed for it: its coordinates are only the centre of the area picked. A stay with neither goes by its name.
 */
export function directionsUrl(to: Destination): string {
  let text = ''
  if ('address' in to) {
    text = to.address.trim() || (to.lat === undefined || to.lng === undefined ? to.name : '')
    if (text && !/\bgoa\b/i.test(text)) text += ', Goa'
  } else if ('tier' in to && to.approx) {
    text = 'outsideGoa' in to && to.outsideGoa ? cabText(to) : `${cabText(to)}, Goa`
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${text ? encodeURIComponent(text) : `${to.lat},${to.lng}`}`
}

export const telUrl = (phone: string) => `tel:${phone}`

/** `number` is digits only with country code, as stored in `links.whatsapp`. */
export const whatsappUrl = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`

/** In-app path to the map centred on one item. Pass it to next/link so the base path is applied. */
export const mapPath = (id: string) => `/goa/map/?focus=${id}`

/**
 * `date` is the trip day: a time before 03:00 is that night, and the venue is told which night. With `place` the
 * message names what is booked: a table where one eats, drinks or parties, else the place itself.
 */
export function bookingMessage(a: { place?: Pick<Place, 'name' | 'category'>; name: string; partySize: number; date: string; time: string }): string {
  const what = !a.place ? '' : ['eat', 'drink', 'party'].includes(a.place.category) ? ' a table' : ` ${a.place.name}`
  const people = a.partySize === 1 ? '1 person' : `${a.partySize} people`
  const who = a.name.trim() ? ` Name: ${a.name.trim()}.` : ''
  const late = dateOf(a.date, a.time.slice(0, 5)) !== a.date
  const on = late ? `the night of ${fmtDay(a.date)}, at` : `${fmtDay(a.date)} at`
  return `Hi, I'd like to book${what} for ${people} on ${on} ${fmtMin(toMin(a.time))}.${who} Please confirm, thank you.`
}

/**
 * The day and time a booking sheet opens on, as its fields hold them: `date` is the trip day and `time` the wall
 * clock, so 00:30 is that night. With confirmed hours it is the first half hour, at least an hour from `now`, at which
 * the place is open inside one of its slots. With unknown hours it is the next start of one of its slots still ahead.
 * A weekday outside `openDays` is skipped. Null when the trip holds no such time: the caller keeps its old default.
 * ponytail: only the ranges that start on the day are read; a range the data files under the next weekday from
 * 00:00 is not offered for the night before. Read `hours[dow + 1]` below 03:00 too if a venue is ever stored that way.
 */
export function nextBookable(place: Pick<Place, 'slots' | 'hours' | 'openDays'>, now: Date, meta: Meta): { date: string; time: string } | null {
  const first = tripDay(now) > meta.window.start ? tripDay(now) : meta.window.start
  for (let day = first; day <= meta.window.end; day = addDays(day, 1)) {
    const dow = new Date(`${day}T00:00:00Z`).getUTCDay()
    if (place.openDays && !place.openDays.includes(dow)) continue
    const nowMin = (now.getTime() - goaInstant(day, '00:00').getTime()) / 60_000 // minutes from this day's midnight
    // Unknown hours: one range that holds every slot, so only the slot's own start is offered.
    const ranges = place.hours?.[String(dow) as keyof Hours].map(([o, c]) => [toMin(o), toMin(c) <= toMin(o) ? toMin(c) + 1440 : toMin(c)]) ?? [[0, Infinity]]
    const times = slotWindows(sunFor(day, meta).sunset)
      .filter(([slot]) => place.slots.includes(slot))
      .flatMap(([, from, to]) =>
        ranges.map(([opens, closes]) => {
          const at = Math.ceil(Math.max(from, opens, place.hours ? nowMin + 60 : 0) / 30) * 30
          return at > nowMin && at < Math.min(to, closes) ? at : Infinity
        }),
      )
    const at = Math.min(...times)
    if (at < Infinity) return { date: day, time: `${String(Math.floor(at / 60) % 24).padStart(2, '0')}:${String(at % 60).padStart(2, '0')}` }
  }
  return null
}
