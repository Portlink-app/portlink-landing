import type { Metadata } from 'next'
import Link from 'next/link'
import UnifiedShell from '@/components/unified/UnifiedShell'
import Showreel from '@/components/showreel/Showreel'
import ProductEvidence from '@/components/unified/ProductEvidence'
import EmbarkDeparturesSurface from '@/components/embark-surfaces/EmbarkDeparturesSurface'
import ContextualGallery from '@/components/unified/ContextualGallery'
import AccessSection from '@/components/sections/AccessSection'
import PlatformExplorer from '@/components/scenes/PlatformExplorer'
import TeamProofSection from '@/components/sections/TeamProofSection'
import { UNIFIED_MEDIA } from '@/lib/unified-media'
import ProductMark from '@/components/brand/ProductMark'
import { PRODUCT_MARKS } from '@/lib/brand/product-marks'
import { robotsFor } from '@/lib/routes'

export const metadata: Metadata = {
  title: 'Portlink | Maritime work, connected.',
  description: 'Portlink connects port calls, excursion operations and the work around them.',
  robots: robotsFor('/'),
}

const suite = [
  {
    product: 'platform', cta: 'See Platform',
    title: 'One record for every port call.',
    body: 'Cruise lines, port agents, shorex teams and vessels work on the same call. Each role sees the part it is responsible for.',
    asset: UNIFIED_MEDIA.readiness,
  },
  {
    product: 'embark', cta: 'See Embark',
    title: 'Bookings and departures for tour operators.',
    body: 'Direct bookings, guide assignment and quay check-in in one back office, built for small excursion operators.',
    asset: UNIFIED_MEDIA.departures,
  },
  {
    product: 'wheelhouse', cta: 'See Wheelhouse',
    title: 'Boards and pipeline for port calls.',
    body: 'Project boards, timelines and commercial pipeline where every card links to a port call, voyage, vessel or deal.',
    asset: UNIFIED_MEDIA.wheelhouseBoard,
  },
] as const

const roles = [
  ['Cruise line', '/platform/#cruise', 'Plan the voyage, request an agent and review the estimate on the call.'],
  ['Port agent', '/platform/#agent', 'Accept the call and send your estimate on the shared record.'],
  ['Shorex DMC', '/platform/#dmc', 'Shore requests arrive on the call they belong to, marked as requests.'],
  ['Vessel (Roadmap)', '/platform/#vessel', 'Planned vessel handover view, shaped with pilot partners.'],
  ['Tour operator', '/embark/', 'Run departures, guides and direct bookings in Embark.'],
] as const

