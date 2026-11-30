import { Suspense } from 'react'
import { BrowseLoading } from '@/components/browse-parts'
import { ExploreScreen } from '@/components/explore-screen'

export const metadata = { title: 'Explore, Goa' }

export default function Page() {
  return (
    // The screen reads the address, so the exported page holds the fallback until the browser takes over.
    <Suspense fallback={<BrowseLoading title="Explore" />}>
      <ExploreScreen />
    </Suspense>
  )
}
