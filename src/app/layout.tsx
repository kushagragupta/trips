import type { Metadata, Viewport } from 'next'
import { Sofia_Sans, Sofia_Sans_Condensed } from 'next/font/google'
import './globals.css'

const sofia = Sofia_Sans({ subsets: ['latin'], variable: '--font-sofia' })
const sofiaCondensed = Sofia_Sans_Condensed({ subsets: ['latin'], weight: ['700', '800'], variable: '--font-sofia-condensed' })

export const metadata: Metadata = {
  title: { default: 'Goa, what next', template: '%s' },
  description: 'What to do next in Goa, and how to do it.',
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sofia.variable} ${sofiaCondensed.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
