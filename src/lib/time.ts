import type { GoaEvent, Hours, Meta, Slot } from './schema'

const IST_MS = 330 * 60_000
const DAY_STARTS_MIN = 180 // a trip day runs 03:00 to 03:00
const HOUR = 3_600_000

export type GoaClock = { date: string; minutes: number; dow: number }

/** Goa wall-clock parts for an instant. Never reads the device time zone. */
export function goaClock(d: Date): GoaClock {
  const g = new Date(d.getTime() + IST_MS)
  return { date: g.toISOString().slice(0, 10), minutes: g.getUTCHours() * 60 + g.getUTCMinutes(), dow: g.getUTCDay() }
}

/** The instant of a Goa wall time. */
export const goaInstant = (date: string, hhmm: string) => new Date(`${date}T${hhmm}:00+05:30`)

/** The trip day an instant belongs to: late nights count toward the evening they started. */
export const tripDay = (d: Date) => goaClock(new Date(d.getTime() - DAY_STARTS_MIN * 60_000)).date

export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** A day's weekday, 0 for Sunday. */
export const weekday = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay()

/** Every trip day, first to last. */
export function tripDays(meta: Meta): string[] {
  const days: string[] = []
  for (let day = meta.window.start; day <= meta.window.end; day = addDays(day, 1)) days.push(day)
  return days
}

/** A trip day as epoch ms [from, to): 03:00 to 03:00, except the first trip day, which starts at midnight. */
export function dayRange(day: string, meta: Meta): { from: number; to: number } {
  return {
    from: goaInstant(day, day === meta.window.start ? '00:00' : '03:00').getTime(),
    to: goaInstant(addDays(day, 1), '03:00').getTime(),
  }
}

/**
 * The calendar date of a wall time on trip day `day`: a time before 03:00 is that night, on the next date. ponytail: the
 * first day too, though `dayRange` starts it at midnight, so its first night can be booked; the arrival morning's 00:00
 * to 02:59 cannot be entered, and a booking or event already there opens on the day before, which the Date field
 * refuses. Give the first day a separate "this morning" choice if a booking ever needs those hours.
 */
export const dateOf = (day: string, hhmm: string) => (toMin(hhmm) < DAY_STARTS_MIN ? addDays(day, 1) : day)

/**
 * An event's stretch as epoch ms. With no end, a party or a festival runs to the 03:00 that closes its trip day: nobody
 * announces when a party stops, and three hours in it is at its height. Two starts would make nonsense of that. A party
 * that starts in the morning (03:00 to noon, a sunrise session) is given six hours, not the day and the night after it;
 * a festival keeps its day. One that starts after midnight is given three hours, not the minutes left before 03:00.
 * Any other type is taken to last 3 hours, or until that 03:00 if it comes first: a guessed end must not put the event
 * on a second day.
 * Everything that asks when an event is on asks here, so no list reads a placeholder time.
 */
export function eventSpan(e: Pick<GoaEvent, 'start'> & Partial<Pick<GoaEvent, 'end' | 'type' | 'timeTba'>>): { start: number; end: number } {
  // With `timeTba` only the date is known and the clock time is a placeholder. The event counts as an evening one, from
  // 18:00 on that date, and with no end it lasts the night whatever its type: three hours from a made-up start is no end.
  const start = e.timeTba ? goaInstant(e.start.slice(0, 10), '18:00').getTime() : Date.parse(e.start)
  if (e.end) return { start, end: Date.parse(e.end) }
  const dayCloses = goaInstant(addDays(tripDay(new Date(start)), 1), '03:00').getTime()
  const allNight = e.timeTba || e.type === 'party' || e.type === 'festival'
  if (!allNight) return { start, end: Math.min(start + 3 * HOUR, dayCloses) }
  const m = goaClock(new Date(start)).minutes
  if (m < DAY_STARTS_MIN) return { start, end: start + 3 * HOUR }
  return { start, end: m < 12 * 60 && e.type === 'party' ? start + 6 * HOUR : dayCloses }
}

/**
 * Whether an event is one of a trip day's events: it starts that day, or it started earlier and is still running at
 * noon. Last night's party that runs past 03:00 is not one of this morning's events.
 */
export function onDay(e: Parameters<typeof eventSpan>[0], day: string, meta: Meta): boolean {
  const { from, to } = dayRange(day, meta)
  const { start, end } = eventSpan(e)
  return start < to && (start >= from || end > goaInstant(day, '12:00').getTime())
}

