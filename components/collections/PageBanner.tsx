import Image from 'next/image'

interface Stat { num: string; label: string }
interface Props {
  title: string
  subtitle: string
  stats: Stat[]
  /** Eyebrow label above the title. Defaults to 'Collections'. */
  eyebrow?: string
  /** Admin-uploaded category banner. When set it is the whole hero; title, subtitle and stats are not drawn over it. */
  image?: { src: string; alt: string }
  /** Show the title under the banner, for a page whose heading is not the one printed in the artwork. */
  showTitle?: boolean
}

function Copy({ title, subtitle, stats, eyebrow }: Required<Omit<Props, 'image' | 'showTitle'>>) {
  return (
    <>
      <div className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#A85B3B] mb-4">{eyebrow}</div>
      <h1 className="font-serif text-[clamp(36px,5vw,64px)] font-normal leading-[1.1] mb-4">{title}</h1>
      <p className="text-[14px] font-normal text-[#2C2825]/60 max-w-[480px] leading-[1.8] mb-10">{subtitle}</p>
      {/* Wraps rather than scrolling the page sideways on phones narrower than the three chips. */}
      <div className="flex flex-wrap gap-3 md:gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-[#E2DAD0] px-4 md:px-6 py-4 rounded-2xl">
            <div className="font-serif text-[28px] font-normal text-[#A85B3B]">{s.num}</div>
            <div className="text-[10px] font-medium tracking-[0.14em] uppercase text-[#8B7D6E] mt-1">{s.label}</div>
          </div>
        ))}
      </div>
    </>
  )
}

export default function PageBanner({ image, showTitle, eyebrow = 'Collections', ...copy }: Props) {
  if (!image) {
    return (
      <div className="pt-header bg-[#EDE8E0] text-[#2C2825] pb-12 px-6 md:px-12">
        <div className="max-w-[900px] pt-12">
          <Copy {...copy} eyebrow={eyebrow} />
        </div>
      </div>
    )
  }

  // The banner artwork carries its own headline and tagline, so nothing is laid over it and
  // it is never cropped: a 4:1 box matching the 1920x480 uploads, which also reserves the height.
  return (
    <div className="pt-header bg-[#EDE8E0] text-[#2C2825]">
      <div className="relative aspect-[4/1]">
        {/* q=90 (allowed in next.config): the default 75 visibly softened the banner. Optimized rather than
            unoptimized so phones get a sized WebP from Next's cache instead of the full S3 original. */}
        <Image
          src={image.src}
          alt={image.alt}
          fill
          preload
          quality={90}
          sizes="100vw"
          className="object-contain"
        />
      </div>
      <h1 className={showTitle ? 'font-serif text-[clamp(24px,3vw,36px)] font-normal leading-[1.2] px-6 md:px-12 py-5' : 'sr-only'}>
        {copy.title}
      </h1>
    </div>
  )
}
