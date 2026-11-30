import type { Content } from '../src/lib/schema'

export type Target = { url: string; where: string }
export type LinkReport = { errors: string[]; warnings: string[] }
type Init = { method: 'HEAD' | 'GET'; redirect: 'follow'; signal: AbortSignal; headers: Record<string, string> }
export type Fetcher = (url: string, init: Init) => Promise<{ status: number }>

/** Every http link in the content, with a label saying where it came from. */
export function collectUrls(c: Content): Target[] {
  const out: Target[] = []
  const add = (where: string, ...urls: (string | undefined)[]) => {
    for (const url of urls) if (url) out.push({ url, where })
  }
  for (const p of c.places) {
    add(`place ${p.id}`, p.links.maps, p.links.booking, p.links.website, p.links.instagram)
    add(`place ${p.id}`, ...p.signal.mentions.map(m => m.url), ...Object.values(p.verified.sources))
  }
  for (const e of c.events) add(`event ${e.id}`, e.ticketUrl, e.sourceUrl, ...Object.values(e.verified.sources))
  for (const l of c.lists) add(`list ${l.id}`, l.source.url)
  for (const g of c.guides) add(`guide ${g.id}`, ...g.steps.map(s => s.link?.url), ...Object.values(g.verified.sources))
  return out
}

async function probe(url: string, fetcher: Fetcher): Promise<'ok' | 'dns' | 'timeout' | number> {
  for (const method of ['HEAD', 'GET'] as const) {
    try {
      const res = await fetcher(url, {
        method,
        redirect: 'follow',
        signal: AbortSignal.timeout(15_000),
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; link-check)' },
      })
      if (res.status < 400) return 'ok'
      if (method === 'GET') return res.status
    } catch (e) {
      if ((e as { cause?: { code?: string } }).cause?.code === 'ENOTFOUND') return 'dns'
      if (method === 'GET') return 'timeout'
    }
  }
  return 'timeout'
}

/** Dead links (404, 410, unresolvable host) are errors. Anything else that is not a success is a warning. */
export async function checkLinks(c: Content, fetcher: Fetcher = fetch as unknown as Fetcher, concurrency = 6): Promise<LinkReport> {
  const unique = [...new Map(collectUrls(c).map(t => [t.url, t])).values()]
  const report: LinkReport = { errors: [], warnings: [] }
  let next = 0
  const worker = async () => {
    while (next < unique.length) {
      const t = unique[next++]
      const result = await probe(t.url, fetcher)
      if (result === 'ok') continue
      const line = `${t.where}: ${t.url} -> ${result}`
      if (result === 404 || result === 410 || result === 'dns') report.errors.push(line)
      else report.warnings.push(line)
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker))
  return report
}
