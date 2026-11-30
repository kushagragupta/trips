import { notFound } from 'next/navigation'
import { ListScreen } from '@/components/list-screen'
import { LISTS, getList } from '@/lib/data'

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false
export const generateStaticParams = () => LISTS.map(l => ({ id: l.id }))

export async function generateMetadata({ params }: Props) {
  const list = getList((await params).id)
  return list ? { title: `${list.title}, Goa` } : {}
}

export default async function Page({ params }: Props) {
  const list = getList((await params).id)
  if (!list) notFound()
  return <ListScreen list={list} />
}