export const toMin = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5))

export function fmtMin(min: number): string {
  const m = ((min % 1440) + 1440) % 1440
  const h = Math.floor(m / 60)
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}

/** A stretch of minutes as text: "31 min", "1 h", "2 h 9 min". */
export const fmtDur = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`)

/** Clock text for an instant, in Goa time. */
export const fmtTime = (d: Date) => fmtMin(goaClock(d).minutes)

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const DAYS = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays']

/** The weekdays a place operates, 0 for Sunday: "Thu", "Sun, Wed, Sat", "Tue to Sun"; with `long`, "Thursdays", "Wednesdays and Saturdays". */
export function fmtOpenDays(days: number[], long?: boolean): string {
  const names = long ? DAYS : DOW
  const set = [...new Set(days)].sort((a, b) => a - b)
  // Three or more days in a row, round the week's end too, are one stretch.
  const starts = set.filter(d => !set.includes((d + 6) % 7))
  if (set.length >= 3 && starts.length === 1) return `${names[starts[0]]} to ${names[(starts[0] + set.length - 1) % 7]}`
  const said = set.map(d => names[d])
  return long && said.length > 1 ? `${said.slice(0, -1).join(', ')} and ${said[said.length - 1]}` : said.join(', ')
}

export function fmtDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`)
  return `${DOW[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}`
}

/** During runs from midnight on the first day (a flight can land in the small hours) until 03:00 after the last. */
export function phase(d: Date, meta: Meta): 'before' | 'during' | 'after' {
  const t = d.getTime()
  if (t < dayRange(meta.window.start, meta).from) return 'before'
  if (t >= dayRange(meta.window.end, meta).to) return 'after'
  return 'during'
}

/** Sunrise and sunset in minutes for a trip day. Outside the table, the nearest row is used. */
export function sunFor(day: string, meta: Meta): { sunrise: number; sunset: number } {
  // The validator forbids an empty table; if one ever ships, mid-trip Panjim times beat a crash.
  if (!meta.sun.length) return { sunrise: toMin('07:00'), sunset: toMin('18:10') }
  const row = meta.sun.find(r => r.date === day) ?? (day < meta.sun[0].date ? meta.sun[0] : meta.sun[meta.sun.length - 1])
  return { sunrise: toMin(row.sunrise), sunset: toMin(row.sunset) }
}

/** Slot windows for one trip day, in minutes from that day's midnight. Late runs past 24:00. */
export function slotWindows(sunset: number): [Slot, number, number][] {
  return [
    ['breakfast', 420, 660],
    ['day', 660, 990],
    ['sunset', sunset - 90, sunset + 20],
    ['dinner', 1140, 1350],
    ['late', 1350, 1620],
  ]
}

/** The minute a slot is about: the sunset itself for the sunset slot, the start for the rest. */
export const slotMinute = (slot: Slot, sunset: number) => (slot === 'sunset' ? sunset : slotWindows(sunset).find(([s]) => s === slot)![1])

/** Minutes since midnight of the trip day an instant belongs to: 00:00 to 02:59 belongs to the evening before, so it reads 1440 to 1619. */
export function dayMinute(d: Date): number {
  const c = goaClock(d)
  return c.date === tripDay(d) ? c.minutes : c.minutes + 1440
}

/**
 * Whether a moment falls on a public holiday, when the weekly hours on record may not hold: 25 December and 1 January
 * all day, 31 December from 18:00. `day` is a trip day and `minutes` are counted from its midnight, as `dayMinute`
 * gives them. For a caveat only: nothing is ranked by it.
 */
export function isHoliday(day: string, minutes: number): boolean {
  const date = day.slice(5)
  return date === '12-25' || date === '01-01' || (date === '12-31' && minutes >= 18 * 60)
}

export type SlotInfo = { current: Slot | null; next: Slot; nextInMin: number }

export function slotAt(d: Date, meta: Meta): SlotInfo {
  const m = dayMinute(d)
  const windows = slotWindows(sunFor(tripDay(d), meta).sunset)
  const current = windows.find(([, start, end]) => m >= start && m < end)?.[0] ?? null
  const upcoming = windows.find(([, start]) => start > m)
  if (upcoming) return { current, next: upcoming[0], nextInMin: upcoming[1] - m }
  return { current, next: 'breakfast', nextInMin: 1440 + 420 - m }
}

