import { describe, expect, it } from 'vitest'
import { sunTimes } from './sun'

const PANJIM = { lat: 15.4909, lng: 73.8278 }
const istMinutes = (d: Date) => {
  const g = new Date(d.getTime() + 330 * 60_000)
  return g.getUTCHours() * 60 + g.getUTCMinutes()
}

describe('sunTimes', () => {
  it('puts Panjim sunrise near 7 am and sunset near 6:10 pm on 26 Dec 2026', () => {
    const { sunrise, sunset } = sunTimes('2026-12-26', PANJIM.lat, PANJIM.lng)
    expect(istMinutes(sunrise)).toBeGreaterThanOrEqual(6 * 60 + 50)
    expect(istMinutes(sunrise)).toBeLessThanOrEqual(7 * 60 + 10)
    expect(istMinutes(sunset)).toBeGreaterThanOrEqual(18 * 60 + 2)
    expect(istMinutes(sunset)).toBeLessThanOrEqual(18 * 60 + 22)
  })

  it('makes days longer after the solstice', () => {
    const len = (date: string) => {
      const t = sunTimes(date, PANJIM.lat, PANJIM.lng)
      return t.sunset.getTime() - t.sunrise.getTime()
    }
    expect(len('2027-01-03')).toBeGreaterThan(len('2026-12-26'))
  })
})
