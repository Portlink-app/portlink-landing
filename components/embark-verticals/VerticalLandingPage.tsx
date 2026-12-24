import Link from 'next/link'
import UnifiedShell from '@/components/unified/UnifiedShell'
import ProductMark from '@/components/brand/ProductMark'
import ProductSurface from '@/components/product/ProductSurface'
import { EmbarkCruiseTradeBridge, EmbarkQuayCheckInSample } from '@/components/product/EmbarkQuayCheckInSample'
import EmbarkStartLink from '@/components/acquisition/EmbarkStartLink'
import AccessSection from '@/components/sections/AccessSection'
import InlineBrandBar from './InlineBrandBar'
import EmbarkWidgetPreview from './EmbarkWidgetPreview'
import EmbarkGroupQuoteSample from './EmbarkGroupQuoteSample'
import { findDoc } from '@/lib/embark-docs'
import { focusAttribute, focusObjectPosition, getVerticalPhoto, verticalPhotoSrcSet } from '@/lib/embark-verticals/media'
import type { VerticalConfig } from '@/lib/embark-verticals/types'
import { siteUrl } from '@/lib/site'
import { getActiveLocale } from '@/lib/i18n/request-locale'
import './verticals.css'

function VerticalPhoto({ photoKey }: { photoKey: string }) {
  const photo = getVerticalPhoto(photoKey)
  return (
    <figure className="ev-photo-figure">
      <span className="ev-photo-frame" data-focus={focusAttribute(photo.focus)}>
        <picture>
          <source
            type="image/webp"
            srcSet={verticalPhotoSrcSet(photo)}
            sizes="(min-width: 1024px) 46vw, (min-width: 768px) 46vw, 92vw"
          />
          <img
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            data-focus={focusAttribute(photo.focus)}
            style={{ objectPosition: focusObjectPosition(photo) }}
          />
        </picture>
      </span>
      <figcaption>{photo.caption}</figcaption>
    </figure>
  )
}

