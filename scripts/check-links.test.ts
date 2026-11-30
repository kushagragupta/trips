import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkLinks, collectUrls } from './check-links'
import { loadContent } from './load-content'

const sample = () => loadContent(path.resolve(process.cwd(), 'scripts/fixtures/goa')).content!
const dns = () => Object.assign(new Error('fetch failed'), { cause: { code: 'ENOTFOUND' } })

describe('check-links', () => {
  it('collects every outbound link once it is asked', () => {
    const urls = collectUrls(sample()).map(t => t.url)
    expect(urls).toContain('https://example.com/book') // a booking link
    expect(urls).toContain('https://example.com/thread-1') // a mention
    expect(urls).toContain('https://example.com/location-proof') // a fact source
    expect(urls).toContain('https://example.com/tickets-1') // a ticket link
    expect(urls).toContain('https://example.com/list') // a list source
    expect(urls).toContain('https://example.com/guide') // a guide link
  })
  it('passes when everything answers', async () => {
    const report = await checkLinks(sample(), async () => ({ status: 200 }))
    expect(report).toEqual({ errors: [], warnings: [] })
  })
  it('errors on 404 and on hosts that do not resolve, warns on blocks', async () => {
    const report = await checkLinks(sample(), async url => {
      if (url.endsWith('/book')) return { status: 404 }
      if (url.endsWith('/thread-1')) throw dns()
      if (url.endsWith('/list')) return { status: 403 }
      return { status: 200 }
    })
    expect(report.errors.join('\n')).toMatch(/example\.com\/book -> 404/)
    expect(report.errors.join('\n')).toMatch(/example\.com\/thread-1 -> dns/)
    expect(report.errors).toHaveLength(2)
    expect(report.warnings.join('\n')).toMatch(/example\.com\/list -> 403/)
  })
  it('treats a 410 as a dead link', async () => {
    const report = await checkLinks(sample(), async url => ({ status: url.endsWith('/book') ? 410 : 200 }))
    expect(report).toEqual({ errors: ['place sample-dinner-assagao: https://example.com/book -> 410'], warnings: [] })
  })
  it('warns, without failing, on 429, 500 and a timeout', async () => {
    const report = await checkLinks(sample(), async url => {
      if (url.endsWith('/book')) return { status: 429 }
      if (url.endsWith('/thread-1')) return { status: 500 }
      if (url.endsWith('/list')) throw new DOMException('The operation was aborted due to timeout', 'TimeoutError')
      return { status: 200 }
    })
    expect(report.errors).toEqual([])
    expect([...report.warnings].sort()).toEqual([
      'list sample-award-list: https://example.com/list -> timeout',
      'place sample-dinner-assagao: https://example.com/book -> 429',
      'place sample-dinner-assagao: https://example.com/thread-1 -> 500',
    ])
  })
  it('asks for a link once when the content carries it more than once', async () => {
    const c = sample()
    const book = c.places[0].links.booking!
    c.places[0].links.website = book // twice on one place
    c.events[0].ticketUrl = book // and again on an event
    expect(collectUrls(c).filter(t => t.url === book)).toHaveLength(3)
    const calls: string[] = []
    await checkLinks(c, async (url, init) => {
      calls.push(`${init.method} ${url}`)
      return { status: 200 }
    })
    expect(calls.filter(call => call === `HEAD ${book}`)).toHaveLength(1)
    expect(new Set(calls).size).toBe(calls.length)
  })
  it('retries with GET when HEAD is refused, and asks each URL once', async () => {
    const calls: string[] = []
    const report = await checkLinks(sample(), async (url, init) => {
      calls.push(`${init.method} ${url}`)
      return { status: init.method === 'HEAD' ? 405 : 200 }
    })
    expect(report.errors).toEqual([])
    expect(calls.filter(c => c === 'HEAD https://example.com/thread-1')).toHaveLength(1)
    expect(calls.filter(c => c === 'GET https://example.com/thread-1')).toHaveLength(1)
  })
})
