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

describe('the offline copy of place and event pages (W26)', () => {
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
  it('stops at a batch that fails and keeps what it has', async () => {
    const cache = fakeCache([], ['/goa/place/b/index.txt'])
    const said: Offline[] = []
    await warm({ rest, cache, batch: 1, say: s => said.push(s) })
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
    expect(offlineLine({ state: 'saving', done: 120, total: 547 })).toBe('Saving for offline use: 120 of 547 place and event pages.')
    expect(offlineLine({ state: 'ready', done: 547, total: 547 })).toBe('Ready for offline use.')
  })
  it('says where a failed batch left it and that it carries on', () => {
    expect(offlineLine({ state: 'paused', done: 120, total: 547 })).toBe('Offline copy paused at 120 of 547 place and event pages. It carries on the next time the app is open with signal.')
  })
  it('says nothing where there is no worker', () => {
    expect(offlineLine({ state: 'off', done: 0, total: 0 })).toBe('')
  })
})
