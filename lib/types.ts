export interface Product {
  id: string
  apiProductId?: number
  slug: string
  /** The catalogue name — usually a bare model code ("1011", "DG-P184A"). */
  name: string
  /**
   * Descriptive name for the <h1> and structured data, composed from the
   * product's attributes when `name` is only a model code. See
   * lib/seo/product-copy.ts. Falls back to `name` for statically authored data.
   */
  headline?: string
  subtitle: string
  category: string
  badge?: 'new' | 'sale' | 'best'
  price: number
  /** Top of the variation price range when variations differ; cards show "From ₹price". */
  maxPrice?: number
  /** Buying it means picking a variation, so a card cannot add it straight to the cart. */
  hasVariations?: boolean
  originalPrice?: number
  discount?: number
  rating: number
  reviewCount: number
  sku: string
  stock: number
  images: string[]
  /** Detail page only: shown after the photos in the gallery. */
  videos?: { src: string; type: string }[]
  description: string
  /**
   * Sanitized key-features HTML (lib/keyFeatures.ts), safe for innerHTML. Undefined
   * when the product has none, including the editor's empty "<p></p>". Detail page only.
   */
  keyFeatures?: string
  specs: Record<string, string>
  variants: {
    sizes: string[]
    finishes: string[]
    crystalTones: { name: string; hex: string }[]
  }
  /**
   * Real ProductVariation rows, when the detail endpoint returned them.
   *
   * `variants` above is a flattened, de-duplicated view built for rendering selectors.
   * This is the authoritative list: each entry carries the id and the price that
   * checkout will actually charge. Empty when the product has no variations, or when
   * the list endpoint (which omits them) was the source.
   */
  variations?: ProductVariation[]
  reviews: Review[]
  whereUsed?: string   // e.g. "Living Room, Dining Room"
  arImage?: string     // AR/room visualizer image URL
  /** From the free-text productHeight; only when it plainly states a height. */
  heightMm?: number
  lightOnImage?: string // same product photographed with the light switched on
}

/**
 * A single purchasable variation of a product, normalised from the API's wide row.
 * `price` is authoritative and may differ from the parent product's price.
 */
export interface ProductVariation {
  id: number
  name: string
  size: string
  color: string
  price: number
  /** List price, struck through, when a website discount lowers `price`. */
  originalPrice?: number
  /** Whole percent saved, when discounted. */
  discount?: number
  /** Units available to sell: quantity - reservedQuantity, never below 0. */
  stock: number
  /** stock > 0. Derived, so it can never disagree with `stock`. */
  inStock: boolean
  /** mainImage first, then additionalImages. Empty when the row has no photography. */
  images?: string[]
  lightOnImage?: string
  /** Transparent cutout for the camera view; a variation lacks one exactly when its parent does. */
  arImage?: string
}

export interface Review {
  id: string
  author: string
  location: string
  date: string
  rating: number
  /** Optional headline the reviewer gave; absent on older/imported reviews. */
  title?: string | null
  text: string
  verified: boolean
}

export interface Room {
  id: string
  name: string
  tag: string
  subtitle: string
  count: number
  image: string
  slug: string
  /** Exact label the backend stores in a product's where_used array */
  whereUsed: string
}

export interface Testimonial {
  id: string
  author: string
  location: string
  rating: number
  text: string
  verified: boolean
}
