import { describe, expect, it } from 'vitest'
import { ARC, arcPoint, elapsedPath } from './arc'

const SUNRISE = 7 * 60
const SUNSET = 18 * 60

describe('arc', () => {
  it('starts at the left end at sunrise and ends at the day end at sunset', () => {
    expect(arcPoint(SUNRISE, SUNRISE, SUNSET)).toEqual({ x: ARC.left, y: ARC.baseline })
    const end = arcPoint(SUNSET, SUNRISE, SUNSET)
    expect(end.x).toBeCloseTo(ARC.dayRight)
    expect(end.y).toBeCloseTo(ARC.baseline)
  })
  it('peaks at solar midday', () => {
    const top = arcPoint((SUNRISE + SUNSET) / 2, SUNRISE, SUNSET)
    expect(top.x).toBeCloseTo((ARC.left + ARC.dayRight) / 2)
    expect(top.y).toBeCloseTo(ARC.baseline - ARC.height)
  })
  it('runs the night along the flat line and stops at 03:00', () => {
    expect(arcPoint(22 * 60 + 30, SUNRISE, SUNSET)).toEqual({ x: (ARC.dayRight + ARC.right) / 2, y: ARC.baseline })
    expect(arcPoint(30 * 60, SUNRISE, SUNSET)).toEqual({ x: ARC.right, y: ARC.baseline })
    expect(arcPoint(4 * 60, SUNRISE, SUNSET)).toEqual({ x: ARC.left, y: ARC.baseline })
  })
  it('draws the elapsed daylight up to the marker', () => {
    expect(elapsedPath(SUNRISE, SUNRISE, SUNSET)).toBe('')
    expect(elapsedPath((SUNRISE + SUNSET) / 2, SUNRISE, SUNSET)).toBe('M20 95 A115 70 0 0 1 135 25')
  })
})
