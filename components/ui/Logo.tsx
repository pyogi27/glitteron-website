import Link from 'next/link'
import Image from 'next/image'

interface LogoProps {
  /** Reversed (cream) artwork for dark/transparent backgrounds. */
  light?: boolean
  /** Larger placement for footers/splash where there is vertical room. */
  lockup?: boolean
}

// Supplied TM artwork, trimmed to its bounds: dark ink as drawn, cream for dark backgrounds.
// Height drives the size and width follows.
const ART_W = 598
const ART_H = 790

export default function Logo({ light = false, lockup = false }: LogoProps) {
  const src = light
    ? '/brand/lit-me-up-tm-reversed.png'
    : '/brand/lit-me-up-tm.png'

  return (
    <Link href="/" aria-label="LitMeUp — home" className="inline-flex no-underline">
      <Image
        src={src}
        alt="LitMeUp"
        width={ART_W}
        height={ART_H}
        priority
        sizes={lockup ? '152px' : '68px'}
        className={lockup ? 'h-[200px] w-auto' : 'h-[90px] w-auto'}
      />
    </Link>
  )
}
