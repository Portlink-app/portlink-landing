/**
 * /embark/ chapters, visual contract 3.5, bounded by docs/UNIFIED-LANDING-TRUTH.md: payment and
 * accounting support depends on configuration, templates are named generically, the cruise-trade
 * sample is labelled illustrative and no OTA sync or competitor fee is claimed. Pricing stays
 * qualitative (lib/unified-pricing.ts keeps public pricing off). Legacy /embark/ fragments
 * (#quay-checkin, #paid-before, #cruise-bridge, #demo) stay as landing targets.
 */
import Link from 'next/link'
import Film from '@/components/clone/Film'
import { EMBARK_D14_ASSETS } from '@/components/product/d14Assets'
import { EmbarkCruiseTradeBridge, EmbarkQuayCheckInSample } from '@/components/product/EmbarkQuayCheckInSample'
import { ProductTopicBar } from '@/components/product/ProductTopicBar'
import { UNIFIED_MEDIA } from '@/lib/unified-media'
import ProductEvidence from './ProductEvidence'
import ContextualGallery from './ContextualGallery'
import ProductMark from '@/components/brand/ProductMark'
import InlineBrandBar from '@/components/brand/InlineBrandBar'
import CaptureFrame from '@/components/unified/CaptureFrame'
import EmbarkStartLink from '@/components/acquisition/EmbarkStartLink'

/* Each chapter is its own export: a topic page renders the one chapter its topic lives in, with
   `bar={false}` so it never links to itself (components/unified/TopicPage.tsx). */
export function BookingsChapter({ bar = true }: { bar?: boolean }) {
  return <section id="bookings" className="u-chapter" data-tone="surface" aria-labelledby="bookings-title">
    <span id="paid-before" aria-hidden="true" />
    <div className="unified-wrap u-pair">
      <div className="u-copy">
        <p className="u-product-name"><ProductMark product="embark" /></p>
        <h2 id="bookings-title">Your website. Your bookings.</h2>
        <p>Add booking to the site you already have, or launch a new one from an Embark website template.</p>
        <ul className="u-points">
          <li><strong>Seats are held while guests book.</strong><span>Capacity is locked when a booking starts, so two guests cannot take the last place on a boat.</span></li>
          <li><strong>Templates when you want a new site.</strong><span>Website templates come with the website option, styled to your business.</span></li>
        </ul>
      </div>
      <ProductEvidence asset={UNIFIED_MEDIA.bookings} span={6} />
    </div>
    {bar && <div className="unified-wrap"><ProductTopicBar topicId="bookings" title="Direct bookings" summary="Keep website bookings, group arrangements and payments explicit." /></div>}
  </section>
}

/** With `base` (a topic page) the quay check-in link goes to the product page; links stay literal for wiring-snapshot. */
export function DispatchChapter({ bar = true, base = '' }: { bar?: boolean; base?: string }) {
  return <section id="dispatch" className="u-chapter" aria-labelledby="dispatch-title">
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="dispatch-title">Know what leaves today.</h2>
        <p>Departures, boats, guides and check-in in one operational view. {base ? <Link href="/embark/#quay-checkin" className="interactive-link">Try quay check-in</Link> : <a href="#quay-checkin" className="interactive-link">Try quay check-in</a>}</p>
      </div>
      <figure className="unified-evidence">
        <CaptureFrame asset={UNIFIED_MEDIA.dispatch}>
          <Film
            src={EMBARK_D14_ASSETS.ch3DispatchRoster.filmBase}
            poster={EMBARK_D14_ASSETS.ch3DispatchRoster.desktop}
            alt={UNIFIED_MEDIA.dispatch.alt}
            width={EMBARK_D14_ASSETS.ch3DispatchRoster.width}
            height={EMBARK_D14_ASSETS.ch3DispatchRoster.height}
            className="u-film-media"
          />
        </CaptureFrame>
        <figcaption>Embark dispatch. Historical demonstration data.</figcaption>
      </figure>
      {bar && <ProductTopicBar topicId="departures" title="Departures and guides" summary="Bring booked guests, boats and guide assignments together." />}
    </div>
  </section>
}

export function QuayCheckinChapter({ bar = true }: { bar?: boolean }) {
  return <section id="quay-checkin" className="u-chapter" data-tone="surface" aria-labelledby="checkin-title">
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="checkin-title">Check guests in on the pier.</h2>
        <p>Board a group, swap in a bigger boat when seats run short, and see the change on the departure.</p>
      </div>
      <InlineBrandBar placeholder="Fjordland Adventures AS" label="Preview with your company name" />
      <div className="u-sample pp pp--embark">
        <p className="u-sample-label"><strong>Interactive example</strong><span>Sample departures, not a live account.</span></p>
        <EmbarkQuayCheckInSample />
      </div>
      {bar && <ProductTopicBar topicId="capacity" title="Capacity and quay check-in" summary="See capacity change, resolve seat shortages and check guests in." />}
    </div>
  </section>
}

