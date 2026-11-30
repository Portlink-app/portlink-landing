import Link from 'next/link'
import UnifiedShell from '@/components/unified/UnifiedShell'
import ProductMark from '@/components/brand/ProductMark'
import AccessSection from '@/components/sections/AccessSection'
import {
  APPROVED_VERTICAL_CATALOG,
  VERTICAL_CLUSTERS,
} from '@/lib/embark-verticals/types'
import { getVertical, verticalHref } from '@/lib/embark-verticals/registry'
import './verticals.css'

export default function VerticalHubPage() {
  return (
    <UnifiedShell>
      <section className="ev-hero" aria-labelledby="hub-title">
        <div className="unified-wrap">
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
                <a href="#access" className="commit-action" data-unified-primary="">Book a walkthrough</a>
                <Link href="/embark/" className="interactive-link">Back to Embark overview</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {VERTICAL_CLUSTERS.map((cluster, index) => {
        const items = APPROVED_VERTICAL_CATALOG.filter((item) => item.cluster === cluster.id)
        const published = items.filter((item) => Boolean(getVertical(item.slug)))
        const planned = items.filter((item) => !getVertical(item.slug))

        return (
          <section
            key={cluster.id}
            id={`cluster-${cluster.id}`}
            className="u-chapter"
            data-tone={index % 2 === 0 ? 'surface' : undefined}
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
                  return (
                    <li key={item.slug}>
                      <div className="ev-vertical-card">
                        <h3>{item.name}</h3>
                        <p>{cfg.hero.lead}</p>
                        <div className="ev-vertical-card-meta">
                          <Link href={verticalHref(item.slug)} className="interactive-link">
                            Explore {cfg.shortLabel}
                          </Link>
                          <span className="ev-status-tag">Template: {item.template}</span>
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
