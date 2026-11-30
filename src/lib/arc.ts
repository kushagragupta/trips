export type ArcGeometry = { width: number; height: number; baseline: number; left: number; dayRight: number; right: number }

/** The arc's box in SVG units, taken from the picked sketch. Daylight is the curve; night is the flat line after it. */
export const ARC: ArcGeometry = { width: 390, height: 70, baseline: 95, left: 20, dayRight: 250, right: 370 }

const NIGHT_ENDS_MIN = 27 * 60 // the trip day ends at 03:00
const round = (n: number) => Math.round(n * 100) / 100

/** Where a minute of the trip day sits. Minutes run from the day's midnight and may pass 1440 for late night. */
export function arcPoint(min: number, sunrise: number, sunset: number, g: ArcGeometry = ARC): { x: number; y: number } {
  if (min <= sunrise) return { x: g.left, y: g.baseline }
  if (min <= sunset) {
    const f = (min - sunrise) / (sunset - sunrise)
    const rx = (g.dayRight - g.left) / 2
    return { x: round(g.left + rx - rx * Math.cos(Math.PI * f)), y: round(g.baseline - g.height * Math.sin(Math.PI * f)) }
  }
  const f = Math.min(1, (min - sunset) / (NIGHT_ENDS_MIN - sunset))
  return { x: round(g.dayRight + (g.right - g.dayRight) * f), y: g.baseline }
}

/** SVG path for the whole daylight curve. */
export const dayPath = (g: ArcGeometry = ARC) =>
  `M${g.left} ${g.baseline} A${(g.dayRight - g.left) / 2} ${g.height} 0 0 1 ${g.dayRight} ${g.baseline}`

/** SVG path for the daylight already spent, ending exactly at the marker. Empty before sunrise. */
export function elapsedPath(min: number, sunrise: number, sunset: number, g: ArcGeometry = ARC): string {
  if (min <= sunrise) return ''
  const p = arcPoint(Math.min(min, sunset), sunrise, sunset, g)
  return `M${g.left} ${g.baseline} A${(g.dayRight - g.left) / 2} ${g.height} 0 0 1 ${p.x} ${p.y}`
}
