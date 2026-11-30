import fs from 'node:fs'
import path from 'node:path'
import { z } from 'zod'
import {
  AreaSchema, CATEGORIES, EventSchema, GuideSchema, ListSchema, MetaSchema, PlaceSchema, WatchSchema,
  type Content, type Place,
} from '../src/lib/schema'

export type Loaded = { content: Content | null; errors: string[] }

function parse<T>(schema: z.ZodType<T>, file: string, errors: string[]): T | null {
  let raw: unknown
  try {
    raw = JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (e) {
    errors.push(`${file}: ${(e as Error).message}`)
    return null
  }
  const r = schema.safeParse(raw)
  if (r.success) return r.data
  for (const i of r.error.issues) errors.push(`${file}: ${i.path.join('.') || '(root)'}: ${i.message}`)
  return null
}

/** Read and schema-check one destination folder. `content` is null when any file fails. */
export function loadContent(dir: string): Loaded {
  const errors: string[] = []
  const at = (...p: string[]) => path.join(dir, ...p)
  const meta = parse(MetaSchema, at('meta.json'), errors)
  const areas = parse(z.array(AreaSchema), at('areas.json'), errors)
  const places: Place[] = []
  for (const category of CATEGORIES) {
    const file = at('places', `${category}.json`)
    for (const p of parse(z.array(PlaceSchema), file, errors) ?? []) {
      if (p.category !== category) errors.push(`${file}: ${p.id}: category "${p.category}" does not match the file`)
      places.push(p)
    }
  }
  const events = parse(z.array(EventSchema), at('events.json'), errors)
  const lists = parse(z.array(ListSchema), at('lists.json'), errors)
  const guides = parse(z.array(GuideSchema), at('guides.json'), errors)
  const watchlist = parse(z.array(WatchSchema), at('instagram-watchlist.json'), errors)
  if (errors.length || !meta || !areas || !events || !lists || !guides || !watchlist) return { content: null, errors }
  return { content: { meta, areas, places, events, lists, guides, watchlist }, errors }
}
