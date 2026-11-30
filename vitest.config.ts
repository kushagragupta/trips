import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// Tests read the sample fixture, never the shipped data/goa, so new research cannot break or bend an assertion.
export default defineConfig({
  resolve: { alias: { '@data': at('./scripts/fixtures'), '@': at('./src') } },
  test: { environment: 'node', include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'] },
})
