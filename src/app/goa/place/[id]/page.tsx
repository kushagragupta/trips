import { notFound } from 'next/navigation'
import { PlaceDetail } from '@/components/place-detail'
import { PLACES, getPlace } from '@/lib/data'

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false
export const generateStaticParams = () => PLACES.map(p => ({ id: p.id }))

export async function generateMetadata({ params }: Props) {
  const place = getPlace((await params).id)
  return place ? { title: `${place.name}, Goa`, description: place.why } : {}
}

export default async function Page({ params }: Props) {
  const place = getPlace((await params).id)
  if (!place) notFound()
  return <PlaceDetail place={place} />
}
