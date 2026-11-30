import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkLinks, collectUrls } from './check-links'
import { loadContent } from './load-content'

const sample = () => loadContent(path.resolve(process.cwd(), 'data/goa')).content!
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
