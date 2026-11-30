import type { NextConfig } from 'next'

// The end-to-end build (playwright.config.ts) bundles the sample fixture into a folder of its own;
// every other build ships ./data and exports to ./out.
const data = process.env.GOA_DATA || './data'
const out = process.env.GOA_OUT

const nextConfig: NextConfig = {
  output: 'export',
  ...(out && { distDir: out }),
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  turbopack: {
    resolveAlias: { '@data/*': `${data}/*` },
    // Kept from the scaffold: without this loader Tailwind 4 is never run over the CSS.
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
