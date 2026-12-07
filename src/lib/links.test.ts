import { describe, expect, it } from 'vitest'
import { META, getEvent, getPlace } from './data'
import { bookingMessage, cabApps, cabText, directionsUrl, mapPath, nextBookable, telUrl, whatsappUrl } from './links'
import { dateOf, goaInstant } from './time'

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

const DIR = 'https://www.google.com/maps/dir/?api=1&destination='
const sunset = getPlace('sample-sunset-point-vagator')!
const shack = getPlace('sample-beach-shack-morjim')! // approx
const falls = getPlace('sample-waterfall-day-trip')! // locality Collem, meetAt, no Mondays, hours unknown
const dinner = getPlace('sample-dinner-assagao')! // 19:00 to 23:30 daily, dinner slot
const cafe = getPlace('sample-breakfast-cafe-assagao')! // 08:00 to 16:00 daily, breakfast and day slots
const bar = getPlace('sample-cocktail-bar-anjuna')! // 18:00 to 01:00 daily, dinner and late slots
const market = getPlace('sample-night-market-anjuna')! // Saturdays only, 18:00 to 01:00
const gig = getEvent('sample-gig-anjuna-dec-26')!
const marketNight = getEvent('sample-market-night-dec-27')! // approx

describe('directions (W2, W9)', () => {
  it('goes to the coordinates when the pin is exact', () => {
    expect(directionsUrl(sunset)).toBe(`${DIR}15.6063,73.7361`)
    expect(directionsUrl(gig)).toBe(`${DIR}15.5761,73.7412`)
  })
  it('names the place, its town or area, and Goa when the pin is approximate', () => {
    expect(directionsUrl(shack)).toBe(DIR + encodeURIComponent('Sample Beach Shack, Morjim, Goa'))
    expect(directionsUrl(marketNight)).toBe(DIR + encodeURIComponent('Sample Night Market, Anjuna, Goa'))
    expect(directionsUrl({ ...shack, locality: 'Sampletown' })).toBe(DIR + encodeURIComponent('Sample Beach Shack, Sampletown, Goa'))
    expect(directionsUrl({ ...falls, approx: true })).toBe(DIR + encodeURIComponent('Sample Jeep Counter, Collem, Goa'))
  })
  it('does not put a place outside Goa in Goa', () => {
    expect(directionsUrl({ ...shack, locality: 'Sampletown, Karnataka', outsideGoa: true }))
      .toBe(DIR + encodeURIComponent('Sample Beach Shack, Sampletown, Karnataka'))
  })
  it("uses a stay's address, not the centre of the area picked for it", () => {
    const stay = { name: 'Casa Sample', address: ' House 12, Sample Waddo, Anjuna ', lat: 15.576, lng: 73.74 }
    expect(directionsUrl(stay)).toBe(DIR + encodeURIComponent('House 12, Sample Waddo, Anjuna, Goa'))
    expect(directionsUrl({ ...stay, address: 'House 12, Anjuna, Goa 403509' })).toBe(DIR + encodeURIComponent('House 12, Anjuna, Goa 403509'))
    expect(directionsUrl({ ...stay, address: '  ' })).toBe(`${DIR}15.576,73.74`)
    expect(directionsUrl({ name: 'Casa Sample', address: '' })).toBe(DIR + encodeURIComponent('Casa Sample, Goa'))
  })
})

describe('the text Copy gives for a cab (W17)', () => {
  it('is the place with its area', () => {
    expect(cabText(sunset)).toBe('Sample Sunset Point, Vagator')
  })
  it('is where the activity starts when the data names it', () => {
    expect(cabText(falls)).toBe('Sample Jeep Counter, Collem')
  })
  it("gives the place's own town in place of the listed area", () => {
    expect(cabText({ ...falls, meetAt: undefined })).toBe('Sample Waterfall Day Trip, Collem')
  })
  it('never says the area twice', () => {
    expect(cabText({ ...sunset, name: 'Sample Gate, Vagator' })).toBe('Sample Gate, Vagator')
    expect(cabText({ ...sunset, name: 'Vagator' })).toBe('Vagator')
    expect(cabText({ ...sunset, name: 'Sampletown', locality: 'Sampletown, Karnataka' })).toBe('Sampletown, Karnataka')
    expect(cabText({ ...sunset, name: 'Sample Palacio', locality: 'Palácio' })).toBe('Sample Palacio')
  })
  it('still says the area when the name only holds it inside a longer word', () => {
    expect(cabText({ ...sunset, name: 'Sample Vagatorians' })).toBe('Sample Vagatorians, Vagator')
  })
  it("gives an event's venue, with the venue's own town when it has one", () => {
    expect(cabText(gig)).toBe('Sample Cocktail Bar, Anjuna')
    expect(cabText({ ...gig, venueName: 'Sample Jetty, Anjuna' })).toBe('Sample Jetty, Anjuna')
    expect(cabText({ ...gig, venueName: 'Sample Falls', placeId: falls.id })).toBe('Sample Falls, Collem')
  })
})

describe('the booking message names what is booked (W18)', () => {
  const at = { name: 'Sam', partySize: 4, date: '2026-12-26', time: '21:00' }
  it('asks for a table where one eats, drinks or parties', () => {
    expect(bookingMessage({ ...at, place: dinner }))
      .toBe("Hi, I'd like to book a table for 4 people on Sat 26 Dec at 9:00 pm. Name: Sam. Please confirm, thank you.")
    expect(bookingMessage({ ...at, place: bar })).toContain('book a table for 4 people')
    expect(bookingMessage({ ...at, place: { ...bar, category: 'party' } })).toContain('book a table for 4 people')
  })
  it('names any other place', () => {
    expect(bookingMessage({ ...at, place: falls, name: '', time: '07:00' }))
      .toBe("Hi, I'd like to book Sample Waterfall Day Trip for 4 people on Sat 26 Dec at 7:00 am. Please confirm, thank you.")
  })
})

