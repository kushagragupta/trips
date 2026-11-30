import { describe, expect, it } from 'vitest'
import { bookingMessage, directionsUrl, mapPath, telUrl, whatsappUrl } from './links'

describe('links', () => {
  it('builds directions, call and in-app map links', () => {
    expect(directionsUrl({ lat: 15.6063, lng: 73.7361 })).toBe('https://www.google.com/maps/dir/?api=1&destination=15.6063,73.7361')
    expect(telUrl('+910000000000')).toBe('tel:+910000000000')
    expect(mapPath('sample-sunset-point-vagator')).toBe('/goa/map/?focus=sample-sunset-point-vagator')
  })
  it('writes the booking message for several people and for one', () => {
    expect(bookingMessage({ name: 'Sam', partySize: 4, date: '2026-12-26', time: '21:00' }))
      .toBe("Hi, I'd like to book for 4 people on Sat 26 Dec at 9:00 pm. Name: Sam. Please confirm, thank you.")
    expect(bookingMessage({ name: '', partySize: 1, date: '2026-12-26', time: '09:30' }))
      .toBe("Hi, I'd like to book for 1 person on Sat 26 Dec at 9:30 am. Please confirm, thank you.")
  })
  it('encodes the message into the WhatsApp link', () => {
    const url = whatsappUrl('910000000000', "Tom & Jerry's table\nfor 2")
    expect(url).toBe('https://wa.me/910000000000?text=Tom%20%26%20Jerry\'s%20table%0Afor%202')
    expect(decodeURIComponent(url.split('text=')[1])).toBe("Tom & Jerry's table\nfor 2")
  })
})
