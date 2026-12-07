import type { Metadata } from 'next'
import { OfflineScreen } from '@/components/offline-screen'

export const metadata: Metadata = { title: 'No signal' }

/** Never linked to: the service worker answers with this page when a page cannot be fetched and is not kept. */
export default function Page() {
  return <OfflineScreen />
}
