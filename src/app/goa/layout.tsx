import { TabBar } from '@/components/tab-bar'
import { ThemeSync } from '@/components/theme-sync'

export default function GoaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ThemeSync />
      {/* 5.5rem: the 4rem tab bar plus room under the last row */}
      <main className="mx-auto max-w-lg pt-[env(safe-area-inset-top)] pb-[calc(5.5rem+env(safe-area-inset-bottom))]">{children}</main>
      <TabBar />
    </>
  )
}
