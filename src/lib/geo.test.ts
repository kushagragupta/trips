import { describe, expect, it } from 'vitest'
import { haversineKm, rideMinutes, travelMin } from './geo'

const ANJUNA = { lat: 15.576, lng: 73.74 }
const BENAULIM = { lat: 15.26, lng: 73.928 }

describe('rideMinutes', () => {
  it('rides a short hop at 20 km/h over 1.4 times the straight line: 1.5 km is about 6 minutes', () => {
    expect(rideMinutes(1.5)).toBe(6) // 2.1 road km: 6.3 minutes. At 1.3 or 1.5 for the roads, or 25 km/h, it is 5 or 7
    expect(rideMinutes(3)).toBe(13) // 4.2 road km: 12.6
    expect(rideMinutes(0)).toBe(0)
  })
  it('rides at 30 km/h from 5 to 20 road km', () => {
    expect(rideMinutes(10)).toBe(28) // 14 road km
    expect(rideMinutes(14)).toBe(39) // 19.6 road km: 39.2
  })
  it('rides at 40 km/h beyond 20 road km', () => {
    expect(rideMinutes(30)).toBe(63) // 42 road km
    expect(rideMinutes(70)).toBe(147) // 98 road km: Anjuna to Palolem, not the 3 h 55 min of a flat 25 km/h
  })
  it('puts Anjuna to Benaulim between 75 and 100 minutes', () => {
    const min = rideMinutes(haversineKm(ANJUNA, BENAULIM))
    expect(min).toBeGreaterThanOrEqual(75)
    expect(min).toBeLessThanOrEqual(100)
  })
  it('never reads a longer ride as shorter than a nearer one, where the speed steps up', () => {
    // Without a floor, 5.1 road km at 30 km/h would read 10 minutes beside 15 for 5 km, and 20.1 at 40 km/h 30 beside 40.
    expect([3.57, 3.6, 4, 5.3].map(rideMinutes)).toEqual([15, 15, 15, 15])
    expect(rideMinutes(5.5)).toBe(15) // 7.7 road km at 30 km/h: 15.4
    expect([14.28, 14.3, 16, 19].map(rideMinutes)).toEqual([40, 40, 40, 40])
    expect(rideMinutes(19.5)).toBe(41) // 27.3 road km at 40 km/h
    for (let km = 0.1; km < 80; km += 0.1) expect(rideMinutes(km), `${km} km`).toBeGreaterThanOrEqual(rideMinutes(km - 0.1))
  })
  it('is the one estimate: the older name gives the same minutes', () => {
    expect(travelMin).toBe(rideMinutes)
  })
})
