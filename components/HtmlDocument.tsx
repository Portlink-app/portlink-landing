import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import {
  ogDefaults,
  ogImage,
  siteDescription as description,
  siteTitle as title,
  siteUrl,
  twitterDefaults,
} from '@/lib/metadata'
import { COMPANY } from '@/lib/brand/product-marks'
import { CONTACT_EMAIL } from '@/lib/site'
import ConsentManager from '@/components/consent/ConsentManager'
import VisitorTracker from '@/components/intel/VisitorTracker'

export const rootMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: '/' },
  icons: {
    // app/favicon.ico is linked by Next itself. The SVG beside it is the company's bare P, cropped to
    // the letter, which turns light in a dark tab strip (lib/brand/product-marks.ts, COMPANY.favicon).
    icon: [{ url: COMPANY.favicon, type: 'image/svg+xml' }],
    apple: '/apple-touch-icon.png',
  },
  openGraph: { ...ogDefaults, url: '/', title, description },
  twitter: { ...twitterDefaults, title, description },
}

export const rootViewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1e3a5f',
}

/**
 * Organization structured data.
 *
 * ⛔ EVERY FIELD IS ALREADY PUBLISHED ON THIS SITE, and nothing else is here. "Portlink AS, Oslo,
 * Norway" is the entity named on /seatrade/terms and in both footers; CONTACT_EMAIL (lib/site.ts) is
 * the contact address those terms give. There is no `sameAs`: the site links to no public company
 * profile anywhere, and a structured-data claim about a profile that may not exist is worse than
 * the absence it would paper over. Add it the day a real one is linked from the footer.
 */
const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Portlink',
  legalName: 'Portlink AS',
  url: siteUrl,
  logo: `${siteUrl}/icon-512.png`,
  image: `${siteUrl}${ogImage}`,
  description,
  email: CONTACT_EMAIL,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Oslo',
    addressCountry: 'NO',
  },
}

export default function HtmlDocument({
  children,
  lang = 'en',
  dir = 'ltr',
  skipLabel = 'Skip to content',
}: {
  children: ReactNode
  lang?: string
  dir?: 'ltr' | 'rtl'
  skipLabel?: string
}) {
  return (
    <html lang={lang} dir={dir} data-theme="light">
      <body>
        {/* First focusable thing on the page. Without it a keyboard or switch user tabs the whole
            navigation before reaching any content, on every visit and every page. It is offscreen
            until focused, never display:none, because a hidden element cannot receive focus. */}
        <a className="skip-link" href="#main">
          {skipLabel}
        </a>
        {children}
        {/* The consent banner, and the only thing allowed to load an optional tag, after a yes.
            lib/consent.ts says why no such tag is ever in server HTML. */}
        <ConsentManager />
        {/* First-party visitor intelligence: company-level for every visitor, no cookie of its own.
            docs/VISITOR-INTELLIGENCE.md. */}
        <VisitorTracker />
        <noscript><style>{`.reveal { opacity: 1; transform: none; }`}</style></noscript>
        <script
          type="application/ld+json"
          // The object is built above from constants, so there is no interpolated input to escape.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </body>
    </html>
  )
}
