const TRACKING = /^(utm_.*|share|ref|igshid|si)$/

/** One spelling per link, for counting distinct links. Never shown or fetched: the data keeps the link as written. */
export function canonicalUrl(url: string): string {
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return url
  }
  for (const key of [...u.searchParams.keys()]) if (TRACKING.test(key)) u.searchParams.delete(key)
  // URL has already lowercased the scheme and host. The fragment is left out by not reading u.hash.
  return `${u.protocol}//${u.host.replace(/^www\./, '')}${u.pathname.replace(/\/+$/, '')}${u.search}`
}
