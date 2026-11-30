import { CheckCircleIcon, CircleIcon } from '@phosphor-icons/react/dist/ssr'
import { ARC, arcPoint, dayPath, elapsedPath } from '@/lib/arc'
import { fmtDur, fmtMin } from '@/lib/time'

export type ArcPin = { min: number; label: string; state: 'done' | 'booked' | 'next' }

const LABEL_Y = 113
const GAP = 4
const short = (min: number) => fmtMin(min).replace(/ [ap]m$/, '')
// ponytail: label widths are estimated at 6 units a character, a little wide for this face. Measure the text if a label is ever dropped that had room.
const width = (text: string) => text.length * 6

/**
 * The day as one arc: daylight is the curve, night the dotted line after it, to scale.
 * Only the marker moves with the clock. Pins carry the same marks as the rows below.
 */
export function SunArc({ sunrise, sunset, nowMin, pins }: { sunrise: number; sunset: number; nowMin: number; pins: ArcPin[] }) {
  const now = arcPoint(nowMin, sunrise, sunset)
  const sunUp = nowMin > sunrise && nowMin <= sunset
  const elapsed = elapsedPath(nowMin, sunrise, sunset)
  const placed = pins.map(p => ({ ...p, ...arcPoint(p.min, sunrise, sunset) })).sort((a, b) => a.x - b.x)

  const sunriseText = fmtMin(sunrise)
  const sunsetText = `${short(sunset)} sunset`
  // A pin's time is written under the baseline only where it will not run into another label.
  const taken = [[ARC.left, ARC.left + width(sunriseText)], [ARC.dayRight - width(sunsetText), ARC.dayRight]]
  const labelled = new Set<number>()
  placed.forEach((p, i) => {
    const half = width(short(p.min)) / 2
    if (taken.some(([from, to]) => p.x - half - GAP < to && p.x + half + GAP > from)) return
    taken.push([p.x - half, p.x + half])
    labelled.add(i)
  })

  const sun =
    nowMin <= sunrise ? `Sunrise at ${fmtMin(sunrise)}.` : nowMin < sunset ? `Sunset in ${fmtDur(sunset - nowMin)}.` : `The sun set at ${fmtMin(sunset)}.`
  const plans = placed.map(p =>
    p.state === 'done' ? `${p.label} done.` : p.state === 'booked' ? `${p.label} booked for ${fmtMin(p.min)}.` : `${p.label} at ${fmtMin(p.min)}.`,
  )

  return (
    <svg
      data-arc
      viewBox={`0 0 ${ARC.width} 124`}
      role="img"
      aria-label={[`${fmtMin(nowMin)}.`, sun, ...plans].join(' ')}
      className="mt-1 block w-full fill-ink text-[12px] font-semibold"
    >
      <line x1={ARC.left} y1={ARC.baseline} x2={ARC.right} y2={ARC.baseline} className="stroke-line" strokeWidth="1.5" />
      <path d={dayPath()} fill="none" className="stroke-ink-2" strokeWidth="2" />
      {elapsed ? <path d={elapsed} fill="none" className="stroke-sun" strokeWidth="5" strokeLinecap="round" /> : null}
      <line
        x1={ARC.dayRight} y1={ARC.baseline} x2={ARC.right} y2={ARC.baseline}
        className="stroke-ink" strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round"
      />

      <text x={ARC.left} y={LABEL_Y}>{sunriseText}</text>
      <text x={ARC.dayRight} y={LABEL_Y} textAnchor="end">{sunsetText}</text>

      {placed.map((p, i) => {
        const Icon = p.state === 'done' ? CheckCircleIcon : CircleIcon
        return (
          <g key={`${p.min}-${p.label}`}>
            {p.y < ARC.baseline - 12 ? <line x1={p.x} y1={p.y} x2={p.x} y2={ARC.baseline} className="stroke-line" strokeWidth="1.5" /> : null}
            <circle cx={p.x} cy={p.y} r="10" className="fill-ground" />
            <Icon
              aria-hidden x={p.x - 9} y={p.y - 9} size={18}
              weight={p.state === 'done' ? 'bold' : 'fill'}
              className={p.state === 'booked' ? 'text-go' : 'text-ink'}
            />
            {labelled.has(i) ? <text x={p.x} y={LABEL_Y} textAnchor="middle">{short(p.min)}</text> : null}
          </g>
        )
      })}

      <circle
        r="10" strokeWidth="3"
        style={{ transform: `translate(${now.x}px, ${now.y}px)` }}
        className={`stroke-go transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${sunUp ? 'fill-sun' : 'fill-ground'}`}
      />
    </svg>
  )
}
