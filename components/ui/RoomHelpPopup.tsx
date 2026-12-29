'use client'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { COMPANY } from '@/lib/company'
import { waMeUrl } from '@/lib/whatsapp'

// Kept from the email popup this replaced, so nobody who closed that one in the last
// RESHOW_DAYS is interrupted again.
const STORAGE_KEY = 'litmeup_newsletter_dismissed'
const RESHOW_DAYS = 30
const TRIGGER_DELAY_MS = 8_000

const ROOM_PHOTO_URL = waMeUrl(
  COMPANY.phoneE164,
  `Hi ${COMPANY.name}, I'm not sure which light fits my room. I'll send a photo here.`,
)

type State = 'hidden' | 'open' | 'closing'

/** Offers help choosing a light over WhatsApp. It promises no discount and no code. */
export default function RoomHelpPopup() {
  const [state, setState] = useState<State>('hidden')

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const { ts } = JSON.parse(raw)
        const daysSince = (Date.now() - ts) / (1000 * 60 * 60 * 24)
        if (daysSince < RESHOW_DAYS) return
      }
    } catch {
      // corrupted storage — proceed to show
    }

    const timer = setTimeout(() => setState('open'), TRIGGER_DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  // Escape key to close
  useEffect(() => {
    if (state !== 'open') return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [state])

  // Lock body scroll
  useEffect(() => {
    if (state === 'open') {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [state])

  function handleClose() {
    setState('closing')
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ts: Date.now() }))
    } catch { /* ignore */ }
    setTimeout(() => setState('hidden'), 280)
  }

  if (state === 'hidden') return null

  const isClosing = state === 'closing'

  return (
    <div
      className="fixed inset-0 z-[9995] flex items-center justify-center px-4"
      style={{
        animation: isClosing
          ? 'backdropOut 0.2s ease forwards'
          : 'backdropIn 0.3s ease forwards',
        background: 'rgba(26, 18, 16, 0.72)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose() }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-help-heading"
    >
      <div
        className="relative w-full overflow-hidden rounded-[20px] bg-[#1A1210]"
        style={{
          maxWidth: 420,
          animation: isClosing
            ? 'popupOut 0.25s ease-in forwards'
            : 'popupIn 0.4s cubic-bezier(0.25, 1, 0.5, 1) forwards',
          boxShadow: '0 32px 80px rgba(26,18,16,0.7), 0 0 0 1px rgba(250,247,243,0.06)',
        }}
      >
        {/* Background image — desktop only, and never priority.
            This popup opens 8s after load, before most visitors have clicked
            anything, so Chrome was recording this decorative image as the
            page's Largest Contentful Paint: 13–15s on every route. On phones,
            where Core Web Vitals are graded, the card keeps the gradient over
            the solid ground colour instead. `priority` also had it preloading
            at high priority on every page for a popup that may never open. */}
        <div className="absolute inset-0 hidden sm:block">
          <Image
            src="https://images.pexels.com/photos/1743231/pexels-photo-1743231.jpeg?auto=compress&cs=tinysrgb&w=840&h=1120&fit=crop"
            alt=""
            fill
            className="object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(160deg, rgba(26,18,16,0.18) 0%, rgba(26,18,16,0.0) 30%, rgba(26,18,16,0.97) 65%)',
            }}
          />
        </div>

        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-3.5 right-3.5 z-10 w-7 h-7 rounded-full flex items-center justify-center text-[13px] transition-all hover:bg-white/10"
          style={{
            background: 'rgba(26,18,16,0.55)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            color: 'rgba(250,247,243,0.5)',
            border: '1px solid rgba(250,247,243,0.1)',
          }}
          aria-label="Close popup"
        >
          ✕
        </button>

        {/* Content */}
        {/* pt-52 reserves the photo above the copy. With no photo on mobile
            that padding is just dead space, so the card closes up there. */}
        <div className="relative z-[2] px-7 pt-9 sm:pt-52 pb-8 flex flex-col gap-3">
          <div className="text-[11px] font-medium tracking-[0.2em] uppercase" style={{ color: '#E8A87C' }}>
            Free Help
          </div>

          <h2 id="room-help-heading" className="font-serif text-[26px] font-normal leading-[1.15] text-[#EDE8E0]">
            Not sure which light <em style={{ color: '#E8A87C' }}>fits?</em>
          </h2>

          <p className="text-[14px] font-normal leading-relaxed" style={{ color: 'rgba(237,232,224,0.78)' }}>
            Send us a photo of your room on WhatsApp and we&apos;ll suggest lights that suit it.
          </p>

          <a
            href={ROOM_PHOTO_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleClose}
            className="mt-2 w-full py-[13px] rounded-lg text-[13px] font-medium text-center no-underline transition-all hover:brightness-110 active:scale-[0.98]"
            style={{ background: '#A85B3B', color: '#FFFFFF' }}
          >
            Send a photo on WhatsApp
          </a>

          {/* Focus lands here, not on the link: a stray Enter closes the card rather than opening WhatsApp. */}
          <button
            onClick={handleClose}
            autoFocus
            className="py-2 text-[13px] font-normal text-center transition-opacity hover:opacity-70"
            style={{ color: 'rgba(237,232,224,0.7)', fontFamily: 'inherit' }}
          >
            No thanks
          </button>
        </div>
      </div>
    </div>
  )
}
