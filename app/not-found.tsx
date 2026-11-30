import Link from 'next/link'
import type { Metadata } from 'next'
import UnifiedShell from '@/components/unified/UnifiedShell'
import Hero from '@/components/unified/Hero'
import ProductMark from '@/components/brand/ProductMark'
import { NOT_FOUND_PATH, robotsFor } from '@/lib/routes'

export const metadata: Metadata = { title: 'Page not found · Portlink', robots: robotsFor(NOT_FOUND_PATH) }

/* Every unknown URL lands here, on the new design (finding E2): one way back to each product. */
export default function NotFound() {
  return (
    <UnifiedShell access="/#access">
      <Hero access="/#access" title="This page is not here." explore={{ href: '/', label: 'Go to the home page' }}
        description="The link may be old, or the page may have moved. These are the places most visitors are looking for." />
      <section className="u-chapter" data-tone="surface" aria-labelledby="lost-title">
        <div className="unified-wrap">
          <div className="u-intro"><h2 id="lost-title">Where to go next.</h2></div>
          <ul className="u-topic-index">
            <li><Link href="/platform/"><strong><ProductMark product="platform" size={20} label="Platform" /></strong><span>One record for every port call.</span></Link></li>
            <li><Link href="/embark/"><strong><ProductMark product="embark" size={20} /></strong><span>Bookings and departures for tour operators.</span></Link></li>
            <li><Link href="/wheelhouse/"><strong><ProductMark product="wheelhouse" size={20} /></strong><span>Tasks tied to the work they belong to.</span></Link></li>
            <li><Link href="/contact/"><strong>Contact</strong><span>Tell us what you were looking for.</span></Link></li>
          </ul>
        </div>
      </section>
    </UnifiedShell>
  )
}
