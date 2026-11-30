import { describe, expect, it } from 'vitest'
import { canonicalUrl } from './url'

describe('canonicalUrl', () => {
  it('reads three spellings of one Reddit link as the same link', () => {
    const spellings = [
      'https://www.reddit.com/r/goa/comments/abc123/best_food/',
      'https://reddit.com/r/goa/comments/abc123/best_food?utm_source=share&utm_medium=web2x',
      'https://Reddit.com/r/goa/comments/abc123/best_food/?share=1#comment-9',
    ]
    expect(new Set(spellings.map(canonicalUrl))).toEqual(new Set(['https://reddit.com/r/goa/comments/abc123/best_food']))
  })
  it('lowercases the host and drops a leading www, but leaves the path alone', () => {
    expect(canonicalUrl('https://WWW.Example.COM/Some/Path')).toBe('https://example.com/Some/Path')
    expect(canonicalUrl('https://wwwroom.example.com/a')).toBe('https://wwwroom.example.com/a')
  })
  it('drops a trailing slash, the bare root included', () => {
    expect(canonicalUrl('https://example.com/')).toBe('https://example.com')
    expect(canonicalUrl('https://example.com/a/b/')).toBe('https://example.com/a/b')
  })
  it('drops the fragment', () => {
    expect(canonicalUrl('https://example.com/a#section')).toBe('https://example.com/a')
  })
  it.each(['utm_source', 'utm_campaign', 'utm_anything', 'share', 'ref', 'igshid', 'si'])('drops the tracking parameter %s', key => {
    expect(canonicalUrl(`https://example.com/a?${key}=x`)).toBe('https://example.com/a')
  })
  it('keeps parameters that say which page it is', () => {
    expect(canonicalUrl('https://youtube.com/watch?v=abc&si=track')).toBe('https://youtube.com/watch?v=abc')
    expect(canonicalUrl('https://example.com/a?site=1&refs=2&utm_source=x&page=3')).toBe('https://example.com/a?site=1&refs=2&page=3')
    expect(canonicalUrl('https://example.com/a?v=1')).not.toBe(canonicalUrl('https://example.com/a?v=2'))
  })
  it('hands back text that is not a link unchanged', () => {
    expect(canonicalUrl('not a link')).toBe('not a link')
  })
})
