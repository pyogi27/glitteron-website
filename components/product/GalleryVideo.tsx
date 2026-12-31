// components/product/GalleryVideo.tsx
'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { preconnect } from 'react-dom'
import VideoSpinner from '@/components/ui/VideoSpinner'
import { playMuted } from '@/components/home/videoPlayback'
import { useMediaQuery, useSaveData } from '@/hooks/useMediaQuery'

interface Props {
  src: string
  name: string
  /** This slide is the one on show. */
  active: boolean
  /** About to be shown: start buffering so playback begins at once. */
  warm: boolean
  /** Still shown until the first frame. Omit where a photo already sits underneath. */
  poster?: string
}

/** Plays only while at least this much of it is on screen. */
const PLAY_RATIO = 0.5

type FullscreenVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void }

/**
 * A product video that behaves like another photo: it starts by itself (muted),
 * loops, and holds its last frame when paused. Tap anywhere to pause.
 */
export default function GalleryVideo({ src, name, active, warm, poster }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const wants = useRef(false)

  const [onScreen, setOnScreen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [failed, setFailed] = useState(false)
  // null follows the viewer's preferences; a tap records an explicit choice.
  const [choice, setChoice] = useState<boolean | null>(null)

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const saveData = useSaveData()
  const wantsPlay = choice ?? !(reducedMotion || saveData)
  const shouldPlay = active && onScreen && wantsPlay && !failed

  // The bucket is an ocean away from most shoppers: open the connection early.
  preconnect(new URL(src).origin)

  useEffect(() => {
    const el = root.current
    if (!el) return
    let visible = false
    const update = () => setOnScreen(visible && !document.hidden)
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= PLAY_RATIO - 0.001
        update()
      },
      { threshold: [0, PLAY_RATIO] },
    )
    io.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  async function start(el: HTMLVideoElement) {
    const result = await playMuted(el)
    if (result === 'blocked') setChoice(false) // e.g. iOS Low Power Mode: offer the play button
    if (result === 'unsupported') setFailed(true)
  }

  useEffect(() => {
    wants.current = shouldPlay
    const el = video.current
    if (!el) return
    if (shouldPlay) {
      if (el.paused) void start(el)
    } else if (!el.paused) el.pause()
  }, [shouldPlay])

  function toggle() {
    const el = video.current
    if (!el || failed) return
    setChoice(!wantsPlay)
    // Inside the tap, because a browser that refused autoplay only accepts it here.
    if (!wantsPlay) void start(el)
  }

  function openFullscreen() {
    const el = video.current as FullscreenVideo | null
    if (!el) return
    if (!el.requestFullscreen) {
      el.webkitEnterFullscreen?.() // iPhone
      return
    }
    // Native controls (sound, seeking) belong to full screen only.
    const syncControls = () => {
      el.controls = document.fullscreenElement === el
      if (!el.controls) el.removeEventListener('fullscreenchange', syncControls)
    }
    el.addEventListener('fullscreenchange', syncControls)
    el.requestFullscreen().catch(() => el.removeEventListener('fullscreenchange', syncControls))
  }

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      {poster && <Image src={poster} alt="" fill sizes="100vw" className="object-cover" />}
      {/* object-top: fixtures hang in the top third of a portrait clip. */}
      <video
        ref={video}
        src={src}
        muted
        loop
        playsInline
        preload={(warm && !saveData) || active ? 'auto' : 'none'}
        aria-hidden="true"
        onPlaying={() => { setPlaying(true); setRevealed(true) }}
        onWaiting={() => setPlaying(false)}
        // Both check `paused`: these events arrive late, after a quick scroll has moved on.
        onPlay={e => { if (active && !wants.current && !e.currentTarget.paused) setChoice(true) }}
        onPause={e => {
          if (!e.currentTarget.paused) return
          setPlaying(false)
          // Paused from outside: full-screen controls, a media key, leaving iOS full screen.
          if (wants.current && !document.hidden) setChoice(false)
        }}
        onTimeUpdate={e => {
          const { currentTime, duration } = e.currentTarget
          if (bar.current && duration > 0) bar.current.style.transform = `scaleX(${currentTime / duration})`
        }}
        onError={() => setFailed(true)}
        className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-500 ${revealed ? 'opacity-100' : 'opacity-0'}`}
      />

      <button
        type="button"
        onClick={toggle}
        aria-label={failed ? 'This video can’t play on this device' : `${wantsPlay ? 'Pause' : 'Play'} ${name} video`}
        className="absolute inset-0 w-full h-full cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#A8552C]"
      >
        {failed ? (
          <span aria-hidden="true" className="rounded-full bg-black/60 text-white px-4 py-2 text-[12px] tracking-[0.08em]">This video can’t play on this device</span>
        ) : (
          <span
            aria-hidden="true"
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/90 text-[#2C2825] flex items-center justify-center shadow-md transition-opacity duration-300 ${wantsPlay ? 'opacity-0' : 'opacity-100'}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg>
          </span>
        )}
      </button>

      <VideoSpinner show={shouldPlay && !playing} />

      <div aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-[3px] bg-white/30 pointer-events-none transition-opacity duration-300 ${revealed ? 'opacity-100' : 'opacity-0'}`}>
        <div ref={bar} className="h-full bg-[#C4714A] origin-left [transform:scaleX(0)] transition-transform duration-300 ease-linear" />
      </div>

      {/* Same spot and shape as the photos' zoom button, for the same job. */}
      {!failed && (
        <button
          type="button"
          onClick={openFullscreen}
          aria-label="Watch video full screen"
          className="absolute bottom-4 right-4 z-10 bg-white/90 border border-[#D8D0C4] w-[38px] h-[38px] rounded-full flex items-center justify-center hover:bg-[#E8A87C] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A8552C]"
        >
          <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6" /></svg>
        </button>
      )}
    </div>
  )
}
