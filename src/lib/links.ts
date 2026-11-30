import type { LatLng } from './geo'
import { fmtDay, fmtMin, toMin } from './time'

export const directionsUrl = (to: LatLng) => `https://www.google.com/maps/dir/?api=1&destination=${to.lat},${to.lng}`

export const telUrl = (phone: string) => `tel:${phone}`

/** `number` is digits only with country code, as stored in `links.whatsapp`. */
export const whatsappUrl = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`

/** In-app path to the map centred on one item. Pass it to next/link so the base path is applied. */
export const mapPath = (id: string) => `/goa/map/?focus=${id}`

export function bookingMessage(a: { name: string; partySize: number; date: string; time: string }): string {
  const people = a.partySize === 1 ? '1 person' : `${a.partySize} people`
  const who = a.name.trim() ? ` Name: ${a.name.trim()}.` : ''
  return `Hi, I'd like to book for ${people} on ${fmtDay(a.date)} at ${fmtMin(toMin(a.time))}.${who} Please confirm, thank you.`
}