describe('the time a booking sheet opens on (W18)', () => {
  const next = (place: Parameters<typeof nextBookable>[0], date: string, hhmm: string) => nextBookable(place, goaInstant(date, hhmm), META)
  it('is the next time the place is open in one of its slots, at least an hour away', () => {
    expect(next(dinner, '2026-12-26', '17:00')).toEqual({ date: '2026-12-26', time: '19:00' })
    expect(next(cafe, '2026-12-26', '06:00')).toEqual({ date: '2026-12-26', time: '08:00' }) // the slot starts at 7, the doors open at 8
    expect(next(cafe, '2026-12-26', '13:00')).toEqual({ date: '2026-12-26', time: '14:00' })
  })
  it('is rounded up to the half hour', () => {
    expect(next(dinner, '2026-12-26', '18:20')).toEqual({ date: '2026-12-26', time: '19:30' })
    expect(next(dinner, '2026-12-26', '18:30')).toEqual({ date: '2026-12-26', time: '19:30' })
  })
  it('moves to the next day when nothing is left today', () => {
    expect(next(dinner, '2026-12-26', '21:45')).toEqual({ date: '2026-12-27', time: '19:00' })
    expect(next(cafe, '2026-12-26', '15:20')).toEqual({ date: '2026-12-27', time: '08:00' })
    expect(next(dinner, '2026-12-27', '01:00')).toEqual({ date: '2026-12-27', time: '19:00' }) // Saturday's night out is over for it
  })
  it('gives a time after midnight on the evening it belongs to', () => {
    expect(next(bar, '2026-12-26', '23:10')).toEqual({ date: '2026-12-26', time: '00:30' })
  })
  it('waits for a day the place opens', () => {
    expect(next(market, '2026-12-27', '12:00')).toEqual({ date: '2027-01-02', time: '19:00' })
  })
  it('with unknown hours, is the next slot start still ahead', () => {
    expect(next(sunset, '2026-12-26', '13:00')).toEqual({ date: '2026-12-26', time: '17:00' }) // sunset 18:12, its slot from 16:42
    expect(next(sunset, '2026-12-26', '17:10')).toEqual({ date: '2026-12-27', time: '17:00' })
    expect(next(falls, '2026-12-26', '13:00')).toEqual({ date: '2026-12-27', time: '07:00' })
    expect(next(falls, '2026-12-26', '08:00')).toEqual({ date: '2026-12-26', time: '11:00' })
  })
  it('skips a weekday the place does not operate', () => {
    expect(next(falls, '2026-12-27', '13:00')).toEqual({ date: '2026-12-29', time: '07:00' }) // no Mondays
  })
  it('before the trip, is the first time on the first day', () => {
    expect(next(dinner, '2026-12-07', '10:00')).toEqual({ date: '2026-12-20', time: '19:00' })
  })
  it('has nothing to offer once the trip holds no more openings', () => {
    expect(next(dinner, '2027-01-03', '23:50')).toBeNull()
    expect(next(dinner, '2027-02-01', '12:00')).toBeNull()
  })
  it('is never in the past, whatever the hour', () => {
    for (const place of [dinner, cafe, bar, market, sunset, falls]) {
      for (let h = 0; h < 48; h++) {
        const now = new Date(goaInstant('2026-12-26', '00:00').getTime() + h * 1_800_000 * 2 + 7 * 60_000)
        const got = nextBookable(place, now, META)!
        const at = Date.parse(`${dateOf(got.date, got.time)}T${got.time}:00+05:30`)
        expect(at, `${place.id} at ${now.toISOString()}`).toBeGreaterThan(now.getTime() + (place.hours ? 3_600_000 - 1 : 0))
        expect(got.time).toMatch(/:(00|30)$/)
      }
    }
  })
})

describe('the cab apps a guide links to (W17)', () => {
  const link = (label: string, url: string) => ({ text: 'x', link: { label, url } })
  const guide = {
    steps: [
      { text: 'no link' },
      link('GoaMiles on the App Store', 'https://apps.apple.com/in/app/goamiles/id1'),
      link('GoaMiles on Google Play', 'https://play.google.com/store/apps/details?id=goamiles'),
      link('Goa Taxi listing and reviews', 'https://apps.apple.com/in/app/goamiles/id1'),
      link('Goa Tourism: getting around', 'https://goatourism.gov.in/within-goa/'),
    ],
  }
  it('offers the store links only, each address once', () => {
    expect(cabApps(guide, 'Mozilla/5.0 (X11; Linux x86_64)').map(l => l.label)).toEqual(['GoaMiles on the App Store', 'GoaMiles on Google Play'])
  })
  it("offers an iPhone the App Store's and an Android phone Google Play's", () => {
    expect(cabApps(guide, 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)').map(l => l.label)).toEqual(['GoaMiles on the App Store'])
    expect(cabApps(guide, 'Mozilla/5.0 (Linux; Android 15; Pixel 9)').map(l => l.label)).toEqual(['GoaMiles on Google Play'])
  })
  it('offers nothing when the guide holds no store link', () => {
    expect(cabApps({ steps: [{ text: 'x' }] }, 'iPhone')).toEqual([])
  })
})
