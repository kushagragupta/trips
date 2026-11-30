import { notFound } from 'next/navigation'
import { GuideScreen } from '@/components/guide-screen'
import { GUIDES, getGuide } from '@/lib/data'

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false
export const generateStaticParams = () => GUIDES.map(g => ({ id: g.id }))

export async function generateMetadata({ params }: Props) {
  const guide = getGuide((await params).id)
  return guide ? { title: `${guide.title}, Goa`, description: guide.summary } : {}
}

export default async function Page({ params }: Props) {
  const guide = getGuide((await params).id)
  if (!guide) notFound()
  return <GuideScreen guide={guide} />
}
