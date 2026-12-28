// lib/newYear.ts
//
// The New Year look: when it shows, which lights it features and how /new-year is
// grouped. Everything dated lives here, so the store changes back by itself.
// Tested by lib/newYear.test.mjs.

/** First moment the New Year look is off: 15 January 2027, 00:00 in India. */
const NEW_YEAR_ENDS_MS = Date.parse('2027-01-15T00:00:00+05:30')

/** True through 14 January 2027, India time. */
export function isNewYear(nowMs: number): boolean {
  return nowMs < NEW_YEAR_ENDS_MS
}

/** The line above the homepage heading. */
export function heroLine(nowMs: number): string {
  return isNewYear(nowMs) ? 'Begin 2027 in better light' : 'New home, new light'
}

/**
 * New Year Picks, in display order, by product slug (the last part of the product's
 * address). To swap a light, replace its slug. One that is sold out or renamed drops
 * out of the rail by itself.
 */
export const PICK_SLUGS = [
  'golden-and-amber-glass-chandelier-with-cylindrical-mesh-shades',
  'amber-fluted-glass-pendant-light-with-golden-decorative-top',
  'golden-glass-globe-wall-sconce-with-ring-frame',
  'golden-branch-pendant-light-with-four-frosted-glass-globes',
  'frosted-glass-flower-cluster-chandelier-with-golden-details',
  'golden-twin-cylindrical-glass-decorative-wall-light',
  'cream-fluted-marble-pendant-light',
  'vintage-inspired-fluted-glass-pendant-light-with-gun-black-finish',
  'amber-glass-led-cluster-chandelier-with-eight-textured-shades',
  'modern-golden-ring-pendant-light-with-white-glass-globe',
  'clear-glass-globe-led-pendant-light-with-golden-stem',
  'golden-botanical-leaf-acrylic-led-chandelier',
]

/**
 * Lights kept off the homepage rails and /new-year, by slug. They still sell from the
 * collections. This one's catalogue photo carries another shop's watermark: remove it
 * from the list once the photo is replaced.
 */
export const LEFT_OUT_SLUGS = ['golden-curved-arm-wall-light-with-white-glass-globe']

export interface PriceGroup {
  id: string
  title: string
  blurb: string
  /** Whole rupees, both ends included. */
  min?: number
  max?: number
}

export const PRICE_GROUPS: PriceGroup[] = [
  { id: 'under-5000', title: 'Under ₹5,000', blurb: 'Small changes for a bedside, a hallway or a mirror.', max: 4999 },
  { id: '5000-to-25000', title: '₹5,000 to ₹25,000', blurb: 'For the dining table and the living room.', min: 5000, max: 25000 },
  { id: 'statement', title: 'Statement pieces', blurb: 'Lights that the whole room is arranged around.', min: 25001 },
]

/** True when a listed price belongs in the group. ₹0 is a placeholder, never a price. */
export function inPriceGroup(group: PriceGroup, price: number): boolean {
  return price > 0 && price >= (group.min ?? 0) && price <= (group.max ?? Infinity)
}

/** The full listing behind a group, on the page that already filters by price. */
export function priceGroupHref(group: PriceGroup): string {
  const params = new URLSearchParams()
  if (group.min !== undefined) params.set('minPrice', String(group.min))
  if (group.max !== undefined) params.set('maxPrice', String(group.max))
  return `/collections?${params}`
}
