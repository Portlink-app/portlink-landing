/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import ProductMark from '@/components/brand/ProductMark'
import { VELA_NORDIC, customerFocusAttribute } from '@/lib/customers/vela-nordic'
import { focusObjectPosition } from '@/lib/embark-verticals/media'
import { getActiveLocale } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import './customers.css'

export default function CustomerProofSection() {
  const locale = getActiveLocale()
  const lHref = (href: string) => localizeHref(href, locale)
  const { karoline } = VELA_NORDIC.photos
  const storyHref = lHref(VELA_NORDIC.href)

  return (
    <section
      id="customer-proof"
      className="u-chapter"
      data-ds-scope="brand"
      data-theme="dark"
      aria-labelledby="customer-proof-title"
    >
      <div className="unified-wrap cp-home-grid">
        <figure className="cs-media">
          <Link href={storyHref} className="cp-photo-link cs-photo-link" aria-label={VELA_NORDIC.homeProof.cta}>
            <div
              className="cs-frame cs-frame--portrait"
              data-focus={customerFocusAttribute(karoline.focus)}
            >
              <img
                src={karoline.src}
                alt={karoline.alt}
                width={karoline.width}
                height={karoline.height}
                loading="lazy"
                data-focus={customerFocusAttribute(karoline.focus)}
                style={{ objectPosition: focusObjectPosition(karoline, 4 / 5) }}
              />
            </div>
          </Link>
          <figcaption>
            {VELA_NORDIC.founder.attribution}
            <span className="cs-credit">{karoline.credit}</span>
          </figcaption>
        </figure>

        <div className="cp-home-content">
          <div className="cs-brand-row">
            <img
              src={VELA_NORDIC.logos.white.src}
              alt={VELA_NORDIC.logos.white.alt}
              width={VELA_NORDIC.logos.white.width}
              height={VELA_NORDIC.logos.white.height}
              className="cs-vela-logo cs-vela-logo--compact"
            />
            <p className="cs-meta-line">
              {VELA_NORDIC.partnerStatus} · {VELA_NORDIC.location}
            </p>
          </div>

          <h2 id="customer-proof-title">{VELA_NORDIC.homeProof.heading}</h2>

          <blockquote className="cp-home-quote">
            &ldquo;{VELA_NORDIC.testimonial.pullQuote}&rdquo;
          </blockquote>

          <ul className="cp-home-facts" aria-label={`${VELA_NORDIC.companyName} operational footprint`}>
            {VELA_NORDIC.facts.slice(0, 3).map((fact) => (
              <li key={fact.label}>
                <strong>{fact.value}</strong>
                <span>{fact.label}</span>
              </li>
            ))}
          </ul>

          <div className="cs-actions">
            <Link href={storyHref} className="commit-action">
              {VELA_NORDIC.homeProof.cta}
            </Link>
          </div>

          <div className="cp-home-products" aria-label={`Portlink products used by ${VELA_NORDIC.companyName}`}>
            {VELA_NORDIC.connectedProducts.map((item) => (
              <Link key={item.product} href={lHref(item.href)} className="cp-product-link">
                <ProductMark product={item.product} ground="navy" size={20} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
