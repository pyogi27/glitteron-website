import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import { Montserrat } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/layout/WhatsAppButton'
import TrustFactors from '@/components/layout/TrustFactors'
import CartNotice from '@/components/cart/CartNotice'
import BrandBanner from '@/components/layout/BrandBanner'
import GrainOverlay from '@/components/ui/GrainOverlay'
import RoomHelpPopup from '@/components/ui/RoomHelpPopup'
import SessionRestorer from '@/components/auth/SessionRestorer'
import { SITE_NAME, SITE_URL } from '@/lib/site'

// Self-hosted, preloaded, swap-on-fallback. Montserrat is a variable font, so
// one file per style covers every weight the site uses, and it carries ₹.
const montserrat = Montserrat({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-montserrat',
})

// "Buy … Online in India" is the head-term shape every competitor ranking for
// these queries uses; the old title led with a craft claim nobody searches for.
const TITLE = 'Buy Decorative Lights Online in India | LitMeUp'
// "Jhoomar" and "hanging lights" are the words a large share of Indian shoppers
// actually types; both were absent from the whole site while every competitor
// ranking above us carries them in the title tag or a parent category.
const DESCRIPTION =
  'Buy handcrafted chandeliers and jhoomars, hanging and pendant lights, ceiling and wall lights online in India. Free shipping over ₹5,000, 7-day returns.'

export const metadata: Metadata = {
  // Makes every relative OG/Twitter/canonical URL absolute.
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    // Pages set a bare title; the brand suffix is appended here.
    template: `%s | ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: SITE_NAME,
    url: SITE_URL,
    locale: 'en_IN',
    type: 'website',
    // No images here: app/opengraph-image.png is the card, and an entry in this
    // object overrides that file rather than adding to it.
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
}

// Brand palette for every Clerk screen (sign-in, sign-up, password reset).
// The card is transparent so the form sits straight on the page ground, the
// way premium stores lay out sign-in. Primary is brand clay (#A85B3B) darkened
// just enough that it, muted and danger all clear 4.5:1 text contrast on #EDE8E0.
const CLERK_APPEARANCE = {
  variables: {
    colorPrimary: '#9C5335',
    colorPrimaryForeground: '#EDE8E0',
    colorBackground: '#EDE8E0',
    colorForeground: '#1A1210',
    colorMutedForeground: '#5A5249',
    colorInput: '#FFFFFF',
    colorInputForeground: '#2C2825',
    colorDanger: '#A0362A',
    fontFamily: 'var(--font-sans)',
    borderRadius: '0.5rem',
  },
  elements: {
    rootBox: { width: '100%' },
    cardBox: { width: '100%', boxShadow: 'none', border: 'none', background: 'transparent' },
    card: { background: 'transparent', boxShadow: 'none', border: 'none', paddingInline: 0 },
    footer: { background: 'transparent' },
    // The site header already carries the logo.
    logoBox: { display: 'none' },
    headerTitle: { fontFamily: 'var(--font-serif)', fontSize: '1.875rem', fontWeight: 400, letterSpacing: '-0.01em' },
    formFieldInput: { height: '3rem' },
    socialButtonsBlockButton: { height: '3rem', background: '#FFFFFF' },
    formButtonPrimary: {
      height: '3rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: 500,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      // Flat like the site's CTAs. Clerk's solid-variant rules are [data-*]
      // qualified, so these match that specificity to win on source order.
      '&[data-variant="solid"][data-color="primary"]': { boxShadow: 'none' },
      '&[data-variant="solid"]::after': { display: 'none' },
      '&[data-variant="solid"][data-color="primary"]:hover': { backgroundColor: '#7E4229' },
      '&:focus-visible': { outline: '2px solid #2C2825', outlineOffset: '2px' },
    },
  },
}

// Public IDs, not secrets. Only production loads them, so local dev doesn't
// pollute ad data. The pixel counts client-side route changes on its own:
// fbevents.js sends PageView on history.pushState by default.
const META_PIXEL_ID = '1420575049850151'
// Google Tag Manager container; the Google Ads tags are configured inside it.
const GTM_ID = 'GTM-WKNDCJHL'
// Microsoft Clarity project (session recordings + heatmaps).
const CLARITY_ID = 'zim2ob6ccv'
const IS_TRACKING_ON = process.env.NODE_ENV === 'production'

// Next already emits a high-priority preload for the hero <video poster>, so no
// manual <link rel="preload"> is needed in <head>.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={montserrat.variable}>
      <body className="bg-white text-dark font-sans font-normal leading-relaxed overflow-x-hidden" suppressHydrationWarning>
        {/* Inside <body>, not around <html>, per Clerk's App Router setup. */}
        <ClerkProvider signInUrl="/login" signUpUrl="/signup" appearance={CLERK_APPEARANCE}>
          <SessionRestorer />
          <GrainOverlay />
          <RoomHelpPopup />
          <Header />
          <main>{children}</main>
          <TrustFactors />
          <BrandBanner />
          <Footer />
          <WhatsAppButton />
          <CartNotice />
        </ClerkProvider>
        {IS_TRACKING_ON && (
          <>
            {/* Google's current GTM install snippet (2025+); unlike the old one it has no <noscript> part. */}
            <Script id="gtm-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`}
            </Script>
            <Script src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="afterInteractive" />
            <Script id="meta-pixel" strategy="afterInteractive">
              {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`}
            </Script>
            <noscript>
              <img height="1" width="1" style={{ display: 'none' }} alt=""
                src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`} />
            </noscript>
            {/* Clarity's own install snippet; it tracks client-side route changes itself. */}
            <Script id="ms-clarity" strategy="afterInteractive">
              {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}
            </Script>
          </>
        )}
      </body>
    </html>
  )
}
