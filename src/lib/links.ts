import { META } from './data'
import type { LatLng } from './geo'
import { dateOf, fmtDay, fmtMin, toMin } from './time'

export const directionsUrl = (to: LatLng) => `https://www.google.com/maps/dir/?api=1&destination=${to.lat},${to.lng}`

export const telUrl = (phone: string) => `tel:${phone}`

/** `number` is digits only with country code, as stored in `links.whatsapp`. */
export const whatsappUrl = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`

/** In-app path to the map centred on one item. Pass it to next/link so the base path is applied. */
export const mapPath = (id: string) => `/goa/map/?focus=${id}`

/** `date` is the trip day: a time before it starts (03:00) is that night, and the venue is told which night. */
export function bookingMessage(a: { name: string; partySize: number; date: string; time: string }): string {
  const people = a.partySize === 1 ? '1 person' : `${a.partySize} people`
  const who = a.name.trim() ? ` Name: ${a.name.trim()}.` : ''
  const late = dateOf(a.date, a.time.slice(0, 5), META) !== a.date
  const on = late ? `the night of ${fmtDay(a.date)}, at` : `${fmtDay(a.date)} at`
  return `Hi, I'd like to book for ${people} on ${on} ${fmtMin(toMin(a.time))}.${who} Please confirm, thank you.`
}