export default function Home() {
  return <UnifiedShell>
    {/* The showreel (DIRECTION.md, "Company home: the showreel"): the hero card carries the h1, lead and actions in server HTML. */}
    <Showreel />

    <section id="start-here" className="u-router-band" aria-label="Choose your path">
      <div className="unified-wrap u-pair u-pair--even">
        <div className="u-router-card">
          <h3>Maritime &amp; Cruise Operations</h3>
          <p>Shared port-call records, voyage planning, PDA to FDA review and maritime task boards.</p>
          <div className="u-router-links">
            <Link href="/platform/" className="interactive-link">Explore Platform</Link>
            <Link href="/wheelhouse/" className="interactive-link">Explore Wheelhouse</Link>
            <a href="#dashboard" className="interactive-link">Inside the platform</a>
          </div>
        </div>
        <div className="u-router-card">
          <h3>Tour &amp; Activity Operators</h3>
          <p>Direct bookings, Vipps and card checkout, fleet rosters and live quay check-in.</p>
          <div className="u-router-links">
            <Link href="/embark/" className="interactive-link">Explore Embark</Link>
            <Link href="/embark/for/" className="interactive-link">Browse 20 tour types</Link>
          </div>
        </div>
      </div>
    </section>

    <section id="suite" className="u-chapter" data-tone="surface" aria-labelledby="suite-title">
      {/* Legacy fragments kept as landing targets: Nav and Footer on neighbouring pages link /#pain ("Problem") and /#ecosystem ("How it connects"). */}
      <span id="pain" aria-hidden="true" />
      <div className="unified-wrap">
        <div className="u-intro">
          <h2 id="suite-title">Three products. One operation.</h2>
          <p>Plan the call, run the departure and keep the work moving.</p>
        </div>
        <div className="u-suite">
          {suite.map(product => (
            <article key={product.product} className="u-suite-row">
              <div className="u-suite-head">
                <div className="u-copy">
                  <p className="u-product-name"><ProductMark product={product.product} size={40} /></p>
                  <h3>{product.title}</h3>
                </div>
                <div className="u-copy">
                  <p>{product.body}</p>
                  <p><Link href={PRODUCT_MARKS[product.product].href} className="interactive-link">{product.cta}</Link></p>
                </div>
              </div>
              {product.product === 'embark' ? (
                <figure className="unified-evidence">
                  <EmbarkDeparturesSurface compact />
                  <figcaption>Embark departures board. Live interactive preview.</figcaption>
                </figure>
              ) : (
                <ProductEvidence asset={product.asset} span={12} />
              )}
            </article>
          ))}
        </div>
      </div>
    </section>

    {/* Product marquee: decorative repetition of the capability names; the static row reads the same. */}
    <div className="u-marquee" data-ds-scope="brand" aria-hidden="true">
      <div className="u-marquee-track">
        {[0, 1].map(copy => <span key={copy}>{['Port calls', 'Voyage planning', 'PDA to FDA', 'Departures', 'Quay check-in', 'Direct bookings', 'Boards', 'Pipeline'].map(item => <span key={item}>{item}</span>)}</span>)}
      </div>
    </div>

    <section id="roles" className="u-chapter" aria-labelledby="roles-title">
      <div className="unified-wrap">
        <div className="u-intro">
          <h2 id="roles-title">Start with your role.</h2>
          <p>Find the part of Portlink that fits your day.</p>
        </div>
        <ul className="u-roles">
          {roles.map(([label, href, text]) => <li key={href}><Link href={href}>{label}</Link><p>{text}</p></li>)}
        </ul>
        <div className="u-figures-single">
          <ProductEvidence asset={UNIFIED_MEDIA.deployment} span={12} />
        </div>
      </div>
    </section>

    <ContextualGallery
      id="in-the-field"
      tone="surface"
      heading="In the office and on the quay."
      lead="Real operations desks, gangways and piers running on the same shared records."
      items={[
        {
          id: 'platform-ops-ots',
          role: 'Cruise line operations',
          caption: 'Review the 7-step port-call readiness checklist and approved proforma account from one desk.',
          href: '/platform/#cruise',
          linkLabel: 'See Platform for cruise lines',
        },
        {
          id: 'agent-gangway-ots',
          role: 'Port agent on the quay',
          caption: 'Confirm pilotage, towage and dual gangway signatures on mobile before the vessel departs.',
          href: '/platform/#agent',
          linkLabel: 'See Platform for port agents',
        },
        {
          id: 'embark-office-ots',
          role: 'Tour operator office',
          caption: 'Manage daily departures, boat rosters and direct bookings without spreadsheets or double booking.',
          href: '/embark/#dispatch',
          linkLabel: 'See Embark dispatch',
        },
        {
          id: 'embark-skipper-env',
          role: 'Skippers and pier crew',
          caption: 'Keep scheduled harbour departures, guest manifests and seasonal tour formats running on time.',
          href: '/embark/for/',
          linkLabel: 'Explore Embark by tour type',
        },
      ]}
    />

    <div id="ecosystem">
      <PlatformExplorer />
    </div>

    <div id="company">
      <TeamProofSection />
    </div>

    <AccessSection walkthrough={{ heading: 'See your work in Portlink.', description: 'Tell us what your team runs today. We will arrange a walkthrough around your operation.' }} />
  </UnifiedShell>
}
