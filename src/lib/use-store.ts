'use client'
import { useSyncExternalStore } from 'react'
import { EMPTY, load, save, type UserState } from './store'

let state: UserState = EMPTY
let loaded = false
let failed = false
const listeners = new Set<() => void>()

function storage() {
  try {
    return window.localStorage
  } catch {
    return null // blocked by the browser
  }
}

function ensureLoaded() {
  if (loaded || typeof window === 'undefined') return
  const s = storage()
  if (s) state = load(s)
  loaded = true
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
  state = change(state)
  const s = storage()
  failed = !s || !save(s, state)
  listeners.forEach(l => l())
}

const snapshot = () => {
  ensureLoaded()
  return state
}

export const useStore = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY)

/** True after a write could not be stored. The interface shows an inline error while it is true. */
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => failed, () => false)
