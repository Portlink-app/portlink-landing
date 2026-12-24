/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import type { ProductKey } from '@/lib/brand/product-marks'
import { VELA_NORDIC } from '@/lib/customers/vela-nordic'
import { getActiveLocale } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import './customers.css'

/** 192 px square cut from photos.karoline at its focal point (50 34), so the 64 px slot gets 3x without a cover crop; the full photo stays on the story page. */
const KAROLINE_AVATAR_SRC = '/images/customers/vela-nordic/karoline-handberg-192.jpg'

export default function CustomerProofStrip({
  product,
  tone = 'surface',
}: {
  product: ProductKey
  tone?: 'surface' | 'brand'
}) {
  const locale = getActiveLocale()
  const lHref = (href: string) => localizeHref(href, locale)
  const strip = VELA_NORDIC.productStrips[product]
  const logo = tone === 'brand' ? VELA_NORDIC.logos.white : VELA_NORDIC.logos.dark
  const headingId = `vela-strip-${product}`

  return (
    <section
      id="customer-story"
      className="u-chapter"
      data-tone={tone === 'surface' ? 'surface' : undefined}
      data-ds-scope={tone === 'brand' ? 'brand' : undefined}
      data-theme={tone === 'brand' ? 'dark' : undefined}
      aria-labelledby={headingId}
    >
      <div className="unified-wrap cp-strip-grid">
        <div className="cp-strip-copy">
          <div className="cp-strip-head">
            <img
              src={KAROLINE_AVATAR_SRC}
              alt={VELA_NORDIC.founder.name}
              width={64}
              height={64}
              loading="lazy"
              className="cp-avatar"
            />
            <img
              src={logo.src}
              alt={logo.alt}
              width={logo.width}
              height={logo.height}
              className="cs-vela-logo cs-vela-logo--compact"
            />
          </div>
          <h2 id={headingId}>{strip.heading}</h2>
          <p className="cs-meta-line">
            {VELA_NORDIC.founder.attribution} · {VELA_NORDIC.location}
          </p>
          <p>{strip.summary}</p>
          <p className="cp-strip-fact">{strip.fact}</p>
        </div>

        <div className="cp-strip-action">
          {/* No prefetch: the story's payload preloads its 1201 px hero, 649 KB on every product page view (TR-3). */}
          <Link href={lHref(VELA_NORDIC.href)} className="commit-action" prefetch={false}>
            {strip.cta}
          </Link>
        </div>
      </div>
    </section>
  )
}
