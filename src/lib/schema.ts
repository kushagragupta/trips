import { z } from 'zod'
import { CATEGORIES, SLOTS, TAGS } from './vocab'

export { CATEGORIES, SLOTS, TAGS }

const Slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'must be a lowercase slug')
/** True when the leading YYYY-MM-DD is a day on the calendar. JS rolls 02-30 over to March, so compare the round trip. */
const onCalendar = (s: string) => {
  const day = s.slice(0, 10)
  const d = new Date(`${day}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === day
}
const NO_SUCH_DATE = 'must be a date that exists'
export const IsoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, { error: 'must be YYYY-MM-DD', abort: true })
  .refine(onCalendar, NO_SUCH_DATE)
const Clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'must be HH:MM')
const GoaDateTime = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d:[0-5]\d\+05:30$/, { error: 'must be an ISO datetime ending +05:30', abort: true })
  .refine(onCalendar, NO_SUCH_DATE)
export const Url = z.url({ protocol: /^https?$/, error: 'must be an http or https link' })
const Tier = z.union([z.literal(1), z.literal(2), z.literal(3)])

export const AreaSchema = z
  .object({
    id: Slug,
    name: z.string().min(1),
    region: z.enum(['north', 'central', 'south']),
    lat: z.number(),
    lng: z.number(),
    order: z.number().int(), // position north to south
  })
  .strict()

export const MentionSchema = z
  .object({
    source: z.enum(['reddit', 'instagram', 'x', 'youtube', 'quora', 'web', 'list']),
    url: Url,
    note: z.string().optional(), // own words, never a copied quote
  })
  .strict()

export const VerifiedSchema = z
  .object({
    on: IsoDate,
    sources: z
      .object({
        location: Url.optional(),
        hours: Url.optional(),
        contact: Url.optional(),
        price: Url.optional(),
        dates: Url.optional(),
      })
      .strict(),
    unconfirmed: z.array(z.enum(['location', 'hours', 'contact', 'price', 'dates'])), // facts that could not be confirmed
  })
  .strict()

/** Opening ranges per weekday, '0' is Sunday. A close at or before the open means it runs past midnight. */
const DayHours = z.array(z.tuple([Clock, Clock]))
export const HoursSchema = z
  .object({ '0': DayHours, '1': DayHours, '2': DayHours, '3': DayHours, '4': DayHours, '5': DayHours, '6': DayHours })
  .strict()

export const PlaceSchema = z
  .object({
    id: Slug,
    name: z.string().min(1),
    category: z.enum(CATEGORIES),
    tags: z.array(z.enum(TAGS)),
    area: Slug,
    locality: z.string().min(1).optional(), // its own town, when the listed area misnames it: "Aldona", "Dandeli, Karnataka"
    lat: z.number(),
    lng: z.number(),
    approx: z.literal(true).optional(), // the pin is a street, ward or village centre, not the door
    outsideGoa: z.literal(true).optional(),
    meetAt: z.string().min(1).optional(), // a name a cab driver can find for where an activity starts
    tier: Tier,
    why: z.string().min(1).max(140),
    tips: z.array(z.string().min(1)).max(3),
    slots: z.array(z.enum(SLOTS)).min(1),
    durationMin: z.number().int().positive(),
    hours: HoursSchema.nullable(),
    openDays: z.array(z.number().int()).min(1).optional(), // weekdays it operates, 0 is Sunday, when the days are confirmed but hours are not
    price: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).nullable(),
    priceNote: z.string().optional(),
    bookAhead: z.boolean(),
    bookAheadNote: z.string().optional(),
    links: z
      .object({
        maps: Url,
        phone: z.string().regex(/^\+\d{8,15}$/, 'must be + and digits').optional(),
        whatsapp: z.string().regex(/^\d{8,15}$/, 'must be digits only, with country code').optional(),
        booking: Url.optional(),
        website: Url.optional(),
        instagram: Url.optional(),
      })
      .strict(),
    signal: z.object({ score: z.number(), mentions: z.array(MentionSchema).max(5) }).strict(),
    verified: VerifiedSchema,
  })
  .strict()

export const EventSchema = z
  .object({
    id: Slug,
    title: z.string().min(1),
    type: z.enum(['gig', 'party', 'festival', 'market', 'religious', 'other']),
    placeId: Slug.optional(),
    venueName: z.string().min(1),
    area: Slug,
    lat: z.number(),
    lng: z.number(),
    approx: z.literal(true).optional(), // the pin is a street, ward or village centre, not the door
    start: GoaDateTime,
    timeTba: z.literal(true).optional(), // the clock time in start is a placeholder: only the date is known
    end: GoaDateTime.optional(),
    lineup: z.array(z.string()),
    price: z.string().optional(),
    ticketUrl: Url.optional(),
    sourceUrl: Url,
    status: z.enum(['confirmed', 'rumoured', 'sold-out', 'cancelled']),
    tier: Tier,
    why: z.string().min(1).max(140),
    verified: VerifiedSchema,
  })
  .strict()

export const ListSchema = z
  .object({
    id: Slug,
    title: z.string().min(1),
    source: z.object({ name: z.string().min(1), url: Url, year: z.number().int().optional() }).strict(),
    note: z.string().optional(),
    items: z.array(Slug),
    ranks: z.array(z.number().int().positive()).optional(), // the published rank of each item, same length and order as items
  })
  .strict()

export const GuideSchema = z
  .object({
    id: Slug,
    title: z.string().min(1),
    summary: z.string().min(1),
    steps: z.array(
      z.object({ text: z.string().min(1), link: z.object({ label: z.string().min(1), url: Url }).strict().optional() }).strict(),
    ),
    related: z.array(Slug).optional(), // place ids this guide links to
    relatedDays: z.array(IsoDate).optional(), // trip days this guide links to
    verified: VerifiedSchema,
  })
  .strict()

export const MetaSchema = z
  .object({
    destination: z.literal('goa'),
    sample: z.boolean().optional(), // true while the data is the hand-made sample set
    window: z.object({ start: IsoDate, end: IsoDate }).strict(),
    generatedOn: IsoDate,
    eventsRefreshedOn: IsoDate,
    sun: z.array(z.object({ date: IsoDate, sunrise: Clock, sunset: Clock }).strict()),
  })
  .strict()

export const WatchSchema = z
  .object({
    handle: z.string().regex(/^[A-Za-z0-9._]+$/, 'handle without the @'),
    kind: z.enum(['venue', 'promoter', 'listing']),
    placeId: Slug.optional(),
    note: z.string().optional(),
  })
  .strict()

export type Category = (typeof CATEGORIES)[number]
export type Slot = (typeof SLOTS)[number]
export type Tier = 1 | 2 | 3
export type Area = z.infer<typeof AreaSchema>
export type Mention = z.infer<typeof MentionSchema>
export type Hours = z.infer<typeof HoursSchema>
export type Place = z.infer<typeof PlaceSchema>
export type GoaEvent = z.infer<typeof EventSchema>
export type List = z.infer<typeof ListSchema>
export type Guide = z.infer<typeof GuideSchema>
export type Meta = z.infer<typeof MetaSchema>
export type Watch = z.infer<typeof WatchSchema>
export type Content = {
  meta: Meta
  areas: Area[]
  places: Place[]
  events: GoaEvent[]
  lists: List[]
  guides: Guide[]
  watchlist: Watch[]
}
