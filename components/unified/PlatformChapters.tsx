/* eslint-disable @next/next/no-html-link-for-pages */
/**
 * /platform/ (and /portlink/) chapters, visual contract 3.4. Copy is bounded by
 * docs/UNIFIED-LANDING-TRUTH.md and DIRECTION.md: no pilot item reads as shipped, planning is not
 * navigation, typical conditions are not a forecast. Legacy /portlink/ fragments (#live-record,
 * #voyage-ais, #gangway-signoff, #pda-fda, #demo) stay as landing targets inside their chapters.
 */
import Link from 'next/link'
import Film from '@/components/clone/Film'
import { PORTLINK_D14_ASSETS } from '@/components/product/d14Assets'
import { PortlinkLiveWorkspaceSample, PortlinkPdaFdaDiffSample } from '@/components/product/PortlinkLiveWorkspaceSample'
import { ProductTopicBar } from '@/components/product/ProductTopicBar'
import { resolveAcquisitionEntry } from '@/lib/acquisition'
import { selfServeUrl } from '@/lib/site'
import { UNIFIED_MEDIA } from '@/lib/unified-media'
import PlatformRoles, { type Role } from './PlatformRoles'
import ProductEvidence from './ProductEvidence'
import ContextualGallery from './ContextualGallery'
import InlineBrandBar from '@/components/brand/InlineBrandBar'
import CaptureFrame from '@/components/unified/CaptureFrame'

const trial = (audience: 'cruise' | 'agent' | 'tour') =>
  resolveAcquisitionEntry(new URLSearchParams({ product: 'platform', audience }), selfServeUrl).kind === 'trial'

/** "Start with Platform" only when /start/ resolves to a configured trial; otherwise the team. */
function roleAction(audience: 'cruise' | 'agent' | 'tour' | 'vessel') {
  const talk = <a href="#access" className="interactive-link">Talk to the team</a>
  if (audience === 'vessel' || !trial(audience)) return talk
  if (audience === 'cruise') return <a href="/start/?product=platform&audience=cruise" className="interactive-link">Start with Platform</a>
  if (audience === 'agent') return <a href="/start/?product=platform&audience=agent" className="interactive-link">Start with Platform</a>
  return <a href="/start/?product=platform&audience=tour" className="interactive-link">Start with Platform</a>
}

const roles: Role[] = [
  {
    id: 'cruise', label: 'Cruise line', title: 'Own the call end to end.',
    body: 'Plan the voyage, request an agent for each port and review the Proforma Disbursement Account (PDA) on the same record. Shore programme and costs stay with the roles that need them.',
    action: <>{roleAction('cruise')}<a href="#live-record" className="interactive-link">Try the workspace</a></>,
  },
  {
    id: 'agent', label: 'Port agent', title: 'One request. One estimate.',
    body: 'Accepting a request staffs the one call, never a duplicate. Send your estimate on that record and see the cruise line review it there.',
    action: <>{roleAction('agent')}<a href="#finance" className="interactive-link">See the cost review</a></>,
  },
  {
    id: 'dmc', label: 'Shorex DMC', title: 'Requests land on their call.',
    body: 'A shore request arrives on the call it belongs to, as intake marked quote requested. Nothing reads as confirmed until you confirm it.',
    action: <>{roleAction('tour')}<a href="/embark/#trade" className="interactive-link">Running tours too? See Embark</a></>,
  },
  {
    id: 'vessel', label: 'Vessel', title: 'Vessel access is on the roadmap.',
    body: 'On the roadmap: vessel access, built with pilot partners. Tell us what the bridge needs from the call record and we will show you where it stands.',
    action: roleAction('vessel'),
  },
]

/* Each chapter is its own export: a topic page renders the one chapter its topic lives in, with
   `bar={false}` so it never links to itself (components/unified/TopicPage.tsx). */
export function RolesChapter() {
  return <section id="roles" className="u-chapter" aria-labelledby="roles-title">
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="roles-title">Your role, in context.</h2>
        <p>Switch roles to see what each team does on the same call.</p>
      </div>
      <p className="u-suite-note">
        Part of the Portlink suite: Platform includes{' '}
        <Link href="/wheelhouse/">Wheelhouse</Link> task boards and connects with tour operators running{' '}
        <Link href="/embark/">Embark</Link>.
      </p>
      <PlatformRoles roles={roles} />
    </div>
  </section>
}

export function WorkspaceChapter() {
  return <section id="workspace" className="u-chapter" data-tone="surface" aria-labelledby="workspace-title">
    <span id="live-record" aria-hidden="true" />
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="workspace-title">Work from the same call.</h2>
        <p>Readiness, services, messages and tasks stay connected. Switch the seat and the timeline to see who sees what.</p>
      </div>
      <InlineBrandBar placeholder="Nordkyst Cruise Line" label="Preview with your company name" />
      <div className="u-sample pp pp--portlink">
        <p className="u-sample-label"><strong>Interactive example</strong><span>Sample data, not a live account.</span></p>
        <PortlinkLiveWorkspaceSample />
      </div>
    </div>
  </section>
}

