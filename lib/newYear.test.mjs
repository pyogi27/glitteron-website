// lib/newYear.test.mjs
//
// When the New Year look shows, and how /new-year is grouped. Run with:
//   node --test lib/newYear.test.mjs
import assert from 'node:assert/strict'
import { test } from 'node:test'

const { isNewYear, heroLine, LEFT_OUT_SLUGS, PICK_SLUGS, PRICE_GROUPS, inPriceGroup, priceGroupHref } = await import('./newYear.ts')

const ist = (isoLocal) => Date.parse(`${isoLocal}+05:30`)

test('the look runs through 14 January and ends at midnight in India, not UTC', () => {
  assert.equal(isNewYear(ist('2026-12-28T12:00:00')), true)
  assert.equal(isNewYear(ist('2027-01-14T23:59:59')), true)
  assert.equal(isNewYear(ist('2027-01-15T00:00:00')), false)
})

test('the hero line changes on the same day', () => {
  assert.equal(heroLine(ist('2027-01-14T23:59:59')), 'Begin 2027 in better light')
  assert.equal(heroLine(ist('2027-01-15T00:00:00')), 'New home, new light')
})

test('there are 8 to 12 picks and none repeats', () => {
  assert.ok(PICK_SLUGS.length >= 8 && PICK_SLUGS.length <= 12)
  assert.equal(new Set(PICK_SLUGS).size, PICK_SLUGS.length)
})

test('no pick is a light that is being kept off these pages', () => {
  assert.deepEqual(PICK_SLUGS.filter(slug => LEFT_OUT_SLUGS.includes(slug)), [])
})

test('every real price falls in exactly one group, and ₹0 in none', () => {
  for (const price of [1, 4999, 5000, 25000, 25001, 115200]) {
    assert.equal(PRICE_GROUPS.filter(g => inPriceGroup(g, price)).length, 1, `₹${price}`)
  }
  assert.equal(PRICE_GROUPS.filter(g => inPriceGroup(g, 0)).length, 0)
})

test('each group links to the listing with the same limits', () => {
  assert.deepEqual(PRICE_GROUPS.map(priceGroupHref), [
    '/collections?maxPrice=4999',
    '/collections?minPrice=5000&maxPrice=25000',
    '/collections?minPrice=25001',
  ])
})
