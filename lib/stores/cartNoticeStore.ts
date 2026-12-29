import { create } from 'zustand'

export interface CartNotice {
  name: string
  image: string
  /** Units just added. 0 means the cart already held all the stock. */
  added: number
  /** Fewer were added than asked for, because stock ran out. */
  capped?: boolean
}

interface CartNoticeStore {
  notice: CartNotice | null
  hide: () => void
}

/** What the "Added to cart" notification is showing. Not persisted, unlike the cart. */
export const useCartNoticeStore = create<CartNoticeStore>()((set) => ({
  notice: null,
  hide: () => set({ notice: null }),
}))

const HAPTIC_MS = 15

/** A short tick on phones that allow it. iOS Safari has no vibration API, so it is a no-op there. */
export function tapHaptic() {
  navigator.vibrate?.(HAPTIC_MS)
}

/** Tell the shopper what an add to cart did: a haptic tick plus the notification. */
export function announceAdd(notice: CartNotice) {
  tapHaptic()
  useCartNoticeStore.setState({ notice })
}
