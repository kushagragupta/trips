import type { Hours } from '@/lib/schema'
import { fmtMin, toMin, tripDay } from '@/lib/time'

const DAYS: [keyof Hours, string][] = [['1', 'Mon'], ['2', 'Tue'], ['3', 'Wed'], ['4', 'Thu'], ['5', 'Fri'], ['6', 'Sat'], ['0', 'Sun']]

/**
 * Opening hours as seven tide-table lines, Monday first, the day in the page's left column.
 * Today is the trip day, so at 1 am the marked line is still the evening that began it.
 */
export function HoursTable({ hours, now }: { hours: Hours; now: Date | null }) {
  const today = now ? String(new Date(`${tripDay(now)}T00:00:00Z`).getUTCDay()) : null
  return (
    <table className="w-full text-[0.9375rem] leading-[1.35] tabular-nums">
      <tbody className="divide-y-[1.5px] divide-line">
        {DAYS.map(([key, label]) => {
          const weight = key === today ? 'font-extrabold' : 'font-semibold'
          return (
            <tr key={key}>
              <th scope="row" className={`w-[6.375rem] py-2 text-left align-top ${weight}`}>
                {key === today ? `${label}, today` : label}
              </th>
              <td className={`py-2 ${weight}`}>
                {/* A day served in two sittings gives each its own line, so a range never breaks across two. */}
                {hours[key].length
                  ? hours[key].map(([open, close], i) => (
                      <span key={open} className="block">
                        {`${fmtMin(toMin(open))} to ${fmtMin(toMin(close))}${i < hours[key].length - 1 ? ',' : ''}`}
                      </span>
                    ))
                  : 'Closed'}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
