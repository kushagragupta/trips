import { describe, expect, it } from 'vitest'
import { offlineLine, pagesOf, warm, type Offline } from './offline'

const page = (id: string) => [`/goa/place/${id}/`, `/goa/place/${id}/index.txt`]
const rest = [...page('a'), ...page('b'), ...page('c')]

/** A cache that holds addresses, and refuses a batch holding any address in `broken`. */
function fakeCache(held: string[] = [], broken: string[] = []) {
  const urls = new Set(held)
  const batches: string[][] = []
  return {
    urls,
    batches,
    keys: async () => [...urls].map(u => ({ url: `https://goa.test${u}` })),
    addAll: async (batch: string[]) => {
      batches.push(batch)
      if (batch.some(u => broken.includes(u))) throw new Error('no signal')
      for (const u of batch) urls.add(u)
    },
  }
}

describe('the offline copy of pages (W26)', () => {
  it('groups the files by the page they belong to', () => {
    expect(pagesOf(rest)).toEqual([page('a'), page('b'), page('c')])
  })
  it('fetches the pages a batch at a time, says how many of how many, and ends ready', async () => {
    const cache = fakeCache()
    const said: Offline[] = []
    await warm({ rest, cache, batch: 2, say: s => said.push(s) })
    expect(cache.batches).toEqual([[...page('a'), ...page('b')], page('c')])
    expect(said).toEqual([
      { state: 'saving', done: 0, total: 3 },
      { state: 'saving', done: 2, total: 3 },
      { state: 'ready', done: 3, total: 3 },
    ])
  })
  it('tries a batch that fails again after a short wait, and carries on when it then comes in (review F5)', async () => {
    const cache = fakeCache()
    const addAll = cache.addAll
    let drops = 2 // the signal drops twice, as on weak mobile data
    cache.addAll = async batch => {
      if (batch.includes('/goa/place/b/') && drops-- > 0) throw new Error('no signal')
      return addAll(batch)
    }
    const waits: number[] = []
    const said: Offline[] = []
    await warm({ rest, cache, batch: 1, say: s => said.push(s), wait: async ms => void waits.push(ms) })
    expect(waits).toEqual([2000, 5000])
    expect(said.at(-1)).toEqual({ state: 'ready', done: 3, total: 3 })
    expect(said.some(s => s.state === 'paused')).toBe(false)
  })
  it('stops at a batch that still fails after those tries and keeps what it has', async () => {
    const cache = fakeCache([], ['/goa/place/b/index.txt'])
    const said: Offline[] = []
    await warm({ rest, cache, batch: 1, say: s => said.push(s), wait: async () => {} })
    expect(cache.batches.filter(b => b.includes('/goa/place/b/'))).toHaveLength(3)
    expect(said.at(-1)).toEqual({ state: 'paused', done: 1, total: 3 })
    expect(cache.urls.has('/goa/place/c/')).toBe(false)
  })
  it('on the next open fetches only the pages it does not hold whole', async () => {
    // Page a is whole, page b lost one of its files, page c was never fetched.
    const cache = fakeCache([...page('a'), '/goa/place/b/'])
    const said: Offline[] = []
    await warm({ rest, cache, batch: 5, say: s => said.push(s) })
    expect(said[0]).toEqual({ state: 'saving', done: 1, total: 3 })
    expect(cache.batches).toEqual([[...page('b'), ...page('c')]])
    expect(said.at(-1)).toEqual({ state: 'ready', done: 3, total: 3 })
  })
  it('is ready at once when nothing is left to fetch', async () => {
    const said: Offline[] = []
    await warm({ rest, cache: fakeCache(rest), say: s => said.push(s) })
    expect(said).toEqual([{ state: 'ready', done: 3, total: 3 }])
  })
})

describe('what Trip says about the offline copy (W26)', () => {
  it('gives how many of how many, then ready', () => {
    expect(offlineLine({ state: 'saving', done: 120, total: 547 })).toBe('Saving for offline use: 120 of 547 pages.')
    expect(offlineLine({ state: 'ready', done: 547, total: 547 })).toBe('Ready for offline use.')
  })
  it('says where a failed batch left it and that it carries on', () => {
    expect(offlineLine({ state: 'paused', done: 120, total: 547 })).toBe('Offline copy paused at 120 of 547 pages. Tap Try again when you have signal.') // was a promise for the next open, with the app open and nothing to tap
  })
  it('says nothing where there is no worker', () => {
    expect(offlineLine({ state: 'off', done: 0, total: 0 })).toBe('')
  })
})
