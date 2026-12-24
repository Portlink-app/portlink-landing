/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import UnifiedShell from '@/components/unified/UnifiedShell'
import ProductMark from '@/components/brand/ProductMark'
import AccessSection from '@/components/sections/AccessSection'
import { VELA_NORDIC, customerFocusAttribute } from '@/lib/customers/vela-nordic'
import { focusObjectPosition } from '@/lib/embark-verticals/media'
import { getActiveLocale } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import './customers.css'

export default function VelaNordicStoryPage() {
  const locale = getActiveLocale()
  const lHref = (href: string) => localizeHref(href, locale)
  /* The story ships in English only; under another locale the body says so to assistive tech. */
  const bodyLang = locale === 'en' ? undefined : 'en'
  const { photos, logos } = VELA_NORDIC

  return (
    <UnifiedShell>
      <section lang={bodyLang} className="cs-hero" data-ds-scope="brand" data-theme="dark" aria-labelledby="vela-story-title">
        <div className="unified-wrap cs-hero-grid">
          <div className="cs-hero-copy">
            <div className="cs-brand-row">
              <img
                src={logos.white.src}
                alt={logos.white.alt}
                width={logos.white.width}
                height={logos.white.height}
                className="cs-vela-logo"
              />
              <p className="cs-meta-line">
                {VELA_NORDIC.partnerStatus} · {VELA_NORDIC.location}
              </p>
            </div>
            <h1 id="vela-story-title">{VELA_NORDIC.hero.title}</h1>
            <p className="lead">{VELA_NORDIC.hero.lead}</p>
            <ul className="cs-accreditations" aria-label={`${VELA_NORDIC.companyName} accreditations`}>
              {VELA_NORDIC.accreditations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="cs-actions">
              <a href="#access" className="commit-action">
                {VELA_NORDIC.hero.primaryCta}
              </a>
              <a
                href={VELA_NORDIC.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="interactive-link"
              >
                {VELA_NORDIC.hero.secondaryCta}
              </a>
            </div>
          </div>

          <figure className="cs-media">
            <div
              className="cs-frame cs-frame--landscape"
              data-focus={customerFocusAttribute(photos.greenlandHero.focus)}
            >
              <img
                src={photos.greenlandHero.src}
                alt={photos.greenlandHero.alt}
                width={photos.greenlandHero.width}
                height={photos.greenlandHero.height}
                data-focus={customerFocusAttribute(photos.greenlandHero.focus)}
                style={{ objectPosition: focusObjectPosition(photos.greenlandHero, 3 / 2) }}
              />
            </div>
            <figcaption>
              {photos.greenlandHero.caption}
              <span className="cs-credit">{photos.greenlandHero.credit}</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section lang={bodyLang} id="footprint" className="u-chapter" aria-labelledby="footprint-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="footprint-title">Live Greenland footprint.</h2>
            <p>
              {VELA_NORDIC.companyName} runs its Greenland shore excursion operations on Portlink,
              along the whole coast.
            </p>
          </div>
          <ul className="cs-facts-grid">
            {VELA_NORDIC.facts.map((fact) => (
              <li key={fact.label} className="cs-fact-card">
                <span className="cs-fact-value">{fact.value}</span>
                <p className="cs-fact-label">{fact.label}</p>
                <p className="cs-fact-detail">{fact.detail}</p>
              </li>
            ))}
          </ul>
          <div className="cs-ports-panel cs-ports-panel--lead">
            <h3>26 Greenland ports</h3>
            <p>
              {VELA_NORDIC.companyName} runs live tours across 26 Greenlandic ports and remote
              coastal settlements.
            </p>
            <ul className="cs-ports-list" aria-label={`Greenland ports served by ${VELA_NORDIC.companyName}`}>
              {VELA_NORDIC.ports.map((port) => (
                <li key={port}>{port}</li>
              ))}
              {VELA_NORDIC.verifiedAgainst.liveCounts.greenlandPorts > VELA_NORDIC.ports.length && (
                <li className="cs-ports-more">
                  and {VELA_NORDIC.verifiedAgainst.liveCounts.greenlandPorts - VELA_NORDIC.ports.length} more coastal settlements
                </li>
              )}
            </ul>
          </div>
        </div>
      </section>

      <section lang={bodyLang} id="testimonial" className="u-chapter" data-tone="surface" aria-labelledby="quote-title">
        <div className="unified-wrap cs-quote-grid">
          <figure className="cs-media">
            <div
              className="cs-frame cs-frame--portrait"
              data-focus={customerFocusAttribute(photos.karoline.focus)}
            >
              <img
                src={photos.karoline.src}
                alt={photos.karoline.alt}
                width={photos.karoline.width}
                height={photos.karoline.height}
                loading="lazy"
                data-focus={customerFocusAttribute(photos.karoline.focus)}
                style={{ objectPosition: focusObjectPosition(photos.karoline, 4 / 5) }}
              />
            </div>
            <figcaption>
              {photos.karoline.caption}
              <span className="cs-credit">{photos.karoline.credit}</span>
            </figcaption>
          </figure>

          <div className="cs-quote-body">
            <img
              src={logos.dark.src}
              alt={logos.dark.alt}
              width={logos.dark.width}
              height={logos.dark.height}
              className="cs-vela-logo cs-vela-logo--compact"
            />
            <h2 id="quote-title">In Karoline&apos;s words.</h2>
            <blockquote className="cs-blockquote">
              &ldquo;{VELA_NORDIC.testimonial.pullQuote}&rdquo;
            </blockquote>
            <p className="cs-quote-extended">&ldquo;{VELA_NORDIC.testimonial.extendedQuote}&rdquo;</p>
            <div className="cs-attribution">
              <strong>{VELA_NORDIC.founder.name}</strong>
              <span>
                {VELA_NORDIC.founder.role} · {VELA_NORDIC.location}
              </span>
            </div>
            <p className="cs-meta-line">{VELA_NORDIC.testimonial.contextNote}</p>
          </div>
        </div>
      </section>

      <section lang={bodyLang} id="operations" className="u-chapter" aria-labelledby="operations-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="operations-title">{VELA_NORDIC.operationalStory.heading}</h2>
            <p>{VELA_NORDIC.operationalStory.lead}</p>
          </div>

          <ul className="cs-milestones">
            {VELA_NORDIC.operationalStory.milestones.map((item) => (
              <li key={item.id} className="cs-milestone">
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <ul>
                  {item.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>

          <div className="cs-gallery-grid">
            <figure className="cs-media cs-gallery-portrait">
              <div
                className="cs-frame cs-frame--portrait"
                data-focus={customerFocusAttribute(photos.greenlandShore.focus)}
              >
                <img
                  src={photos.greenlandShore.src}
                  alt={photos.greenlandShore.alt}
                  width={photos.greenlandShore.width}
                  height={photos.greenlandShore.height}
                  loading="lazy"
                  data-focus={customerFocusAttribute(photos.greenlandShore.focus)}
                  style={{ objectPosition: focusObjectPosition(photos.greenlandShore, 4 / 5) }}
                />
              </div>
              <figcaption>
                {photos.greenlandShore.caption}
                <span className="cs-credit">{photos.greenlandShore.credit}</span>
              </figcaption>
            </figure>

            <figure className="cs-media cs-gallery-landscape">
              <div
                className="cs-frame cs-frame--landscape"
                data-focus={customerFocusAttribute(photos.greenlandFjord.focus)}
              >
                <img
                  src={photos.greenlandFjord.src}
                  alt={photos.greenlandFjord.alt}
                  width={photos.greenlandFjord.width}
                  height={photos.greenlandFjord.height}
                  loading="lazy"
                  data-focus={customerFocusAttribute(photos.greenlandFjord.focus)}
                  style={{ objectPosition: focusObjectPosition(photos.greenlandFjord, 3 / 2) }}
                />
              </div>
              <figcaption>
                {photos.greenlandFjord.caption}
                <span className="cs-credit">{photos.greenlandFjord.credit}</span>
              </figcaption>
            </figure>
          </div>

          <div className="cs-team-band">
            <figure className="cs-media">
              <div
                className="cs-frame cs-frame--wide"
                data-focus={customerFocusAttribute(photos.velaTeam.focus)}
              >
                <img
                  src={photos.velaTeam.src}
                  alt={photos.velaTeam.alt}
                  width={photos.velaTeam.width}
                  height={photos.velaTeam.height}
                  loading="lazy"
                  data-focus={customerFocusAttribute(photos.velaTeam.focus)}
                  style={{ objectPosition: focusObjectPosition(photos.velaTeam, 16 / 9) }}
                />
              </div>
              <figcaption>
                {photos.velaTeam.caption}
                <span className="cs-credit">{photos.velaTeam.credit}</span>
              </figcaption>
            </figure>

            <div className="cs-ports-panel">
              <h3>Follow {VELA_NORDIC.companyName}</h3>
              <p>More from the Greenland coast, straight from the {VELA_NORDIC.companyName} team.</p>
              <ul className="cs-social-list" aria-label={`${VELA_NORDIC.companyName} on social media`}>
                {VELA_NORDIC.social.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="interactive-link"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section lang={bodyLang} id="products" className="u-chapter" data-tone="surface" aria-labelledby="products-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="products-title">Three connected products.</h2>
            <p>
              {VELA_NORDIC.companyName} runs shorex operations, internal cruise-line project
              boards, and local excursion connectivity inside one shared Portlink workspace.
            </p>
          </div>
          <ul className="cs-products-list">
            {VELA_NORDIC.connectedProducts.map((item) => (
              <li key={item.product} className="cs-product-row">
                <div className="cs-product-row-mark">
                  <ProductMark product={item.product} size={28} />
                </div>
                <p>{item.summary}</p>
                <div className="cs-product-row-cta">
                  <Link href={lHref(item.href)} className="interactive-link" prefetch={false}>
                    {item.cta}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <AccessSection defaultProduct="platform" walkthrough={VELA_NORDIC.walkthrough} />
    </UnifiedShell>
  )
}
