import Link from 'next/link'
import ProductCard from '@/components/products/ProductCard'
import ScrollRail from '@/components/home/ScrollRail'
import GlitterBackground from '@/components/home/GlitterBackground'
import { Product } from '@/lib/types'

/**
 * The homepage's hand-picked lights: New Year Picks through 14 January, then the same
 * rail under a title with no date in it (lib/newYear.ts). The ground is the hero's
 * #1A1210 (`black`) with live glitter over it, and the header mirrors ProductCarousel,
 * eyebrow colour included, so the section reads as part of the same site.
 */
export default function HomePicks({ products, newYear }: { products: Product[]; newYear: boolean }) {
  if (products.length === 0) return null

  return (
    <section aria-labelledby="picks-heading" className="relative overflow-hidden bg-black py-[100px] px-4 md:px-12">
      <GlitterBackground />

      <div className="relative">
        <div className="mb-12">
          <div className="flex items-center gap-3 text-[11px] font-medium tracking-[0.2em] uppercase text-[#C4714A] mb-4">
            <span className="w-8 h-px bg-[#C4714A] inline-block" />
            {newYear ? 'For 2027' : 'Chosen by Us'}
          </div>
          <h2 id="picks-heading" className="font-serif text-[clamp(32px,4vw,52px)] font-normal leading-[1.15] text-white">
            {newYear ? <>New Year <em className="">Picks</em></> : <>Our <em className="">Picks</em></>}
          </h2>
        </div>

        <ScrollRail>
          {products.map(p => (
            <div key={p.id} className="flex-none w-[220px] md:w-[236px] [scroll-snap-align:start]">
              <ProductCard product={p} variant="pick" />
            </div>
          ))}
        </ScrollRail>

        <div className="mt-6 flex justify-center">
          <Link
            href={newYear ? '/new-year' : '/collections'}
            className="inline-flex items-center gap-2 px-9 py-3.5 border border-[#C4714A] text-white text-[12px] font-medium tracking-[0.15em] uppercase no-underline transition-all hover:bg-[#C4714A] hover:gap-3.5 active:bg-[#C4714A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C4714A]"
          >
            {newYear ? 'See the New Year Page →' : 'View All Lights →'}
          </Link>
        </div>
      </div>
    </section>
  )
}
