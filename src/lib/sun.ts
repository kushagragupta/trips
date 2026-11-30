const RAD = Math.PI / 180
const J2000 = 2451545
const toJulian = (ms: number) => ms / 86_400_000 + 2440587.5
const fromJulian = (j: number) => new Date((j - 2440587.5) * 86_400_000)

/** Sunrise and sunset instants for a calendar date at a place (the NOAA sunrise equation). */
export function sunTimes(date: string, lat: number, lng: number): { sunrise: Date; sunset: Date } {
  const n = Math.round(toJulian(Date.parse(`${date}T12:00:00Z`)) - J2000) + 0.0008
  const jStar = n - lng / 360
  const M = (357.5291 + 0.98560028 * jStar) % 360
  const C = 1.9148 * Math.sin(M * RAD) + 0.02 * Math.sin(2 * M * RAD) + 0.0003 * Math.sin(3 * M * RAD)
  const lambda = (M + C + 180 + 102.9372) % 360
  const transit = J2000 + jStar + 0.0053 * Math.sin(M * RAD) - 0.0069 * Math.sin(2 * lambda * RAD)
  const sinDec = Math.sin(lambda * RAD) * Math.sin(23.4397 * RAD)
  const cosDec = Math.cos(Math.asin(sinDec))
  const cosH = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * sinDec) / (Math.cos(lat * RAD) * cosDec)
  const H = Math.acos(cosH) / RAD
  return { sunrise: fromJulian(transit - H / 360), sunset: fromJulian(transit + H / 360) }
}
