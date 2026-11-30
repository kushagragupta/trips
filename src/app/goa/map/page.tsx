import { Suspense } from 'react'
import { MapLoading, MapScreen } from '@/components/map-screen'

export const metadata = { title: 'Map, Goa' }

export default function Page() {
  return (
    // The screen reads the address, so the exported page holds the fallback until the browser takes over.
    <Suspense fallback={<MapLoading />}>
      <MapScreen />
    </Suspense>
  )
}
