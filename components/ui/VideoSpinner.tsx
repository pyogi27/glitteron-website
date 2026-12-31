/**
 * Buffering ring for a video. It waits a moment before fading in, so a video that
 * starts promptly never flashes it. Decorative: the play/pause button carries state.
 */
export default function VideoSpinner({ show }: { show: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 ${show ? 'opacity-100 delay-[400ms]' : 'opacity-0'}`}
    >
      <span className="block w-11 h-11 rounded-full border-2 border-white/35 border-t-white animate-spin motion-reduce:animate-none drop-shadow-md" />
    </span>
  )
}
