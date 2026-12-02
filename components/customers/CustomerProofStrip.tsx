/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import type { ProductKey } from '@/lib/brand/product-marks'
import { VELA_NORDIC, customerFocusAttribute } from '@/lib/customers/vela-nordic'
import { focusObjectPosition } from '@/lib/embark-verticals/media'
import { getActiveLocale } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import './customers.css'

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
  const { karoline } = VELA_NORDIC.photos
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
              src={karoline.src}
              alt={VELA_NORDIC.founder.name}
              width={64}
              height={64}
              loading="lazy"
              className="cp-avatar"
              data-focus={customerFocusAttribute(karoline.focus)}
              style={{ objectPosition: focusObjectPosition(karoline, 1) }}
            />
            <img
              src={logo.src}
              alt={logo.alt}
              width={logo.width}
              height={logo.height}
              className="cs-vela-logo cs-vela-logo--compact"
            />
            <p className="cs-meta-line">
              {VELA_NORDIC.founder.attribution} · {VELA_NORDIC.location}
            </p>
          </div>
          <h2 id={headingId}>{strip.heading}</h2>
          <p>{strip.summary}</p>
          <p className="cp-strip-fact">{strip.fact}</p>
        </div>

        <div className="cp-strip-action">
          <Link href={lHref(VELA_NORDIC.href)} className="commit-action">
            {strip.cta}
          </Link>
        </div>
      </div>
    </section>
  )
}
