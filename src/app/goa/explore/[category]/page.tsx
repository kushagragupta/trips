import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { BrowseLoading } from '@/components/browse-parts'
import { CategoryScreen } from '@/components/category-screen'
import { CATEGORY_LABEL } from '@/lib/labels'
import type { Category } from '@/lib/schema'
import { CATEGORIES } from '@/lib/vocab'

type Props = { params: Promise<{ category: string }> }
const isCategory = (c: string): c is Category => (CATEGORIES as readonly string[]).includes(c)

export const dynamicParams = false
export const generateStaticParams = () => CATEGORIES.map(category => ({ category }))

export async function generateMetadata({ params }: Props) {
  const { category } = await params
  return isCategory(category) ? { title: `${CATEGORY_LABEL[category]}, Goa` } : {}
}

export default async function Page({ params }: Props) {
  const { category } = await params
  if (!isCategory(category)) notFound()
  return (
    // The screen reads the address, so the exported page holds the fallback until the browser takes over.
    <Suspense fallback={<BrowseLoading title={CATEGORY_LABEL[category]} back />}>
      <CategoryScreen category={category} />
    </Suspense>
  )
}
