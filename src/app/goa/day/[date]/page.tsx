import { notFound } from 'next/navigation'
import { DayScreen } from '@/components/day-screen'
import { META } from '@/lib/data'
import { fmtDay, tripDays } from '@/lib/time'

type Props = { params: Promise<{ date: string }> }
const DAYS = tripDays(META)

export const dynamicParams = false
export const generateStaticParams = () => DAYS.map(date => ({ date }))

export async function generateMetadata({ params }: Props) {
  const { date } = await params
  return DAYS.includes(date) ? { title: `${fmtDay(date)}, Goa` } : {}
}

export default async function Page({ params }: Props) {
  const { date } = await params
  if (!DAYS.includes(date)) notFound()
  return <DayScreen day={date} />
}
