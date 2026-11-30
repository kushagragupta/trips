import { afterEach, describe, expect, it, vi } from 'vitest'
import { KEY, setDone, toggleSaved } from './store'

type Tab = typeof import('./use-store')

/** One browser profile: a localStorage every tab shares, and the storage event the browser sends the other tabs. */
function browser() {
  const rows = new Map<string, string>()
  const heard = new Set<(e: { key: string | null }) => void>()
  let full = false
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => rows.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (full) throw new DOMException('full', 'QuotaExceededError')
        rows.set(k, v)
      },
    },
    addEventListener: (type: string, fn: (e: { key: string | null }) => void) => type === 'storage' && heard.add(fn),
    removeEventListener: (_: string, fn: (e: { key: string | null }) => void) => heard.delete(fn),
  })
  return {
    stored: () => JSON.parse(rows.get(KEY) ?? 'null'),
    /** Each tab runs its own copy of the module. */
    open: async (): Promise<Tab> => {
      vi.resetModules()
      const tab = await import('./use-store')
      tab.snapshot() // a tab reads storage when it first renders
      return tab
    },
    announce: (key: string | null) => heard.forEach(fn => fn({ key })),
    /** Storage refuses every write while full. */
    fill: (on: boolean) => void (full = on),
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('two tabs', () => {
  it('a stale tab saving does not erase what another tab saved', async () => {
    const b = browser()
    const stale = await b.open() // loaded earlier
    const other = await b.open()
    other.update(s => toggleSaved(s, 'x'))
    stale.update(s => setDone(s, 'y', '2026-12-26'))
    expect(b.stored().items).toEqual({ x: { saved: true }, y: { done: '2026-12-26' } })
  })

  it('a tab shows what another tab saved, as soon as the browser says so', async () => {
    const b = browser()
    const watching = await b.open()
    const other = await b.open()
    other.update(s => toggleSaved(s, 'x'))
    b.announce(KEY)
    expect(watching.snapshot().items).toEqual({ x: { saved: true } })
  })

  it('a tab whose save failed keeps its unsaved change when another tab saves, and stores it later', async () => {
    const b = browser()
    const refused = await b.open()
    const other = await b.open()
    b.fill(true)
    refused.update(s => toggleSaved(s, 'x')) // held only in this tab, with the save-failed notice up
    b.fill(false)
    other.update(s => setDone(s, 'y', '2026-12-26')) // a smaller write that fits
    b.announce(KEY)
    expect(refused.snapshot().items).toEqual({ x: { saved: true }, y: { done: '2026-12-26' } })

    refused.update(s => toggleSaved(s, 'z')) // storage takes it now, with the change it refused before
    expect(b.stored().items).toEqual({ x: { saved: true }, y: { done: '2026-12-26' }, z: { saved: true } })
  })

  it('ignores storage events for other keys', async () => {
    const b = browser()
    const tab = await b.open()
    const before = tab.snapshot()
    b.announce('goa.pending')
    expect(tab.snapshot()).toBe(before)
  })
})
