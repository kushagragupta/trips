import { notFound } from 'next/navigation'
import { EventDetail } from '@/components/event-detail'
import { EVENTS, getEvent } from '@/lib/data'

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false
export const generateStaticParams = () => EVENTS.map(e => ({ id: e.id }))

export async function generateMetadata({ params }: Props) {
  const event = getEvent((await params).id)
  return event ? { title: `${event.title}, Goa`, description: event.why } : {}
}

export default async function Page({ params }: Props) {
  const event = getEvent((await params).id)
  if (!event) notFound()
  return <EventDetail event={event} />
}
