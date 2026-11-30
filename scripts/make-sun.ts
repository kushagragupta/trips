import fs from 'node:fs'
import path from 'node:path'
import { sunTimes } from '../src/lib/sun'

const PANJIM = { lat: 15.4909, lng: 73.8278 }
const file = path.resolve(process.argv[2] ?? 'data/goa/meta.json')
const meta = JSON.parse(fs.readFileSync(file, 'utf8'))

const clock = (d: Date) => new Date(d.getTime() + 330 * 60_000).toISOString().slice(11, 16)
const rows = []
for (let d = new Date(`${meta.window.start}T00:00:00Z`); d.toISOString().slice(0, 10) <= meta.window.end; d.setUTCDate(d.getUTCDate() + 1)) {
  const date = d.toISOString().slice(0, 10)
  const t = sunTimes(date, PANJIM.lat, PANJIM.lng)
  rows.push({ date, sunrise: clock(t.sunrise), sunset: clock(t.sunset) })
}
meta.sun = rows
fs.writeFileSync(file, `${JSON.stringify(meta, null, 2)}\n`)
console.log(`wrote ${rows.length} sun rows to ${file}`)
