import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import PageBanner from '@/components/collections/PageBanner'
import ProductCard, { EAGER_CARDS } from '@/components/products/ProductCard'
import JsonLd from '@/components/seo/JsonLd'
import { breadcrumbSchema } from '@/lib/seo/schema'
import { categoryIdOf, fetchCategories, fetchProducts, mapApiProduct } from '@/lib/api/server'
import { dedupeProducts } from '@/lib/homePicks'
import { inPriceGroup, isNewYear, LEFT_OUT_SLUGS, PICK_SLUGS, PRICE_GROUPS, priceGroupHref } from '@/lib/newYear'
import { FREE_SHIPPING_MIN_LABEL } from '@/lib/shipping'

/** Two full rows at four across, four at two across. */
const CARDS_PER_GROUP = 8
/** Over-fetch: the API repeats products, and the hand-picked ones are moved to the front. */
const FETCH_LIMIT = 100

export const metadata: Metadata = {
  title: 'New Year 2027 Lights by Budget',
  description: `Chandeliers, pendants and wall lights for the New Year, grouped by budget. Free shipping over ${FREE_SHIPPING_MIN_LABEL}, 7-day returns.`,
  alternates: { canonical: '/new-year' },
}

export default async function NewYearPage() {
  if (!isNewYear(Date.now())) redirect('/collections')

  const [categories, results] = await Promise.all([
    fetchCategories(),
    Promise.all(PRICE_GROUPS.map(g => fetchProducts({ minPrice: g.min, maxPrice: g.max, limit: FETCH_LIMIT }))),
  ])
  const categoryNames = new Map(categories.map(c => [c.id, c.name]))

  const groups = PRICE_GROUPS.map((group, i) => {
    const products = dedupeProducts(results[i].products.map(p => mapApiProduct(p, categoryNames.get(categoryIdOf(p)))))
      // Checked again on the price the card shows: a light sold in several sizes can
      // match the backend's filter on a price that is not the one listed.
      .filter(p => inPriceGroup(group, p.price) && !LEFT_OUT_SLUGS.includes(p.slug))
    const picked = products.filter(p => PICK_SLUGS.includes(p.slug))
    const rest = products.filter(p => !PICK_SLUGS.includes(p.slug))
    return { ...group, products: [...picked, ...rest].slice(0, CARDS_PER_GROUP) }
  }).filter(g => g.products.length > 0)

  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'New Year', path: '/new-year' }])} />
      <PageBanner
        eyebrow="New Year 2027"
        title="Begin 2027 in better light"
        subtitle="Lights we would choose for a fresh start, grouped by what you want to spend."
        stats={[
          { num: 'Free', label: `Delivery over ${FREE_SHIPPING_MIN_LABEL}` },
          { num: '7d', label: 'Returns' },
        ]}
      />

      <div className="bg-[#EDE8E0] px-4 md:px-12 pb-20">
        {groups.length > 1 && (
          <nav aria-label="Budgets" className="flex flex-wrap gap-3 pb-4 md:px-0 px-2">
            {groups.map(g => (
              <a
                key={g.id}
                href={`#${g.id}`}
                className="border border-[#BCAF9C] rounded-full px-5 py-2.5 text-[13px] font-medium text-[#2C2825] no-underline transition-colors hover:border-[#C4714A] hover:text-[#A85B3B]"
              >
                {g.title}
              </a>
            ))}
          </nav>
        )}

        {groups.map((g, groupIndex) => (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-heading`} className="pt-10 scroll-mt-24">
            <h2 id={`${g.id}-heading`} className="font-serif text-[clamp(28px,3.4vw,42px)] font-normal leading-[1.15] text-[#2C2825]">
              {g.title}
            </h2>
            <p className="mt-2 text-[14px] text-[#5A5249]">{g.blurb}</p>
            <div className="cards-track grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 pt-6">
              {g.products.map((p, i) => (
                <ProductCard key={p.id} product={p} priority={groupIndex === 0 && i < EAGER_CARDS} />
              ))}
            </div>
            <div className="mt-8">
              <Link
                href={priceGroupHref(g)}
                className="text-[12px] font-medium tracking-[0.1em] uppercase text-[#5A5249] hover:text-[#2C2825] no-underline border-b border-[#BCAF9C] pb-1"
              >
                {g.max === undefined ? 'See all statement pieces' : `See all ${g.title.replace('Under', 'under')}`} →
              </Link>
            </div>
          </section>
        ))}

        {groups.length === 0 && (
          <p className="py-16 text-[15px] text-[#2C2825]">
            The New Year lights can&apos;t be shown right now.{' '}
            <Link href="/collections" className="underline underline-offset-2">See the full collection</Link>
          </p>
        )}
      </div>
    </>
  )
}
