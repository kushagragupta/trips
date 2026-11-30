import { afterEach, describe, expect, it, vi } from 'vitest'
import { everyMinute, watchBlocked } from './use-now'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('the clock', () => {
  it('ticks as each minute turns, not a minute after it started', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-26T17:00:30.500+05:30'))
    const tick = vi.fn()
    const stop = everyMinute(tick)
    vi.advanceTimersByTime(29_499)
    expect(tick).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1) // 5:01:00 pm
    expect(tick).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(60_000) // 5:02:00 pm
    expect(tick).toHaveBeenCalledTimes(2)
    stop()
    vi.advanceTimersByTime(120_000)
    expect(tick).toHaveBeenCalledTimes(2)
  })
})

describe('location refused', () => {
  /** A geolocation permission whose handlers can be counted. */
  function permission() {
    const status = new EventTarget() as EventTarget & { state: PermissionState; onchange: (() => void) | null }
    status.state = 'prompt'
    status.onchange = null
    let attached = 0
    const add = status.addEventListener.bind(status)
    const remove = status.removeEventListener.bind(status)
    status.addEventListener = (...args: Parameters<typeof add>) => (attached++, add(...args))
    status.removeEventListener = (...args: Parameters<typeof remove>) => (attached--, remove(...args))
    let answer!: () => void
    const asked = new Promise<void>(resolve => (answer = resolve))
    vi.stubGlobal('navigator', { permissions: { query: () => asked.then(() => status) } })
    const change = (state: PermissionState) => {
      status.state = state
      status.onchange?.()
      status.dispatchEvent(new Event('change'))
    }
    return { answer, change, attached: () => attached + (status.onchange ? 1 : 0) }
  }

  it('follows the permission, and lets go of it when stopped', async () => {
    const p = permission()
    const seen: boolean[] = []
    const stop = watchBlocked(b => seen.push(b))
    p.answer()
    await Promise.resolve()
    await Promise.resolve()
    p.change('denied')
    expect(seen).toEqual([false, true])
    stop()
    expect(p.attached()).toBe(0)
    p.change('granted')
    expect(seen).toEqual([false, true])
  })

  it('attaches nothing when stopped before the browser answers', async () => {
    const p = permission()
    const stop = watchBlocked(() => {})
    stop()
    p.answer()
    await Promise.resolve()
    await Promise.resolve()
    expect(p.attached()).toBe(0)
  })
})
