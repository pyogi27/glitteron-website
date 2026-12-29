// lib/relatedProducts.ts
//
// Picks "Related Pieces" for the product page: same category first, then the
// closest match on material, colour, style and price, with price counting double.
// Tested by lib/relatedProducts.test.mjs.

type Families = Record<string, RegExp>

// The admin fields are free text ("Golden", "GOLD", "Brass Gold"; "Marble",
// "Marbel"), so values are grouped into families before they are compared.
const COLOR_FAMILIES: Families = {
  gold: /gold|brass/i,
  black: /black/i,
  white: /white|frosted/i,
  cream: /cream|beige|ivory|peach/i,
  grey: /gr[ae]y|smok/i,
  clear: /transpar|transper|\bclear\b/i,
  amber: /amber|orange|yellow|terracotta/i,
  brown: /brown|walnut|wood|\boak\b/i,
  antique: /antique|bronze|copper/i,
  silver: /silver|chrome|nickel/i,
  green: /green/i,
  blue: /blue|teal/i,
  red: /\bred\b|pink|maroon/i,
  purple: /purple/i,
}

const MATERIAL_FAMILIES: Families = {
  metal: /\bmeta|matel|steel|\bmild\b|\biron\b|alumin|brass/i,
  glass: /glass|crystal/i,
  acrylic: /acry|\bpvc\b/i,
  wood: /wood|walnut|\boak\b/i,
  marble: /marb/i,
  stone: /stone|\brock\b|concrete|terrazzo/i,
  ceramic: /ceramic|terracotta/i,
  fabric: /fabri|silk|\bnet\b|leather|rexine/i,
  resin: /resin|polystyrene/i,
  woven: /jute|macrame|rattan|cane\b|bamboo/i,
  neon: /neon/i,
}

// The catalogue has no style field. These are the shape and look words its
// product names actually use (measured 2026-12-29).
const STYLE_FAMILIES: Families = {
  globe: /\bglobes?\b|spher|\borbs?\b|bubble/i,
  ring: /\brings?\b|\bhalo|\bhoops?\b|\bloops?\b|circular/i,
  disc: /\bdis[ck]s?\b/i,
  dome: /\bdomed?\b|\bbell\b|\bbowl/i,
  cone: /\bcones?\b|conical|tapered|flared/i,
  cylinder: /cylind|\btub(e|es|ular)\b|\bdrum\b|capsule/i,
  teardrop: /teardrop|\bdrops?\b/i,
  linear: /linear|\bbars?\b|horizontal/i,
  geometric: /geometric|angular|faceted|square|rectang|triang|\bcubes?\b|hexag|zigzag/i,
  floral: /floral|flower|petal|\bleaf\b|leaves|\bbranch|botanic|tulip|lotus|blossom/i,
  cluster: /cluster|cascad|staggered/i,
  tiered: /\btier|layered/i,
  ribbed: /ribbed|fluted|pleated|scalloped/i,
  textured: /textured|hammered|speckled/i,
  sculptural: /sculpt|organic|asymmetr|artistic|\bwav[ey]|curved|flowing|abstract/i,
  minimal: /minimal|\bslim\b|slender|sleek|understated/i,
  modern: /modern|contemporary/i,
  classic: /antique|vintage|ornate|classic|traditional|retro/i,
  caged: /\bcage|lantern|mesh/i,
  japandi: /japandi|woven|rustic|jute|rattan|macrame/i,
}

export interface TraitSource {
  id: number
  categoryId: number
  price: number
  name: string
  description?: string | null
  materials?: string | null
  bodyColors?: string | null
}

export interface ProductTraits {
  categoryId: number
  price: number
  materials: Set<string>
  colors: Set<string>
  styles: Set<string>
}

const familiesIn = (text: string, families: Families): Set<string> =>
  new Set(Object.keys(families).filter(key => families[key].test(text)))

export function productTraits(p: TraitSource): ProductTraits {
  // Later sentences describe the room around the light, not the light.
  const firstSentence = (p.description ?? '').trim().split(/\.\s/)[0]
  return {
    categoryId: p.categoryId,
    price: p.price,
    materials: familiesIn(p.materials || p.name, MATERIAL_FAMILIES),
    colors: familiesIn(p.bodyColors || p.name, COLOR_FAMILIES),
    styles: familiesIn(`${p.name} ${firstSentence}`, STYLE_FAMILIES),
  }
}

/** Shared share of two sets, 0 to 1. Nothing known on either side is no evidence: 0. */
function overlap(a: Set<string>, b: Set<string>): number {
  const shared = [...a].filter(x => b.has(x)).length
  return shared === 0 ? 0 : shared / (a.size + b.size - shared)
}

/** 1 for the same price, 0.5 for double or half. */
const priceCloseness = (a: number, b: number): number =>
  a > 0 && b > 0 ? Math.min(a, b) / Math.max(a, b) : 0

// Measured on the live catalogue (2026-12-29): against equal weights, doubling price
// cuts picks more than 2x apart in price from 12% to 4%. Tripling it gains little
// more and costs style matches.
const PRICE_WEIGHT = 2

/** 0 (nothing in common) to 5 (same material, colour, style and price). */
export function similarity(a: ProductTraits, b: ProductTraits): number {
  return (
    overlap(a.materials, b.materials) +
    overlap(a.colors, b.colors) +
    overlap(a.styles, b.styles) +
    PRICE_WEIGHT * priceCloseness(a.price, b.price)
  )
}

/**
 * The closest `limit` candidates. Other categories only fill slots the current
 * one cannot. Ties keep the candidates' order, which is newest first.
 */
export function rankRelated<T extends { id: number }>(
  current: T,
  candidates: T[],
  traitsOf: (p: T) => ProductTraits,
  limit = 4,
): T[] {
  const target = traitsOf(current)
  return candidates
    .filter(p => p.id !== current.id)
    .map(product => {
      const traits = traitsOf(product)
      return {
        product,
        sameCategory: Number(traits.categoryId === target.categoryId),
        score: similarity(target, traits),
      }
    })
    .sort((a, b) => b.sameCategory - a.sameCategory || b.score - a.score)
    .slice(0, limit)
    .map(r => r.product)
}
