'use client'
import { useSyncExternalStore } from 'react'
import { EMPTY, KEY, load, save, type UserState } from './store'

let state: UserState = EMPTY
let loaded = false
// Changes storage refused: held in this tab, laid again over every read, until a write takes them. ponytail: a Save
// toggle replayed over another tab's save of the same item turns it back; recording the intended value would fix that.
let unsaved: ((s: UserState) => UserState)[] = []
const listeners = new Set<() => void>()

function storage() {
  try {
    return window.localStorage
  } catch {
    return null // blocked by the browser
  }
}

/** What is stored, with this tab's unsaved changes on top, so another tab's save does not wipe them. */
function read() {
  const s = storage()
  if (s) state = unsaved.reduce((next, change) => change(next), load(s))
}

function ensureLoaded() {
  if (loaded || typeof window === 'undefined') return
  read()
  loaded = true
  // Another tab, or the installed app beside a browser tab, saved: show its copy here too.
  window.addEventListener('storage', e => {
    if (e.key !== KEY && e.key !== null) return
    read()
    listeners.forEach(l => l())
  })
}

function subscribe(listener: () => void) {
  ensureLoaded()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Apply a pure update from `store.ts`, persist it, and re-render every subscriber. */
export function update(change: (s: UserState) => UserState) {
  ensureLoaded()
  read() // build on what is stored, in case another tab saved since
  state = change(state)
  const s = storage()
  unsaved = s && save(s, state) ? [] : [...unsaved, change]
  listeners.forEach(l => l())
}

/** The state as this tab holds it, read outside React. */
export const snapshot = () => {
  ensureLoaded()
  return state
}

export const useStore = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY)

/** True after a write could not be stored. The interface shows an inline error while it is true. */
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => unsaved.length > 0, () => false)
