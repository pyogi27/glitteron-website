// lib/homePicks.test.mjs
//
// The homepage's hand-picked rail. Run with:
//   node --test lib/homePicks.test.mjs
import assert from 'node:assert/strict'
import { test } from 'node:test'

const { dedupeProducts, selectPicks, PICKS_MIN } = await import('./homePicks.ts')

const product = (id, extra = {}) => ({ id: String(id), slug: `p-${id}`, price: 1000, ...extra })
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => product(from + i))
const slugs = (...ns) => ns.map(n => `p-${n}`)
const ids = (ps) => ps.map(p => p.id)

test('dedupeProducts keeps the first of each slug (or id when there is no slug)', () => {
  const ps = [product(1), product(2), product(1), { id: '9', slug: '', price: 1 }, { id: '9', slug: '', price: 2 }]
  assert.deepEqual(dedupeProducts(ps).map(p => [p.id, p.price]), [['1', 1000], ['2', 1000], ['9', 1]])
})

test('picks keep the order they were written in, not the catalogue order', () => {
  const picked = selectPicks(slugs(8, 7, 6, 5, 4, 3, 2, 1), range(1, 20), range(30, 40))
  assert.deepEqual(ids(picked), ['8', '7', '6', '5', '4', '3', '2', '1'])
})

test('one missing pick just drops out while enough are left', () => {
  const picked = selectPicks(slugs(1, 2, 3, 4, 99, 5, 6, 7, 8), range(1, 8), range(30, 40))
  assert.deepEqual(ids(picked), ['1', '2', '3', '4', '5', '6', '7', '8'])
})

test('too few picks are topped up to the minimum without repeats', () => {
  const picked = selectPicks(slugs(3, 1), range(1, 5), range(1, 20))
  assert.equal(picked.length, PICKS_MIN)
  assert.deepEqual(ids(picked), ['3', '1', '2', '4', '5', '6', '7', '8'])
})

test('a product the API repeats shows once', () => {
  const picked = selectPicks(slugs(1, 2), [product(1), product(1), product(2)], [])
  assert.deepEqual(ids(picked), ['1', '2'])
})

test('never shows a product priced ₹0, as a pick or as top-up', () => {
  const picked = selectPicks(slugs(1, 2), [product(1, { price: 0 }), product(2)], [product(3, { price: 0 }), product(4)])
  assert.deepEqual(ids(picked), ['2', '4'])
})

test('an empty catalogue picks nothing', () => {
  assert.deepEqual(selectPicks(slugs(1, 2), [], []), [])
})
