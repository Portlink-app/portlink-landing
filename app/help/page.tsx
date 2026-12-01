import type { Metadata } from 'next'
import Link from 'next/link'
import UnifiedShell from '@/components/unified/UnifiedShell'
import ProductMark from '@/components/brand/ProductMark'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'

const title = 'Help & support · Portlink'
const description =
  'Step-by-step documentation and operator guides for Embark, plus onboarding and walkthrough support for Portlink Platform and Wheelhouse.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/help/' },
  robots: robotsFor('/help/'),
  openGraph: { ...ogDefaults, title, description, url: '/help/' },
  twitter: { ...twitterDefaults, title, description },
}

const embarkQuickLinks = [
  { label: 'Set up your workspace', href: '/embark/help/getting-started/set-up-your-workspace/' },
  { label: 'Accept Vipps MobilePay', href: '/embark/help/payments/accept-vipps-mobilepay/' },
  { label: 'Accept card payments with Stripe', href: '/embark/help/payments/accept-card-payments-with-stripe/' },
  { label: 'Add the booking widget to your website', href: '/embark/help/selling-online/add-the-booking-widget-to-your-website/' },
  { label: 'Check in guests with QR tickets', href: '/embark/help/on-tour/check-in-guests-with-qr-tickets/' },
] as const

const maritimeFaqs = [
  {
    q: 'How do teams get onboarded to Portlink Platform?',
    a: 'We start with a walkthrough on your own port-call flow, then configure roles, ports and existing call data with your operations leads before rollout.',
  },
  {
    q: 'How do Platform and Wheelhouse work together?',
    a: 'Wheelhouse provides project boards, timelines and commercial pipeline linked directly to live port calls, vessels and deals. It runs inside Portlink Platform or as a standalone workspace.',
  },
  {
    q: 'Can port agents and shorex DMCs collaborate on the same call?',
    a: 'Yes. Each party sees only the services, estimates and messages scoped to their role on the shared port-call record.',
  },
  {
    q: 'How quickly does the Portlink team reply?',
    a: 'Every support or onboarding enquiry receives a written reply from our product and operations leads within 48 hours.',
  },
] as const

export default function HelpPage() {
  return (
    <UnifiedShell access="/contact/">
      <section className="u-chapter u-chapter--first" aria-labelledby="help-title">
        <div className="unified-wrap">
          <div className="u-intro u-intro--stack">
            <h1 id="help-title">Help and support.</h1>
            <p className="lead">
              Choose your product path below for step-by-step documentation, operator guides or direct onboarding support.
            </p>
          </div>

          <div className="u-pair u-pair--even">
            <article id="embark-help" className="u-help-card" aria-labelledby="embark-help-title">
              <p className="u-product-name"><ProductMark product="embark" size={28} /></p>
              <h2 id="embark-help-title">Tour &amp; Activity Operators</h2>
              <p>
                Self-serve documentation, setup checklists and practical guides for operators running direct bookings, payments and daily departures in Embark.
              </p>
              <ul className="u-help-links">
                <li>
                  <Link href="/embark/help/" className="interactive-link">Embark help center</Link>
                  <span>16 step-by-step articles covering tours, payments, departures and check-in.</span>
                </li>
                <li>
                  <Link href="/embark/guides/" className="interactive-link">Operator guides</Link>
                  <span>8 practical guides on direct bookings, overbooking prevention and cruise demand.</span>
                </li>
                <li>
                  <Link href="/embark/for/" className="interactive-link">Embark by tour type</Link>
                  <span>Explore workflows tailored to 20 tour and activity verticals.</span>
                </li>
              </ul>
              <div className="u-help-quick">
                <p className="u-help-subhead">Popular setup articles</p>
                <ul className="u-help-quick-list">
                  {embarkQuickLinks.map(item => (
                    <li key={item.href}>
                      <Link href={item.href} className="interactive-link">{item.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            <article id="maritime-help" className="u-help-card" aria-labelledby="maritime-help-title">
              <div className="u-help-marks">
                <ProductMark product="platform" size={28} />
                <ProductMark product="wheelhouse" size={28} />
              </div>
              <h2 id="maritime-help-title">Maritime &amp; Cruise Operations</h2>
              <p>
                Direct onboarding, walkthroughs and role-based support for cruise lines, port agents, shorex DMCs and maritime teams using Portlink Platform and Wheelhouse.
              </p>
              <ul className="u-help-links">
                <li>
                  <Link href="/contact/?product=platform" className="interactive-link">Contact Platform support</Link>
                  <span>Request onboarding help, role scoping or a walkthrough on your port calls.</span>
                </li>
                <li>
                  <Link href="/contact/?product=wheelhouse" className="interactive-link">Contact Wheelhouse support</Link>
                  <span>Ask about boards, timelines, commercial pipeline or standalone setup.</span>
                </li>
              </ul>
              <div className="u-help-quick">
                <p className="u-help-subhead">Role overviews</p>
                <ul className="u-help-quick-list">
                  <li><Link href="/platform/#cruise" className="interactive-link">Platform for cruise lines</Link></li>
                  <li><Link href="/platform/#agent" className="interactive-link">Platform for port agents</Link></li>
                  <li><Link href="/platform/#dmc" className="interactive-link">Platform for shorex DMCs</Link></li>
                  <li><Link href="/wheelhouse/" className="interactive-link">Wheelhouse boards &amp; pipeline</Link></li>
                </ul>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="faq" className="u-chapter" data-tone="surface" aria-labelledby="faq-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="faq-title">Platform &amp; Wheelhouse questions.</h2>
            <p>Common questions on rollout, role access and how the products connect.</p>
          </div>
          <ul className="u-points u-points--cols">
            {maritimeFaqs.map(item => (
              <li key={item.q}>
                <strong>{item.q}</strong>
                <span>{item.a}</span>
              </li>
            ))}
          </ul>
          <div className="u-next u-next--row">
            <Link href="/contact/" className="commit-action u-help-cta">Talk to Portlink</Link>
            <Link href="/embark/help/" className="interactive-link">Browse Embark help center</Link>
          </div>
        </div>
      </section>
    </UnifiedShell>
  )
}
