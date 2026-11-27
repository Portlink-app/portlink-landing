/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next'
import Link from 'next/link'
import UnifiedShell from '@/components/unified/UnifiedShell'
import Hero from '@/components/unified/Hero'
import BerthLinkStage from '@/components/unified/BerthLinkStage'
import ProductEvidence from '@/components/unified/ProductEvidence'
import AccessSection from '@/components/sections/AccessSection'
import PlatformExplorer from '@/components/scenes/PlatformExplorer'
import TeamProofSection from '@/components/sections/TeamProofSection'
import { UNIFIED_MEDIA } from '@/lib/unified-media'

export const metadata: Metadata = {
  title: 'Portlink | Maritime work, connected.',
  description: 'Portlink connects port calls, excursion operations and the work around them.',
  icons: { icon: '/brand/portlink-symbol-brand-mono.svg' },
  robots: { index: false, follow: false },
}

const suite = [
  {
    name: 'Portlink Platform', mark: '/brand/portlink-symbol-light.svg', href: '/platform/', cta: 'See Platform',
    title: 'One record for every port call.',
    body: 'Cruise lines, port agents, shorex teams and vessels work on the same call. Each role sees the part it is responsible for.',
    asset: UNIFIED_MEDIA.readiness,
  },
  {
    name: 'Embark', mark: '/brand/embark-symbol.svg', href: '/embark/', cta: 'See Embark',
    title: 'Bookings and departures for tour operators.',
    body: 'Direct bookings, guide assignment and quay check-in in one back office, built for small excursion operators.',
    asset: UNIFIED_MEDIA.departures,
  },
  {
    name: 'Wheelhouse', mark: '/brand/portlink-symbol-light.svg', href: '/wheelhouse/', cta: 'See Wheelhouse',
    title: 'Tasks tied to the work they belong to.',
    body: 'Boards, timelines and a pipeline where a card can link to a port call, voyage, vessel, deal or contact.',
    asset: UNIFIED_MEDIA.wheelhouseBoard,
  },
] as const

const roles = [
  ['Cruise line', '/platform/#cruise', 'Plan the voyage, request an agent and review the estimate on the call.'],
  ['Port agent', '/platform/#agent', 'Accept the call and send your estimate on the shared record.'],
  ['Shorex DMC', '/platform/#dmc', 'Shore requests arrive on the call they belong to, marked as requests.'],
  ['Vessel', '/platform/#vessel', 'Pick up the call when it is handed over to the ship.'],
  ['Tour operator', '/embark/', 'Run departures, guides and direct bookings in Embark.'],
] as const

export default function Home() {
  return <UnifiedShell loader>
    <Hero company title="Maritime work, connected." description="Portlink connects port calls, excursion operations and the work around them. Built in Norway for teams on shore and at sea." explore={{ href: '#suite', label: 'Explore the products' }}>
      <BerthLinkStage />
    </Hero>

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
            <article key={product.href} className="u-suite-row">
              <div className="u-copy">
                <p className="u-product-name"><img src={product.mark} width={40} height={40} alt="" />{product.name}</p>
                <h3>{product.title}</h3>
                <p>{product.body}</p>
                <p><Link href={product.href} className="interactive-link">{product.cta}</Link></p>
              </div>
              <ProductEvidence asset={product.asset} />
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
        <div className="u-pair">
          <ul className="u-roles">
            {roles.map(([label, href, text]) => <li key={href}><Link href={href}>{label}</Link><p>{text}</p></li>)}
          </ul>
          <ProductEvidence asset={UNIFIED_MEDIA.deployment} />
        </div>
      </div>
    </section>

    <div id="ecosystem">
      <PlatformExplorer />
    </div>

    <div id="company">
      <TeamProofSection />
    </div>

    <AccessSection walkthrough={{ heading: 'See your work in Portlink.', description: 'Tell us what your team runs today. We will arrange a walkthrough around your operation.' }} />
  </UnifiedShell>
}
