'use client'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useCartNoticeStore } from '@/lib/stores/cartNoticeStore'

const VISIBLE_MS = 4000

/** "Added to cart" notification, mounted once in the root layout. */
export default function CartNotice() {
  const { notice, hide } = useCartNoticeStore()
  // Held open while the mouse or keyboard focus is on it, so it cannot vanish mid-click.
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (!notice || held) return
    const timer = setTimeout(hide, VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [notice, held, hide])

  const close = () => {
    setHeld(false)
    hide()
  }

  return (
    // Always in the page: screen readers only announce changes to a live region they
    // already know about.
    <div
      role="status"
      className="cart-notice fixed z-[95] left-4 right-4 sm:left-auto sm:w-[360px] md:right-12 top-[calc(var(--spacing-header)+12px)] pointer-events-none"
    >
      {notice && (
        <div
          onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHeld(true) }}
          onPointerLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
          className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-[#D8D0C4] bg-white p-2.5 shadow-[0_12px_40px_rgba(44,40,37,0.18)] transition-[opacity,translate] duration-300 [transition-timing-function:cubic-bezier(0.25,1,0.5,1)] starting:opacity-0 starting:-translate-y-2"
        >
          {notice.image && (
            <Image src={notice.image} alt="" width={48} height={48} className="w-12 h-12 flex-shrink-0 rounded-lg bg-[#F5F0EB] object-contain" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold leading-snug text-[#2C2825]">
              {notice.added === 0
                ? 'All available stock is already in your cart'
                : notice.capped ? 'Added all we have in stock' : 'Added to cart'}
            </p>
            <p className="line-clamp-2 text-[12px] leading-snug text-[#6E655C]">
              {notice.added > 1 && `${notice.added} × `}{notice.name}
            </p>
          </div>
          <Link
            href="/cart"
            onClick={close}
            className="flex min-h-11 flex-shrink-0 items-center px-1.5 text-[12px] font-semibold text-[#96471F] underline underline-offset-4 hover:text-[#2C2825]"
          >
            View cart
          </Link>
          <button
            type="button"
            onClick={close}
            aria-label="Close notification"
            className="-mr-1.5 flex h-11 w-11 flex-shrink-0 cursor-pointer items-center justify-center text-[#6E655C] hover:text-[#2C2825]"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}
