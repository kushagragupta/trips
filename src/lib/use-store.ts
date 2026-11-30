'use client'
import { useSyncExternalStore } from 'react'
import { EMPTY, KEY, load, save, type UserState } from './store'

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

function read() {
  const s = storage()
  if (s) state = load(s)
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
  // Build on what is stored, in case another tab saved since. Not after a failed write: this copy then holds
  // changes that storage does not.
  if (!failed) read()
  state = change(state)
  const s = storage()
  failed = !s || !save(s, state)
  listeners.forEach(l => l())
}

/** The state as this tab holds it, read outside React. */
export const snapshot = () => {
  ensureLoaded()
  return state
}

export const useStore = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY)

/** True after a write could not be stored. The interface shows an inline error while it is true. */
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => failed, () => false)
