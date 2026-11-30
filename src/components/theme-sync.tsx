'use client'
import { useEffect } from 'react'
import { useStore } from '@/lib/use-store'

/** Mirrors the stored theme choice onto <html>. 'system' removes the attribute so the media query decides. */
export function ThemeSync() {
  const { theme } = useStore()
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'system') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', theme)
  }, [theme])
  return null
}
