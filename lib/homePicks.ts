// lib/homePicks.ts
//
// Pure helpers for the homepage product sections (app/page.tsx).
// Tested by lib/homePicks.test.mjs.

/** Fewer hand-picked lights than this and the rail is topped up from the catalogue. */
export const PICKS_MIN = 8

interface Candidate {
  id: string
  slug?: string
  price: number
}

/**
 * First of each product. GET /api/products repeats products within one page of
 * results, so every slice of it needs this before it is shown.
 */
export function dedupeProducts<T extends Candidate>(products: readonly T[]): T[] {
  const seen = new Set<string>()
  return products.filter(p => {
    const key = p.slug || p.id
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/**
 * The hand-picked rail: `slugs` in the order given, skipping any that `candidates`
 * does not hold (sold out, renamed). Fewer than PICKS_MIN tops up from `fill` without
 * repeats. A ₹0 price is a placeholder, so it is never shown.
 */
export function selectPicks<T extends Candidate>(
  slugs: readonly string[],
  candidates: readonly T[],
  fill: readonly T[],
): T[] {
  const bySlug = new Map(candidates.filter(p => p.price > 0).map(p => [p.slug, p]))
  const picks = slugs.flatMap(slug => bySlug.get(slug) ?? [])
  if (picks.length >= PICKS_MIN) return picks
  return dedupeProducts([...picks, ...fill.filter(p => p.price > 0)]).slice(0, PICKS_MIN)
}
