'use client'
import { directionsUrl } from '@/lib/links'
import { AIRPORT, type FlightRow as Flight } from '@/lib/now'
import { fmtDur, fmtTime } from '@/lib/time'
import { PILL } from './pill'

/** What a flight's row says. A departure leads with the time to leave, which is what there is to act on; an arrival with when it lands. */
export function flightText(row: Flight, now: Date): { big: string; lines: string[]; title: string; line?: string; late: boolean } {
  // The number names the flight on its own, and keeps the title to one line; without one the row says what it is.
  const flight = row.number.trim() || 'Flight'
  const { name } = AIRPORT[row.airport]
  if (row.dir === 'in' || !row.leaveBy) return { big: fmtTime(new Date(row.at)), lines: ['lands'], title: `${flight} lands at ${name}`, late: false }
  return {
    big: fmtTime(new Date(row.leaveBy)),
    lines: ['leave by', `about ${fmtDur(row.travelMin ?? 0)}`],
    title: `${flight} from ${name}`,
    line: `Departs ${fmtTime(new Date(row.at))}. Two hours at the airport and the ride are allowed for.`,
    late: Date.parse(row.leaveBy) <= now.getTime(),
  }
}

/**
 * A flight on its day, as a tide-table line above the rows. A departure is the day's next step, so it carries the red:
 * its time to leave, the words that say so, and the way to the airport. The ride is never red. An arrival is only a time.
 */
export function FlightRow({ row, now }: { row: Flight; now: Date }) {
  const text = flightText(row, now)
  const [time, half] = text.big.split(' ')
  const leaving = row.dir === 'out'
  return (
    <article data-testid="flight-row" className="grid grid-cols-[5.75rem_minmax(0,1fr)] gap-x-2.5 py-3.5">
      <div>
        <p className={`mb-1 font-display text-[2.5rem] leading-[0.95] font-extrabold ${leaving ? 'text-go' : ''}`}>{time}</p>
        {[`${half}, ${text.lines[0]}`, ...text.lines.slice(1)].map((line, i) => (
          <p key={line} className={`text-[0.78125rem] leading-[1.3] font-bold ${leaving && i === 0 ? 'text-go' : ''}`}>
            {line}
          </p>
        ))}
      </div>
      <div>
        <h2 className="text-[1.4375rem] leading-[1.15] font-bold text-balance">{text.title}</h2>
        {text.line ? <p className="mt-1 text-sm leading-normal font-semibold">{text.line}</p> : null}
        {text.late ? <p className="mt-1 text-sm font-bold text-go">Leave now</p> : null}
      </div>
      {leaving ? (
        <div className="col-span-2 mt-3">
          <a href={directionsUrl(AIRPORT[row.airport])} target="_blank" rel="noopener noreferrer" className={`${PILL.lg} ${PILL.go}`} data-primary-action="">
            Directions
          </a>
        </div>
      ) : null}
    </article>
  )
}
