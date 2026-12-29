// lib/relatedProducts.test.mjs
//
// "Related Pieces" on the product page. Run with:
//   node --test lib/relatedProducts.test.mjs
import assert from 'node:assert/strict'
import { test } from 'node:test'

const { productTraits, rankRelated, similarity } = await import('./relatedProducts.ts')

const PENDANT = 5
const WALL = 1

const product = (id, extra = {}) => ({
  id,
  categoryId: PENDANT,
  price: 5000,
  name: `X-${id}`,
  materials: 'Metal',
  bodyColors: 'Black',
  ...extra,
})
const rank = (current, candidates, limit) => rankRelated(current, candidates, productTraits, limit).map(p => p.id)
const traits = extra => productTraits(product(1, extra))

test('colour spellings settle into one family', () => {
  for (const bodyColors of ['GOLD', 'Golden', 'Brass Gold', 'Rose Gold']) {
    assert.deepEqual([...traits({ bodyColors }).colors], ['gold'], bodyColors)
  }
  assert.deepEqual([...traits({ bodyColors: 'Golden, Black' }).colors].sort(), ['black', 'gold'])
})

test('material misspellings settle into one family', () => {
  assert.deepEqual([...traits({ materials: 'Marbel' }).materials], ['marble'])
  assert.deepEqual([...traits({ materials: 'Glasss + Matel' }).materials].sort(), ['glass', 'metal'])
})

test('an empty colour or material field is read from the name', () => {
  const t = traits({ name: 'Golden Glass Globe Pendant', bodyColors: null, materials: '' })
  assert.deepEqual([...t.colors], ['gold'])
  assert.deepEqual([...t.materials], ['glass'])
})

test('style comes from the name and the first sentence only', () => {
  const t = traits({
    name: 'Ribbed Globe Pendant',
    description: 'Bring a sculptural accent home. Pairs well with floral curtains.',
  })
  assert.deepEqual([...t.styles].sort(), ['globe', 'ribbed', 'sculptural'])
})

test('each of material, colour, style and price decides the order on its own', () => {
  const current = product(1, { name: 'Globe Pendant', price: 5000 })
  const same = { name: 'Globe Pendant', price: 5000 }
  const odd = {
    material: { ...same, materials: 'Fabric' },
    colour: { ...same, bodyColors: 'White' },
    style: { ...same, name: 'Floral Pendant' },
    price: { ...same, price: 50000 },
  }
  for (const [what, extra] of Object.entries(odd)) {
    assert.deepEqual(rank(current, [product(2, extra), product(3, same)]), [3, 2], what)
  }
})

test('a similar price outweighs a matching colour', () => {
  const current = product(1, { name: 'Globe Pendant' })
  const farPrice = product(2, { name: 'Globe Pendant', price: 50000 })
  const otherColour = product(3, { name: 'Globe Pendant', bodyColors: 'White' })
  assert.deepEqual(rank(current, [farPrice, otherColour]), [3, 2])
})

test('price closeness is symmetric and an unknown price scores nothing', () => {
  const at = price => traits({ price })
  assert.equal(similarity(at(5000), at(10000)), similarity(at(10000), at(5000)))
  assert.ok(similarity(at(5000), at(6000)) > similarity(at(5000), at(10000)))
  assert.ok(similarity(at(0), at(0)) < similarity(at(5000), at(50000)))
})

test('same category always comes first; other categories only fill the gap', () => {
  const current = product(1)
  const twinElsewhere = product(2, { categoryId: WALL })
  const poorMatch = product(3, { materials: 'Fabric', bodyColors: 'White', price: 90000 })
  assert.deepEqual(rank(current, [twinElsewhere, poorMatch]), [3, 2])
  assert.deepEqual(rank(current, [twinElsewhere, poorMatch], 1), [3])
})

test('never returns the current product, and stops at the limit', () => {
  const current = product(1)
  const all = [1, 2, 3, 4, 5, 6].map(id => product(id))
  assert.deepEqual(rank(current, all), [2, 3, 4, 5])
})
