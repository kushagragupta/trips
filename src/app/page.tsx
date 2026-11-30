'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/** The site root only forwards to the guide. The link is what shows if the script has not run. */
export default function Home() {
  const router = useRouter()
  useEffect(() => {
    router.replace('/goa/')
  }, [router])
  return (
    <main className="px-5 pt-[calc(env(safe-area-inset-top)+1.125rem)]">
      <a
        href="goa/"
        className="inline-flex h-11 items-center rounded-full border-[1.5px] border-ink px-4 text-sm font-semibold hover:bg-ink/5 active:bg-ink/10"
      >
        Open the Goa guide
      </a>
    </main>
  )
}
