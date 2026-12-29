// lib/badge.ts
//
// Which badge a product card shows. Tested by lib/badge.test.mjs.

const NEW_FOR_MS = 30 * 24 * 60 * 60 * 1000

/** The fields of a raw API product row that decide its badge. */
export interface BadgeFields {
  created_at?: string | null
  /** Ticked by hand in the admin panel. */
  best_seller?: boolean | null
}

/**
 * One badge per card, Best Seller first. New is worked out from the date added; the
 * admin's `new_product` tick is ignored because nobody unticks it (on 2026-12-29 the
 * only 4 ticked products were 7 to 9 months old).
 */
export function productBadge(row: BadgeFields, nowMs: number = Date.now()): 'best' | 'new' | undefined {
  if (row.best_seller === true) return 'best'
  const addedMs = Date.parse(row.created_at ?? '')
  return nowMs - addedMs < NEW_FOR_MS ? 'new' : undefined // NaN compares false
}
