import { describe, expect, it } from 'vitest'
import { tagLabel } from './labels'
import { TAGS } from './vocab'

describe('tag labels', () => {
  it('reads a tag as words', () => {
    expect(tagLabel('goan')).toBe('Goan')
    expect(tagLabel('night-market')).toBe('Night market')
    expect(tagLabel('sunset-view')).toBe('Sunset view')
  })
  it('does not call a place vegetarian for having vegetarian food', () => {
    expect(tagLabel('vegetarian')).toBe('Veg-friendly')
  })
  it('has a label for every tag', () => {
    for (const tag of TAGS) expect(tagLabel(tag)).toMatch(/^[A-Z][a-z]+([ -][a-z]+)*$/)
  })
})