export function PaymentsChapter() {
  return <section id="payments" className="u-chapter" data-ds-scope="brand" aria-labelledby="payments-title">
    <div className="unified-wrap u-pair u-pair--flip">
      <div className="u-copy">
        <h2 id="payments-title">Built for Nordic payments.</h2>
        <p>Take payment the way local guests and business customers expect, wherever your account is set up for it.</p>
        <ul className="u-points">
          <li><strong>Vipps MobilePay.</strong><span>Offered at checkout in the booking&apos;s currency.</span></li>
          <li><strong>Card payments.</strong><span>Through your own connected payment account.</span></li>
          <li><strong>Accounting.</strong><span>Connections for Fiken, Tripletex and e-conomic.</span></li>
        </ul>
        <p className="u-status">Each method is active once it is configured for your account.</p>
      </div>
      <ProductEvidence asset={UNIFIED_MEDIA.operator} span={6} />
    </div>
  </section>
}

export function TradeChapter() {
  return <section id="trade" className="u-chapter" aria-labelledby="trade-title">
    <span id="cruise-bridge" aria-hidden="true" />
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="trade-title">Connect to cruise demand.</h2>
        <p>Handle cruise requests and partner bookings next to your daily departures. <Link href="/platform/#dmc" className="interactive-link">How DMCs work in Portlink</Link></p>
      </div>
      <div className="u-sample pp pp--embark">
        <p className="u-sample-label"><strong>Illustrative workflow</strong><span>How a DMC request and a departure could meet. Not a description of a live connection.</span></p>
        <EmbarkCruiseTradeBridge />
      </div>
    </div>
  </section>
}

export function TasksPricingChapter() {
  return <section className="u-chapter" data-tone="surface" aria-label="Tasks and pricing">
    <span id="demo" aria-hidden="true" />
    <div className="unified-wrap u-pair u-pair--even">
      <article id="tasks" className="u-copy" aria-labelledby="tasks-title">
        <h2 id="tasks-title">Keep the follow-up moving.</h2>
        <p>The work around a departure, from supplier checks to guest follow-up, belongs in Wheelhouse, Portlink&apos;s task product. <Link href="/wheelhouse/#automation" className="interactive-link">See Wheelhouse</Link></p>
      </article>
      <article id="pricing" className="u-copy" aria-labelledby="pricing-title">
        <h2 id="pricing-title">Pricing for your operation.</h2>
        <p>Transparent Nordic pricing with no per-seat fees. Tell us about your season and we will show you what it costs.</p>
        <div className="u-next">
          <a href="#access" className="interactive-link">Ask for pricing</a>
          <EmbarkStartLink />
        </div>
      </article>
    </div>
  </section>
}

export function HelpGuidesChapter() {
  return <section id="help-and-guides" className="u-chapter" aria-labelledby="help-guides-title">
    <div className="unified-wrap u-intro">
      <div>
        <h2 id="help-guides-title">Guides and step-by-step help.</h2>
      </div>
      <div className="u-copy">
        <p>Read how to set up tours, accept Vipps and Stripe, check guests in on the quay and handle cruise ship calls.</p>
        <div className="u-next">
          <Link href="/embark/for/" className="interactive-link">Embark by tour type</Link>
          <Link href="/embark/help/" className="interactive-link">Embark help center</Link>
          <Link href="/embark/guides/" className="interactive-link">Operator guides</Link>
        </div>
      </div>
    </div>
  </section>
}

export function EmbarkContextChapter() {
  return (
    <ContextualGallery
      id="in-context"
      heading="From the booking desk to the pier."
      lead="Office dispatch and waterfront check-in stay on the same manifest all day."
      items={[
        {
          id: 'embark-office-ots',
          role: 'Dispatch and booking office',
          caption: 'Track live seat counts, vessel assignments and daily revenue from one calm operations view.',
        },
        {
          id: 'embark-pier-ots',
          role: 'Guide on the pier',
          caption: 'Check guests in on mobile, add walk-ins and record tour notes right at the dock.',
        },
      ]}
    />
  )
}

export default function EmbarkChapters() {
  return <>
    <BookingsChapter />
    <DispatchChapter />
    <QuayCheckinChapter />
    <EmbarkContextChapter />
    <PaymentsChapter />
    <TradeChapter />
    <TasksPricingChapter />
    <HelpGuidesChapter />
  </>
}
