import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import I18nProvider from '@/components/i18n/I18nProvider'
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
import { DEFAULT_LOCALE, getLocaleDir, isRenderableLocale, type AppLocale } from '@/lib/i18n/locales'
import { getClientMessages } from '@/lib/i18n/messages'
import { getServerTranslator } from '@/lib/i18n/request-locale'
import ConsentManager from '@/components/consent/ConsentManager'
import VisitorTracker from '@/components/intel/VisitorTracker'

export const rootMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  /* No root canonical: Next inherits `alternates` into every page that declares none (the 404,
     /harbour/, /start/), and a canonical pointing at "/" from another URL is wrong on each of them.
     Every indexable page sets its own canonical (lib/routes.ts, buildCoreAlternates). */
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
 * EVERY FIELD IS ALREADY PUBLISHED ON THIS SITE, and nothing else is here. "Portlink AS, Oslo,
 * Norway" is the entity named on /seatrade/terms and in both footers; CONTACT_EMAIL (lib/site.ts) is
 * the contact address those terms give.
 */
function buildOrganizationJsonLd(orgDescription: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Portlink',
    legalName: 'Portlink AS',
    url: siteUrl,
    logo: `${siteUrl}/icon-512.png`,
    image: `${siteUrl}${ogImage}`,
    description: orgDescription,
    email: CONTACT_EMAIL,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Oslo',
      addressCountry: 'NO',
    },
  }
}

export default function HtmlDocument({
  children,
  lang = DEFAULT_LOCALE,
  dir,
  skipLabel,
}: {
  children: ReactNode
  lang?: AppLocale
  dir?: 'ltr' | 'rtl'
  skipLabel?: string
}) {
  const activeLocale = isRenderableLocale(lang) ? lang : DEFAULT_LOCALE
  const activeDir = dir ?? getLocaleDir(activeLocale)
  const tCommon = getServerTranslator('common', activeLocale)
  const resolvedSkipLabel = skipLabel ?? tCommon('skipToContent')
  const organizationJsonLd = buildOrganizationJsonLd(tCommon('orgJsonLdDescription'))
  const clientMessages = getClientMessages(activeLocale)

  return (
    <html lang={activeLocale} dir={activeDir} data-design-theme="d14" data-theme="light" data-density="comfortable">
      <body>
        {/* First focusable thing on the page. Without it a keyboard or switch user tabs the whole
            navigation before reaching any content, on every visit and every page. It is offscreen
            until focused, never display:none, because a hidden element cannot receive focus. */}
        <a className="skip-link" href="#main">
          {resolvedSkipLabel}
        </a>
        <I18nProvider locale={activeLocale} messages={clientMessages}>
          {children}
          {/* The consent banner, and the only thing allowed to load an optional tag, after a yes.
              lib/consent.ts says why no such tag is ever in server HTML. */}
          <ConsentManager />
        </I18nProvider>
        {/* First-party visitor intelligence: company-level for every visitor, no cookie of its own.
            docs/VISITOR-INTELLIGENCE.md. */}
        <VisitorTracker />
        <noscript><style>{`.reveal { opacity: 1; transform: none; }`}</style></noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </body>
    </html>
  )
}
