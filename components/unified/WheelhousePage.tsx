/**
 * /wheelhouse/, visual contract 3.6, bounded by docs/UNIFIED-LANDING-TRUTH.md: views, linked
 * records, restricted boards and backlog triage are source-backed; the departure example is
 * labelled illustrative; Trello/Jira/CSV import is not claimed (found only in Embark's boards
 * source); the iPhone companion is roadmap only and the phone image is captioned as mobile web.
 */
import Link from 'next/link'
import UnifiedShell from './UnifiedShell'
import Hero from './Hero'
import AccessSection from '@/components/sections/AccessSection'
import CameraStage from './CameraStage'
import ProductEvidence from './ProductEvidence'
import ContextualGallery from './ContextualGallery'
import { WheelhouseAutomationSample } from '@/components/product/WheelhouseAutomationSample'
import InlineBrandBar from '@/components/brand/InlineBrandBar'
import { UNIFIED_MEDIA } from '@/lib/unified-media'
import CaptureFrame from '@/components/unified/CaptureFrame'

const mobile = UNIFIED_MEDIA.wheelhouseMobile

export default function WheelhousePage() {
  return <UnifiedShell>
    <Hero product="wheelhouse" title="Boards and pipeline for port calls." description="Manage maritime tasks, timelines and commercial deals in one workspace, inside Portlink Platform or standalone." explore={{ href: '#views', label: 'See all views' }}>
      <CameraStage asset={UNIFIED_MEDIA.wheelhouseBoard} steps={[
        { title: 'One board, many views.', body: 'Board, pipeline, dashboard, calendar, timeline, table and to-do over the same work.', region: { x: 0.18, y: 0.16, w: 0.55, h: 0.14 } },
        { title: 'See where work stands.', body: 'Lanes from backlog to in progress, with priority and due date on every card.', region: { x: 0.19, y: 0.3, w: 0.41, h: 0.56 } },
        { title: 'Review, then done.', body: 'Cards in review and done keep their dates, so the team sees what moved and when.', region: { x: 0.6, y: 0.3, w: 0.4, h: 0.56 } },
      ]} />
    </Hero>

    <section id="today" className="u-chapter" data-tone="surface" aria-labelledby="today-title">
      <div className="unified-wrap">
        <div className="u-intro">
          <h2 id="today-title">Start with what needs you.</h2>
          <p>Each morning, your assigned work is in one place, with the records it belongs to a click away.</p>
        </div>
        <ul className="u-points u-points--cols">
          <li><strong>Board and to-do.</strong><span>Work moves across lanes on the board, and your own tasks collect in a to-do list.</span></li>
          <li><strong>Dashboard.</strong><span>A summary of the boards you follow, so you see what is due before you open them.</span></li>
          <li><strong>Backlog triage.</strong><span>Lanes named Backlog gather in a read-only view, ready to sort into planned work.</span></li>
          <li><strong>Restricted boards.</strong><span>Keep a board to the people who should see it. Changes to access are recorded.</span></li>
        </ul>
      </div>
    </section>

    <section id="automation" className="u-chapter" aria-labelledby="automation-title">
      <div className="unified-wrap">
        <div className="u-intro">
          <h2 id="automation-title">Linked work, illustrated.</h2>
          <p>Move the departure in this example and see where its linked tasks fall. It shows the idea, not a shipped automation.</p>
        </div>
        <InlineBrandBar placeholder="Vestkyst Maritime Agency" label="Preview with your company name" />
        <WheelhouseAutomationSample />
      </div>
    </section>

    <ContextualGallery
      id="in-context"
      tone="surface"
      heading="Across the terminal office and the quay."
      lead="Keep operational follow-ups visible from the desk all the way to the berth."
      items={[
        {
          id: 'wheelhouse-desk-ots',
          role: 'Maritime operations coordinator',
          caption: 'Sort berth allocations, pilotage renewals and agency follow-ups on a board linked to live calls.',
        },
        {
          id: 'agent-harbour-env',
          role: 'Working commercial berth',
          caption: 'Every terminal handover, mooring change and supplier task stays tied to the vessel alongside.',
        },
      ]}
    />

    <section id="records" className="u-chapter" data-ds-scope="brand" aria-labelledby="records-title">
      <div className="unified-wrap u-pair">
        <div className="u-copy">
          <h2 id="records-title">Context on every card.</h2>
          <p>A card can link to the record behind it, so whoever picks up the task opens the call, the vessel or the deal in one step.</p>
        </div>
        <ul className="u-record-types" aria-label="Records a card can link to">
          <li>Port call</li><li>Voyage</li><li>Vessel</li><li>Deal</li><li>Contact</li>
        </ul>
      </div>
      <div className="unified-wrap u-next u-next--row">
        <Link href="/platform/#workspace" className="interactive-link">The port-call record in Platform</Link>
        <Link href="/embark/#dispatch" className="interactive-link">Departures in Embark</Link>
      </div>
    </section>

    <section id="views" className="u-chapter" data-tone="surface" aria-labelledby="views-title">
      <div className="unified-wrap">
        <div className="u-intro">
          <h2 id="views-title">Choose the view you need.</h2>
          <p>Switch between board, table, calendar, timeline and backlog. The timeline places each task at its point in time.</p>
        </div>
        <div className="u-figures">
          <ProductEvidence asset={UNIFIED_MEDIA.wheelhouseTimeline} span={6} />
          <ProductEvidence asset={UNIFIED_MEDIA.wheelhouseCalendar} span={6} />
        </div>
      </div>
    </section>

    <section id="pipeline" className="u-chapter" aria-labelledby="pipeline-title">
      <div className="unified-wrap u-pair u-pair--flip">
        <div className="u-copy">
          <h2 id="pipeline-title">Follow commercial work.</h2>
          <p>Leads, quotes and confirmed work move through one pipeline, next to the operational tasks they turn into.</p>
        </div>
        <ProductEvidence asset={UNIFIED_MEDIA.wheelhousePipeline} span={6} />
      </div>
    </section>

    <section id="iphone" className="u-chapter" data-tone="surface" aria-labelledby="iphone-title">
      <div className="unified-wrap u-pair">
        <div className="u-copy">
          <h2 id="iphone-title">Wheelhouse on your phone.</h2>
          <p className="u-status">On the roadmap: iPhone app.</p>
          <p>A native app for daily work, notifications and offline drafts. Today Wheelhouse runs in the phone&apos;s browser, as shown here.</p>
        </div>
        <figure className="u-phone u-phone--scroll">
          <CaptureFrame asset={mobile} frameRatio={10 / 16} maxPx={320} />
          <figcaption>{mobile.caption}</figcaption>
        </figure>
      </div>
    </section>

    <AccessSection walkthrough={{ heading: 'See Wheelhouse in context.', description: 'Walk through the tasks and records your team works with.' }} />
  </UnifiedShell>
}
