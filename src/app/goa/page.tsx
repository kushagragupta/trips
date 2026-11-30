import type { Metadata } from 'next'
import { NowScreen } from '@/components/now-screen'

export const metadata: Metadata = { title: 'Now, Goa' }

export default function NowPage() {
  return <NowScreen />
}
