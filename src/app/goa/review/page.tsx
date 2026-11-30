import { notFound } from 'next/navigation'
import { ReviewScreen } from '@/components/review-screen'

export const metadata = { title: 'Review, Goa', robots: { index: false } }

export default function Page() {
  if (process.env.NEXT_PUBLIC_REVIEW !== '1') notFound()
  return <ReviewScreen />
}
