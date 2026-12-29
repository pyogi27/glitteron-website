'use client'
import { useRef, type MouseEvent } from 'react'
import Link from 'next/link'
import type { Product } from '@/lib/types'
import { useCartStore } from '@/lib/stores/cartStore'
import { announceAdd, tapHaptic } from '@/lib/stores/cartNoticeStore'

// 36px to look at, 44px to tap: the ::after widens the target without covering the photo.
const ROUND = 'relative after:absolute after:-inset-1 w-9 h-9 rounded-full flex items-center justify-center border-none bg-[#2C2825] text-[#EDE8E0] no-underline cursor-pointer transition-[background,transform] duration-300 hover:bg-gold active:scale-95'

const optionsIcon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M4 6h16M4 12h16M4 18h10" />
  </svg>
)

interface Props {
  product: Product
  /** False until mounted: the saved cart is unknown on the server. */
  ready: boolean
  /** The whole card is already a link to the product (list view). */
  insideLink?: boolean
}

/** The round "+" on a product card, which grows into − 1 + once the product is in the cart. */
export default function CardCartControl({ product, ready, insideLink = false }: Props) {
  const { addItem, updateQty, removeItem } = useCartStore.getState()
  // Matched on the product alone: the product page may have saved the line with a size
  // or finish label this card does not know.
  const savedLine = useCartStore((s) => s.items.find((i) => i.productId === product.id))
  const line = ready ? savedLine : undefined
  const addRef = useRef<HTMLButtonElement>(null)

  // A variation product has no single price or stock to add: send the shopper to pick
  // one rather than adding a variation they did not choose.
  if (product.hasVariations) {
    return insideLink ? (
      <span className={ROUND}>{optionsIcon}</span>
    ) : (
      <Link href={`/collections/${product.slug}`} aria-label={`Choose options for ${product.name}`} className={ROUND}>
        {optionsIcon}
      </Link>
    )
  }

  const maxQty = product.stock > 0 ? product.stock : undefined
  const atCap = line != null && maxQty != null && line.quantity >= maxQty

  const handleAdd = (e: MouseEvent) => {
    e.preventDefault() // list view: do not follow the card's link
    const added = addItem(
      line
        ? { ...line, quantity: 1, maxQty }
        : {
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.images[0],
            quantity: 1,
            size: product.variants.sizes[0] ?? '',
            finish: product.variants.finishes[0] ?? '',
            apiProductId: product.apiProductId,
            maxQty,
          },
    )
    // Later taps already show in the number, so only the first add (or a full cart) notifies.
    if (!line || added === 0) announceAdd({ name: product.name, image: product.images[0], added })
    else tapHaptic()
  }

  const handleRemoveOne = (e: MouseEvent) => {
    e.preventDefault()
    if (!line) return
    tapHaptic()
    if (line.quantity > 1) {
      updateQty(line, line.quantity - 1)
    } else {
      removeItem(line)
      addRef.current?.focus() // the − button is about to disappear
    }
  }

  return (
    <div className="flex items-center rounded-full bg-[#2C2825] text-[#EDE8E0] shadow-sm">
      {line && (
        <>
          <button type="button" onClick={handleRemoveOne} aria-label={`Remove one ${product.name} from cart`} className={ROUND}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M5 12h14" />
            </svg>
          </button>
          <span aria-live="polite" className="min-w-5 text-center text-[13px] font-semibold tabular-nums">{line.quantity}</span>
        </>
      )}
      <button
        ref={addRef}
        type="button"
        onClick={handleAdd}
        aria-label={line ? `Add one more ${product.name}` : `Add ${product.name} to cart`}
        // Not `disabled`: that drops keyboard focus, and a tap still explains why.
        aria-disabled={atCap}
        className={`${ROUND} ${atCap ? 'opacity-40' : ''}`}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  )
}
