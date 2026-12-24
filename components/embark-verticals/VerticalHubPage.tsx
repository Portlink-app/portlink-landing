import Link from 'next/link'
import { WALKTHROUGH_CTA } from '@/lib/cta'
import UnifiedShell from '@/components/unified/UnifiedShell'
import ContextualGallery from '@/components/unified/ContextualGallery'
import ProductMark from '@/components/brand/ProductMark'
import AccessSection from '@/components/sections/AccessSection'
import {
  APPROVED_VERTICAL_CATALOG,
  VERTICAL_CLUSTERS,
} from '@/lib/embark-verticals/types'
import { focusAttribute, focusObjectPosition, getVerticalPhoto, verticalPhotoSrcSet } from '@/lib/embark-verticals/media'
import { getVertical, verticalHref } from '@/lib/embark-verticals/registry'
import { getActiveLocale } from '@/lib/i18n/request-locale'
import './verticals.css'

export default function VerticalHubPage() {
  /* The catalogue ships in English only; under another locale the body says so to assistive tech. */
  const bodyLang = getActiveLocale() === 'en' ? undefined : 'en'
  return (
    <UnifiedShell>
      <section lang={bodyLang} className="ev-hero" aria-labelledby="hub-title">
        <div className="unified-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="ev-breadcrumb">
              <li><Link href="/embark/">Embark</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">By tour type</li>
            </ol>
          </nav>
          <div className="ev-hero-head">
            <div className="ev-hero-copy">
              <p className="unified-hero-product">
                <ProductMark product="embark" size={32} />
              </p>
              <h1 id="hub-title">Built for how you run tours.</h1>
              <p className="lead">
                Explore Embark configured for maritime fleets, floating saunas, Arctic trips, culinary walks and adventure venues.
              </p>
              <div className="unified-actions">
                <a href="#access" className="commit-action" data-unified-primary="">{WALKTHROUGH_CTA}</a>
                <Link href="/embark/" className="interactive-link">Back to Embark overview</Link>
              </div>
              <nav aria-label="Jump to tour category" className="ev-cluster-jumps">
                {VERTICAL_CLUSTERS.map((cluster) => (
                  <a key={cluster.id} href={`#cluster-${cluster.id}`} className="ev-cluster-jump">
                    {cluster.label}
                  </a>
                ))}
              </nav>
            </div>
          </div>
        </div>
      </section>

      <ContextualGallery
        id="in-the-field"
        tone="surface"
        heading="Built for operators on the water and on the trail."
        lead="Whether you run harbour vessels or guided shore departures, Embark fits the pace of live departures."
        items={[
          {
            id: 'embark-skipper-env',
            role: 'Harbour boat operators',
            caption: 'Manage vessel capacity, boarding manifests and seasonal sailing schedules from one workspace.',
          },
          {
            id: 'embark-guides-env',
            role: 'Outdoor guides and shore crew',
            caption: 'Brief groups, track equipment pods and check guests in before launching from the shore.',
          },
        ]}
      />

      {VERTICAL_CLUSTERS.map((cluster, index) => {
        const items = APPROVED_VERTICAL_CATALOG.filter((item) => item.cluster === cluster.id)
        const published = items.filter((item) => Boolean(getVertical(item.slug)))
        const planned = items.filter((item) => !getVertical(item.slug))

        return (
          <section
            key={cluster.id}
            lang={bodyLang}
            id={`cluster-${cluster.id}`}
            className="u-chapter"
            data-tone={(index + 1) % 2 === 0 ? 'surface' : undefined}
            aria-labelledby={`cluster-${cluster.id}-title`}
          >
            <div className="unified-wrap">
              <div className="u-intro">
                <h2 id={`cluster-${cluster.id}-title`}>{cluster.label}</h2>
                <p>{cluster.summary}</p>
              </div>

              <ul className="ev-cluster-grid">
                {published.map((item) => {
                  const cfg = getVertical(item.slug)!
                  const photo = getVerticalPhoto(cfg.hero.photoKey)
                  return (
                    <li key={item.slug}>
                      <div className="ev-vertical-card">
                        <Link href={verticalHref(item.slug)} className="ev-vertical-card-thumb" tabIndex={-1} aria-hidden="true">
                          <span className="ev-photo-frame" data-focus={focusAttribute(photo.focus)}>
                            <picture>
                              <source
                                type="image/webp"
                                srcSet={verticalPhotoSrcSet(photo)}
                                sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 90vw"
                              />
                              <img
                                src={photo.src}
                                alt=""
                                width={photo.width}
                                height={photo.height}
                                loading="lazy"
                                data-focus={focusAttribute(photo.focus)}
                                style={{ objectPosition: focusObjectPosition(photo) }}
                              />
                            </picture>
                          </span>
                        </Link>
                        <h3>{item.name}</h3>
                        <p>{cfg.hero.lead}</p>
                        <div className="ev-vertical-card-meta">
                          <Link href={verticalHref(item.slug)} className="interactive-link">
                            Explore {cfg.shortLabel}
                          </Link>
                        </div>
                      </div>
                    </li>
                  )
                })}
                {planned.map((item) => (
                  <li key={item.slug}>
                    <div className="ev-vertical-card ev-vertical-card--planned">
                      <h3>{item.name}</h3>
                      <p>Direct bookings, live departures, guide mobile check-in and Nordic payments in one workspace.</p>
                      <div className="ev-vertical-card-meta">
                        <a href="#access" className="interactive-link">Request walkthrough</a>
                        <span className="ev-status-tag">Dedicated page coming next</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )
      })}

      <AccessSection
        walkthrough={{
          heading: 'See Embark on your operation.',
          description: 'Tell us what kind of tours or sessions you run and we will walk through your workflow.',
        }}
        defaultProduct="embark"
      />
    </UnifiedShell>
  )
}
