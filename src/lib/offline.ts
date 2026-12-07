/** Where the offline copy of the place and event pages stands. `off`: no service worker here (a dev build, an old browser). */
export type Offline = { state: 'off' | 'saving' | 'paused' | 'ready'; done: number; total: number }

/** What scripts/precache.mjs writes: the cache the build's worker serves from, the files it fetched itself, and the rest. */
export type Precache = { cache: string; core: string[]; rest: string[] }

type CacheLike = { keys(): Promise<readonly { url: string }[]>; addAll(urls: string[]): Promise<void> }

/** Files grouped by the page they belong to (its folder), in the order given. A page is saved when all of them are. */
export function pagesOf(urls: string[]): string[][] {
  const pages = new Map<string, string[]>()
  for (const url of urls) {
    const dir = url.slice(0, url.lastIndexOf('/') + 1)
    pages.set(dir, [...(pages.get(dir) ?? []), url])
  }
  return [...pages.values()]
}

/**
 * Fetches the pages the cache does not hold whole, `batch` pages at a time, saying where it stands after each batch.
 * A batch that fails stops it there, paused: what was fetched is kept, and the next call carries on from it.
 */
export async function warm({ rest, cache, batch = 8, say }: { rest: string[]; cache: CacheLike; batch?: number; say(now: Offline): void }): Promise<void> {
  const pages = pagesOf(rest)
  const held = new Set((await cache.keys()).map(req => new URL(req.url).pathname))
  const missing = pages.filter(files => !files.every(url => held.has(url)))
  const total = pages.length
  let done = total - missing.length
  for (let i = 0; i < missing.length; i += batch) {
    say({ state: 'saving', done, total })
    const some = missing.slice(i, i + batch)
    try {
      await cache.addAll(some.flat())
    } catch {
      return say({ state: 'paused', done, total })
    }
    done += some.length
  }
  say({ state: 'ready', done, total })
}

/** Where the offline copy stands, in words. Nothing where there is no service worker to keep one. */
export function offlineLine({ state, done, total }: Offline): string {
  const of = `${done} of ${total} page${total === 1 ? '' : 's'}` // short enough for one line at 390 pixels
  if (state === 'ready') return 'Ready for offline use.'
  if (state === 'saving') return `Saving for offline use: ${of}.`
  if (state === 'paused') return `Offline copy paused at ${of}. It carries on the next time the app is open with signal.`
  return ''
}

let now: Offline = { state: 'off', done: 0, total: 0 }
const heard = new Set<() => void>()

/** For useSyncExternalStore: the Trip screen shows the state while the copy is fetched from wherever the app was opened. */
export const offline = {
  get: () => now,
  subscribe(fn: () => void) {
    heard.add(fn)
    return () => heard.delete(fn)
  },
  set(next: Offline) {
    now = next
    heard.forEach(fn => fn())
  },
}