export default function VerticalLandingPage({ vertical }: { vertical: VerticalConfig }) {
  const docs = vertical.resources.docHrefs
    .map((href) => findDoc(href))
    .filter((d): d is NonNullable<typeof d> => Boolean(d))

  /* Vertical copy ships in English only; under another locale the body says so to assistive tech. */
  const bodyLang = getActiveLocale() === 'en' ? undefined : 'en'
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: `Embark by Portlink for ${vertical.name}`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: `${siteUrl}/embark/for/${vertical.slug}/`,
      description: vertical.seo.description,
      provider: {
        '@type': 'Organization',
        name: 'Portlink AS',
        url: siteUrl,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Portlink', item: `${siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: 'Embark', item: `${siteUrl}/embark/` },
        { '@type': 'ListItem', position: 3, name: 'By tour type', item: `${siteUrl}/embark/for/` },
        { '@type': 'ListItem', position: 4, name: vertical.name, item: `${siteUrl}/embark/for/${vertical.slug}/` },
      ],
    },
  ]

  return (
    <UnifiedShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Band 1: Mirrored Hero */}
      <section lang={bodyLang} id="overview" className="ev-hero" aria-labelledby="hero-title">
        <div className="unified-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="ev-breadcrumb">
              <li><Link href="/embark/">Embark</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/embark/for/">By tour type</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{vertical.shortLabel}</li>
            </ol>
          </nav>

          <div className="ev-hero-head">
            <div className="ev-hero-copy">
              <p className="unified-hero-product">
                <ProductMark product="embark" size={32} />
              </p>
              <h1 id="hero-title">{vertical.hero.h1}</h1>
              <p className="lead">{vertical.hero.lead}</p>
              <div className="unified-actions">
                <EmbarkStartLink
                  className="commit-action"
                  label={vertical.hero.primaryCtaLabel}
                  templateId={vertical.template}
                  vertical={vertical.slug}
                  fallbackHref="#access"
                  primary
                />
                <a href="#live-board" className="interactive-link">
                  {vertical.hero.secondaryCtaLabel}
                </a>
              </div>
            </div>
          </div>

          <div className="ev-hero-stage">
            <VerticalPhoto photoKey={vertical.hero.photoKey} />
            <div className="ev-surface-frame">
              <ProductSurface data={vertical.hero.surface} decorative={false} />
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Inline brand bar + Parameterized Live Operations Console */}
      <section id="live-board" className="u-chapter" data-tone="surface" aria-labelledby="live-board-title">
        <div className="unified-wrap">
          <div className="u-intro" lang={bodyLang}>
            <h2 id="live-board-title">{vertical.operations.heading}</h2>
            <p>{vertical.operations.lead}</p>
          </div>

          {/* The brand bar is translated, so it keeps the page language; the English blocks around it are marked. */}
          <InlineBrandBar placeholder={vertical.operations.scenario.operatorFallback} />

          <div className="u-sample pp pp--embark" lang={bodyLang}>
            <p className="u-sample-label">
              <strong>Interactive example</strong>
              <span>Sample {vertical.sampleLabel}, not a live account.</span>
            </p>
            <EmbarkQuayCheckInSample key={vertical.slug} scenario={vertical.operations.scenario} />
          </div>
        </div>
      </section>

      {/* Band 3: Interactive Direct-Booking Widget + Experience Photo */}
      <section lang={bodyLang} id="booking-widget" className="u-chapter" aria-labelledby="widget-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="widget-title">{vertical.widget.heading}</h2>
            <p>{vertical.widget.lead}</p>
          </div>

          <div className="ev-widget-grid">
            <div className="ev-widget-sample">
              <p className="u-sample-label">
                <strong>Interactive example</strong>
                <span>Sample booking widget, not a live account. Payment methods activate once configured.</span>
              </p>
              <EmbarkWidgetPreview key={vertical.slug} scenario={vertical.widget.scenario} />
            </div>
            <VerticalPhoto photoKey={vertical.widget.photoKey} />
          </div>
        </div>
      </section>

      {/* Band 4: Vertical Pain -> Embark Fix (3 editorial proofs) */}
      <section lang={bodyLang} id="operations-proof" className="u-chapter" data-tone="surface" aria-labelledby="proofs-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="proofs-title">{vertical.proofs.heading}</h2>
            <p>{vertical.proofs.lead}</p>
          </div>

          <ol className="ev-proof-list">
            {vertical.proofs.items.map((item) => (
              <li key={item.title} className="ev-proof-item">
                <h3>{item.title}</h3>
                <p className="ev-proof-pain">{item.pain}</p>
                <p className="ev-proof-fix">{item.fix}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Band 5: Nordic Payments, Accounting & Invoicing (navy chapter) */}
      <section lang={bodyLang} id="payments" className="u-chapter" data-ds-scope="brand" data-theme="dark" aria-labelledby="payments-title">
        <div className="unified-wrap u-pair u-pair--flip">
          <div className="u-copy">
            <h2 id="payments-title">{vertical.payments.heading}</h2>
            <p>{vertical.payments.lead}</p>
            <ul className="u-points">
              <li>
                <strong>Vipps MobilePay.</strong>
                <span>Offered at checkout in the booking&apos;s currency once configured.</span>
              </li>
              <li>
                <strong>Stripe card payments.</strong>
                <span>Direct payouts into your own connected payment account.</span>
              </li>
              <li>
                <strong>Nordic accounting adapters.</strong>
                <span>Connections for Fiken, Tripletex and e-conomic once configured for your workspace.</span>
              </li>
            </ul>
            <p className="u-status">Each payment and accounting method is active once configured for your account.</p>
          </div>
          <div className="ev-surface-frame">
            <ProductSurface data={vertical.payments.surface} decorative={false} />
          </div>
        </div>
      </section>

      {/* Band 6: Dynamic Growth Channel */}
      <section lang={bodyLang} id="growth-channel" className="u-chapter" aria-labelledby="growth-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="growth-title">{vertical.growthChannel.heading}</h2>
            <p>{vertical.growthChannel.lead}</p>
          </div>

          {vertical.growthChannel.kind === 'cruise-trade' ? (
            <div className="u-sample pp pp--embark">
              <p className="u-sample-label">
                <strong>Illustrative workflow</strong>
                <span>How a DMC request and a departure could meet. Not a description of a live connection.</span>
              </p>
              <EmbarkCruiseTradeBridge key={vertical.slug} scenario={vertical.growthChannel.scenario} />
            </div>
          ) : (
            <div className="u-sample pp pp--embark">
              <p className="u-sample-label">
                <strong>Interactive example</strong>
                <span>Sample group quote and gift card workflow, not a live account.</span>
              </p>
              <EmbarkGroupQuoteSample key={vertical.slug} scenario={vertical.growthChannel.scenario} />
            </div>
          )}
        </div>
      </section>

      {/* Band 7: Relevant Guides + Qualitative Pricing */}
      <section lang={bodyLang} id="guides-and-pricing" className="u-chapter" data-tone="surface" aria-labelledby="resources-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="resources-title">{vertical.resources.heading}</h2>
            <p>{vertical.resources.lead}</p>
          </div>

          <ul className="ev-doc-list">
            {docs.map((doc) => (
              <li key={doc.href}>
                <Link href={doc.href} className="ev-doc-link">
                  <span className="ev-doc-kind">{doc.kind === 'guides' ? 'Operator guide' : 'Help article'}</span>
                  <strong>{doc.title}</strong>
                  <p>{doc.description}</p>
                </Link>
              </li>
            ))}
          </ul>

          <div className="u-pair u-pair--even u-next--row">
            <div className="u-copy">
              <h2>{vertical.pricing.heading}</h2>
              <p>{vertical.pricing.summary}</p>
              <div className="u-next">
                <a href="#access" className="interactive-link">Ask for pricing in the walkthrough request</a>
                <EmbarkStartLink
                  templateId={vertical.template}
                  vertical={vertical.slug}
                  fallbackHref="#access"
                />
              </div>
            </div>
            <div className="u-copy">
              <h3>Included in every workspace</h3>
              <ul className="ev-pricing-list">
                {vertical.pricing.highlights.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Conversion: Vertical-aware walkthrough form */}
      <AccessSection
        walkthrough={vertical.walkthrough}
        vertical={vertical.slug}
        defaultProduct="embark"
      />
    </UnifiedShell>
  )
}
