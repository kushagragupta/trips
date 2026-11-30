import type { Category, Slot } from './schema'

export const CATEGORY_LABEL: Record<Category, string> = {
  eat: 'Eat', drink: 'Drink', party: 'Parties and gigs', beach: 'Beaches', adventure: 'Adventure',
  daytrip: 'Day trips', shop: 'Shopping', culture: 'Culture', wellness: 'Wellness',
}
export const SOURCE_LABEL = { reddit: 'Reddit', instagram: 'Reel', x: 'X', youtube: 'YouTube', quora: 'Quora', web: 'Article', list: 'List' } as const
export const TIER_LABEL = { 1: 'Must-do', 2: 'Great', 3: 'If nearby' } as const
export const WHERE_LABEL = { gps: 'your location', stay: 'your stay', panjim: 'Panjim' } as const
export const SLOT_LABEL: Record<Slot, string> = { breakfast: 'Breakfast', day: 'Daytime', sunset: 'Sunset', dinner: 'Dinner', late: 'Late night' }