export function PlanningChapter({ bar = true }: { bar?: boolean }) {
  return <section id="planning" className="u-chapter" data-ds-scope="brand" aria-labelledby="planning-title">
    <span id="voyage-ais" aria-hidden="true" />
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="planning-title">Plan the whole voyage.</h2>
        <p>Draw the route on charts made for planning, check typical conditions for your dates and move the plan in and out as RTZ, GPX or CSV.</p>
      </div>
      <figure className="unified-evidence">
        <CaptureFrame asset={UNIFIED_MEDIA.voyage}>
          <Film
            src={PORTLINK_D14_ASSETS.ch3VoyageAis.filmBase}
            poster={PORTLINK_D14_ASSETS.ch3VoyageAis.desktop}
            alt={UNIFIED_MEDIA.voyage.alt}
            width={PORTLINK_D14_ASSETS.ch3VoyageAis.width}
            height={PORTLINK_D14_ASSETS.ch3VoyageAis.height}
            className="u-film-media"
          />
        </CaptureFrame>
        <figcaption>Portlink Platform voyage planning. Historical demonstration data.</figcaption>
      </figure>
      <ul className="u-points u-points--cols">
        <li><strong>Typical conditions, not a forecast.</strong><span>Historical wind, waves and sea temperature for the dates you plan. Check the forecast before you sail.</span></li>
        <li><strong>Planning, not navigation.</strong><span>The route is a planning tool. The bridge still reviews and approves the passage plan.</span></li>
        <li><strong>Fuel on the voyage.</strong><span>Fuel is estimated from distance and speed, with rates you can override.</span></li>
        <li><strong>Plans that travel.</strong><span>Import and export RTZ, GPX and CSV, so the plan reaches the tools your teams already use.</span></li>
      </ul>
      {bar && <ProductTopicBar topicId="planning" title="Voyage and berth planning" summary="Keep the itinerary, the route and each team's review in view." />}
    </div>
  </section>
}

export function MemoryChapter({ bar = true }: { bar?: boolean }) {
  return <section id="memory" className="u-chapter" aria-labelledby="memory-title">
    <span id="gangway-signoff" aria-hidden="true" />
    <div className="unified-wrap">
      <div className="u-pair">
        <div className="u-copy">
          <h2 id="memory-title">Keep what each call teaches.</h2>
          <p>The port agent and the master complete the departure report on a phone at the gangway. Once both have signed, it stays on the call and feeds the draft final account.</p>
          <p>Across the season, every call sits in one deployment view, so the next visit starts from what the last one recorded.</p>
        </div>
        <figure className="u-phone">
          <CaptureFrame asset={UNIFIED_MEDIA.gangway} frameRatio={UNIFIED_MEDIA.gangway.width / UNIFIED_MEDIA.gangway.height} maxPx={390} />
        </figure>
      </div>
      <div className="u-figures-single">
        <ProductEvidence asset={UNIFIED_MEDIA.deployment} />
      </div>
      {bar && <ProductTopicBar topicId="coordination" title="Quayside coordination" summary="Follow the call into pilotage, tugs, quay services and the signed departure report." />}
    </div>
  </section>
}

export function FinanceChapter({ bar = true }: { bar?: boolean }) {
  return <section id="finance" className="u-chapter" data-tone="surface" aria-labelledby="finance-title">
    <span id="pda-fda" aria-hidden="true" />
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="finance-title">See where the costs change.</h2>
        <p>Compare the agent&apos;s estimate with the final account, line by line, on the call they both belong to.</p>
      </div>
      <div className="u-sample pp pp--portlink">
        <p className="u-sample-label"><strong>Illustrative example</strong><span>Sample figures, not a customer&apos;s account.</span></p>
        <PortlinkPdaFdaDiffSample />
      </div>
      {bar && <ProductTopicBar topicId="accounts" title="Estimate and final account" summary="Review the estimate, the signed consumption and the final account side by side." />}
    </div>
  </section>
}

export function CostPilotChapter() {
  return <section id="cost-pilot" className="u-chapter" data-ds-scope="brand" aria-labelledby="cost-pilot-title">
    <span id="demo" aria-hidden="true" />
    <div className="unified-wrap u-pair">
      <div className="u-copy">
        <h2 id="cost-pilot-title">Build the cost picture.</h2>
        <p>Roadmap, shaped with pilot partners. Not in the product today.</p>
        <div className="u-next">
          <a href="#access" className="interactive-link">Ask about the pilot</a>
          <Link href="/wheelhouse/#automation" className="interactive-link">Tasks around the call: Wheelhouse</Link>
        </div>
      </div>
      <ul className="u-pilot-list">
        <li>Publication timestamps and how fresh each rate sheet is</li>
        <li>Statutory and negotiable tariffs, flagged apart</li>
        <li>Weekday and weekend overtime differences</li>
        <li>What drove the variance when a berth changed</li>
        <li>Pilotage and immigration in the cost forecast</li>
        <li>Drift between the agent&apos;s estimate and the final account</li>
        <li>Open connections to the AI or analytics tools you approve</li>
      </ul>
    </div>
  </section>
}

export function PlatformContextChapter() {
  return (
    <ContextualGallery
      id="in-context"
      tone="surface"
      heading="From the operations desk to the fjord."
      lead="Fleet planners and port teams stay aligned across the office and the vessel approach."
      items={[
        {
          id: 'platform-ops-ots',
          role: 'Fleet operations desk',
          caption: 'Check readiness items, agent confirmations and proforma disbursements on one live call record.',
        },
        {
          id: 'platform-bridge-env',
          role: 'Coastal vessel approach',
          caption: 'Berth slots, pilot boarding windows and shore services stay linked to the ship arriving.',
        },
      ]}
    />
  )
}

export default function PlatformChapters() {
  return <>
    <RolesChapter />
    <WorkspaceChapter />
    <PlanningChapter />
    <PlatformContextChapter />
    <MemoryChapter />
    <FinanceChapter />
    <CostPilotChapter />
  </>
}