export type OpenState = 'open' | 'soon' | 'closed' | 'unknown'

/** Open now, opening within 45 minutes, closed, or unknown when hours were never confirmed. */
export function openState(hours: Hours | null, d: Date): OpenState {
  if (!hours) return 'unknown'
  const { minutes: m, dow } = goaClock(d)
  const day = (n: number) => hours[String((n + 7) % 7) as keyof Hours]
  for (const [open, close] of day(dow - 1)) {
    if (toMin(close) <= toMin(open) && m < toMin(close)) return 'open' // yesterday's range, past midnight
  }
  let soon = false
  for (const [o, c] of day(dow)) {
    const open = toMin(o)
    const close = toMin(c) <= open ? toMin(c) + 1440 : toMin(c)
    if (m >= open && m < close) return 'open'
    if (open > m && open - m <= 45) soon = true
  }
  for (const [o] of day(dow + 1)) {
    if (toMin(o) + 1440 - m <= 45) soon = true // tomorrow's range, opening just after midnight
  }
  return soon ? 'soon' : 'closed'
}

/** Whether a place operates on a trip day at all: only on its `openDays` when it has them, whatever its hours say. */
export const openOn = (p: { openDays?: number[] }, day: string) => !p.openDays || p.openDays.includes(weekday(day))

/** Whether confirmed hours have the place open at any moment in [from, to), epoch ms. */
export function openBetween(hours: Hours, from: number, to: number): boolean {
  if (!(from < to)) return false // also an unreadable date, which would never reach the loop's end
  // From the day before, whose last range may run past midnight into the stretch.
  for (let day = addDays(goaClock(new Date(from)).date, -1); ; day = addDays(day, 1)) {
    const midnight = goaInstant(day, '00:00').getTime()
    if (midnight >= to) return false
    for (const [o, c] of hours[String(weekday(day)) as keyof Hours]) {
      const close = toMin(c) <= toMin(o) ? toMin(c) + 1440 : toMin(c)
      if (midnight + toMin(o) * 60_000 < to && midnight + close * 60_000 > from) return true
    }
  }
}

/**
 * Whether a place can still be visited tonight: it operates today, and its hours, when confirmed, have it open at some
 * moment between now (or 18:00, if that is later) and 03:00. Unknown hours are not a closed sign.
 */
export function openTonight(p: { hours: Hours | null; openDays?: number[] }, now: Date): boolean {
  const day = tripDay(now)
  if (!openOn(p, day)) return false
  const from = Math.max(now.getTime(), goaInstant(day, '18:00').getTime())
  return !p.hours || openBetween(p.hours, from, goaInstant(addDays(day, 1), '03:00').getTime())
}

/**
 * When the stretch a place is open for now ends, in minutes from today's midnight (past 1440 after midnight). Ranges
 * that meet are one stretch, so lunch running into dinner shuts at the end of dinner. Null when it is not open or the
 * hours are unknown; Infinity when it stays open a day or more.
 */
export function closesAt(hours: Hours | null, d: Date): number | null {
  if (!hours) return null
  const { minutes: m, dow } = goaClock(d)
  const ranges = [-1, 0, 1, 2].flatMap(n =>
    hours[String((dow + n + 7) % 7) as keyof Hours].map(([o, c]) => [n * 1440 + toMin(o), n * 1440 + (toMin(c) <= toMin(o) ? toMin(c) + 1440 : toMin(c))]),
  )
  let end = ranges.find(([open, close]) => m >= open && m < close)?.[1]
  if (end === undefined) return null
  for (let next; (next = ranges.find(([open, close]) => open <= end! && close > end!)); ) end = next[1]
  return end - m >= 1440 ? Infinity : end
}

/**
 * The next opening, in minutes from today's midnight (past 1440 for tomorrow). Null when hours are unknown or the
 * next opening is a day or more away: beyond that a bare clock time would be read as today's.
 */
export function opensAt(hours: Hours | null, d: Date): number | null {
  if (!hours) return null
  const { minutes: m, dow } = goaClock(d)
  const opens = (n: number) => hours[String(n % 7) as keyof Hours].map(([o]) => toMin(o))
  const next = [...opens(dow).filter(o => o > m), ...opens(dow + 1).filter(o => o <= m).map(o => o + 1440)]
  return next.length ? Math.min(...next) : null
}
