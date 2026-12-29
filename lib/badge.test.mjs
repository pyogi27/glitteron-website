// lib/badge.test.mjs
//
// Which badge a product card shows. Run with:
//   node --test lib/badge.test.mjs
import assert from 'node:assert/strict'
import { test } from 'node:test'

const { productBadge } = await import('./badge.ts')

const NOW = Date.parse('2026-12-29T12:00:00Z')

test('a product is New for 30 days after it was added, then not', () => {
  assert.equal(productBadge({ created_at: '2026-12-26T11:16:40.000Z' }, NOW), 'new')
  assert.equal(productBadge({ created_at: '2026-11-29T12:00:01.000Z' }, NOW), 'new')
  assert.equal(productBadge({ created_at: '2026-11-29T12:00:00.000Z' }, NOW), undefined)
})

test('the admin new_product tick does not keep an old product New', () => {
  assert.equal(productBadge({ created_at: '2026-05-16T00:00:00.000Z', new_product: true }, NOW), undefined)
})

test('Best Seller follows the admin tick and wins over New', () => {
  assert.equal(productBadge({ created_at: '2026-05-16T00:00:00.000Z', best_seller: true }, NOW), 'best')
  assert.equal(productBadge({ created_at: '2026-12-26T00:00:00.000Z', best_seller: true }, NOW), 'best')
})

test('a missing or garbled date shows no badge', () => {
  assert.equal(productBadge({}, NOW), undefined)
  assert.equal(productBadge({ created_at: null }, NOW), undefined)
  assert.equal(productBadge({ created_at: 'soon' }, NOW), undefined)
})
