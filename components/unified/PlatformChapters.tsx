/**
 * /platform/ (and /portlink/) chapters, visual contract 3.4.
 */
import Link from 'next/link'
import { docForLocale, findDoc } from '@/lib/guides'
import { PortlinkLiveWorkspaceSample, PortlinkPdaFdaDiffSample } from '@/components/product/PortlinkLiveWorkspaceSample'
import { ProductTopicBar } from '@/components/product/ProductTopicBar'
import PlatformDeploymentSurface from '@/components/platform-surfaces/PlatformDeploymentSurface'
import PlatformGangwayMobileSurface from '@/components/platform-surfaces/PlatformGangwayMobileSurface'
import PlatformVoyageSurface from '@/components/platform-surfaces/PlatformVoyageSurface'
import { resolveAcquisitionEntry } from '@/lib/acquisition'
import { DEFAULT_LOCALE, isCanonicalLocale, type AppLocale } from '@/lib/i18n/locales'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import { selfServeUrl } from '@/lib/site'
import PlatformRoles, { type Role } from './PlatformRoles'
import ContextualGallery from './ContextualGallery'
import InlineBrandBar from '@/components/brand/InlineBrandBar'

const trial = (audience: 'cruise' | 'agent' | 'tour') =>
  resolveAcquisitionEntry(new URLSearchParams({ product: 'platform', audience }), selfServeUrl).kind === 'trial'

/** "Start with Platform" only when /start/ resolves to a configured trial; otherwise the team. */
function roleAction(
  audience: 'cruise' | 'agent' | 'tour' | 'vessel',
  locale: AppLocale,
  talkLabel: string,
  startLabel: string,
) {
  const talk = <a href="#access" className="interactive-link">{talkLabel}</a>
  if (audience === 'vessel' || !trial(audience)) return talk
  const langSuffix = locale !== DEFAULT_LOCALE && isCanonicalLocale(locale) ? `&lang=${encodeURIComponent(locale)}` : ''
  if (audience === 'cruise') return <a href={`/start/?product=platform&audience=cruise${langSuffix}`} className="interactive-link">{startLabel}</a>
  if (audience === 'agent') return <a href={`/start/?product=platform&audience=agent${langSuffix}`} className="interactive-link">{startLabel}</a>
  return <a href={`/start/?product=platform&audience=tour${langSuffix}`} className="interactive-link">{startLabel}</a>
}

const PORT_CALL_PILLAR_HREF = '/platform/guides/cruise-port-call-process-and-coordination/'

export function RolesChapter() {
  const locale = getActiveLocale()
  const t = getServerTranslator('platform', locale)
  const lHref = (href: string) => localizeHref(href, locale)
  const talkLabel = t('talkToTeam')
  const startLabel = t('startWithPlatform')
  // The port call pillar guide, linked once it is approved. Link text is the guide's own title (translated when the Hub has verified a copy), so no new UI string is needed.
  const pillarEnglish = findDoc(PORT_CALL_PILLAR_HREF)
  // Shown only in a language the guide exists in: an English link text on a German page is a defect, so a locale without a verified copy gets no link.
  const pillarDoc = pillarEnglish?.status === 'approved' ? docForLocale(pillarEnglish, locale) : null
  const pillar = pillarDoc && pillarDoc.lang === locale ? pillarDoc : null
  const pillarHref = lHref(PORT_CALL_PILLAR_HREF)

  const roles: Role[] = [
    {
      id: 'cruise',
      label: t('roleCruiseLabel'),
      title: t('roleCruiseTitle'),
      body: t('roleCruiseBody'),
      action: <>{roleAction('cruise', locale, talkLabel, startLabel)}<a href="#live-record" className="interactive-link">{t('tryWorkspace')}</a></>,
    },
    {
      id: 'agent',
      label: t('roleAgentLabel'),
      title: t('roleAgentTitle'),
      body: t('roleAgentBody'),
      action: <>{roleAction('agent', locale, talkLabel, startLabel)}<a href="#finance" className="interactive-link">{t('seeCostReview')}</a></>,
    },
    {
      id: 'dmc',
      label: t('roleDmcLabel'),
      title: t('roleDmcTitle'),
      body: t('roleDmcBody'),
      action: <>{roleAction('tour', locale, talkLabel, startLabel)}<a href={lHref('/embark/#trade')} className="interactive-link">{t('runningToursSeeEmbark')}</a></>,
    },
    {
      id: 'vessel',
      label: t('roleVesselLabel'),
      title: t('roleVesselTitle'),
      body: t('roleVesselBody'),
      action: roleAction('vessel', locale, talkLabel, startLabel),
    },
  ]

  return <section id="roles" className="u-chapter" aria-labelledby="roles-title">
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="roles-title">{t('rolesTitle')}</h2>
        <p>{t('rolesLead')}</p>
      </div>
      <p className="u-suite-note">
        {t('suiteNotePrefix')}{' '}
        <Link href={lHref('/wheelhouse/')}>Wheelhouse</Link> {t('suiteNoteMid')}{' '}
        <Link href={lHref('/embark/')}>Embark</Link>.
      </p>
      {pillar ? (
        <p className="u-suite-note">
          <Link href={pillarHref}>{pillar.title}</Link>
        </p>
      ) : null}
      <PlatformRoles roles={roles} />
    </div>
  </section>
}

export function WorkspaceChapter() {
  const locale = getActiveLocale()
  const t = getServerTranslator('platform', locale)
  const tCommon = getServerTranslator('common', locale)

  return <section id="workspace" className="u-chapter" data-tone="surface" aria-labelledby="workspace-title">
    <span id="live-record" aria-hidden="true" />
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="workspace-title">{t('workspaceTitle')}</h2>
        <p>{t('workspaceLead')}</p>
      </div>
      <InlineBrandBar placeholder="Nordkyst Cruise Line" />
      <div className="u-sample pp pp--portlink">
        <p className="u-sample-label"><strong>{tCommon('interactiveExample')}</strong><span>{tCommon('sampleDataNotLive')}</span></p>
        <PortlinkLiveWorkspaceSample />
      </div>
    </div>
  </section>
}

export function PlanningChapter({ bar = true }: { bar?: boolean }) {
  const locale = getActiveLocale()
  const t = getServerTranslator('platform', locale)

  return <section id="planning" className="u-chapter" data-ds-scope="brand" data-theme="dark" aria-labelledby="planning-title">
    <span id="voyage-ais" aria-hidden="true" />
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="planning-title">{t('planningTitle')}</h2>
        <p>{t('planningLead')}</p>
      </div>
      <figure className="unified-evidence">
        <PlatformVoyageSurface />
        <figcaption>{t('planningCaption')}</figcaption>
      </figure>
      <ul className="u-points u-points--cols">
        <li><strong>{t('planningPt1Title')}</strong><span>{t('planningPt1Body')}</span></li>
        <li><strong>{t('planningPt2Title')}</strong><span>{t('planningPt2Body')}</span></li>
        <li><strong>{t('planningPt3Title')}</strong><span>{t('planningPt3Body')}</span></li>
        <li><strong>{t('planningPt4Title')}</strong><span>{t('planningPt4Body')}</span></li>
      </ul>
      {bar && <ProductTopicBar topicId="planning" title="Voyage and berth planning" summary="Keep the itinerary, the route and each team's review in view." />}
    </div>
  </section>
}

export function MemoryChapter({ bar = true }: { bar?: boolean }) {
  const locale = getActiveLocale()
  const t = getServerTranslator('platform', locale)

  return <section id="memory" className="u-chapter" aria-labelledby="memory-title">
    <span id="gangway-signoff" aria-hidden="true" />
    <div className="unified-wrap">
      <div className="u-pair">
        <div className="u-copy">
          <h2 id="memory-title">{t('memoryTitle')}</h2>
          <p>{t('memoryBody1')}</p>
          <p>{t('memoryBody2')}</p>
        </div>
        <figure className="u-phone">
          <PlatformGangwayMobileSurface />
          <figcaption>Portlink Platform on mobile: port agent and ship master review actual services alongside and sign the departure report at the gangway.</figcaption>
        </figure>
      </div>
      <div className="u-figures-single">
        <figure className="unified-evidence">
          <PlatformDeploymentSurface />
          <figcaption>Portlink Platform season deployment: every vessel&apos;s upcoming port calls, berth confirmations and readiness status in one fleet schedule.</figcaption>
        </figure>
      </div>
      {bar && <ProductTopicBar topicId="coordination" title="Quayside coordination" summary="Follow the call into pilotage, tugs, quay services and the signed departure report." />}
    </div>
  </section>
}

export function FinanceChapter({ bar = true }: { bar?: boolean }) {
  const locale = getActiveLocale()
  const t = getServerTranslator('platform', locale)
  const tCommon = getServerTranslator('common', locale)

  return <section id="finance" className="u-chapter" data-tone="surface" aria-labelledby="finance-title">
    <span id="pda-fda" aria-hidden="true" />
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="finance-title">{t('financeTitle')}</h2>
        <p>{t('financeLead')}</p>
      </div>
      <div className="u-sample pp pp--portlink">
        <p className="u-sample-label"><strong>{tCommon('illustrativeExample')}</strong><span>{tCommon('sampleFiguresNotCustomer')}</span></p>
        <PortlinkPdaFdaDiffSample />
      </div>
      {bar && <ProductTopicBar topicId="accounts" title="Estimate and final account" summary="Review the estimate, the signed consumption and the final account side by side." />}
    </div>
  </section>
}

export function CostPilotChapter() {
  const locale = getActiveLocale()
  const t = getServerTranslator('platform', locale)
  const lHref = (href: string) => localizeHref(href, locale)

  return <section id="cost-pilot" className="u-chapter" data-ds-scope="brand" data-theme="dark" aria-labelledby="cost-pilot-title">
    <span id="demo" aria-hidden="true" />
    <div className="unified-wrap u-pair">
      <div className="u-copy">
        <h2 id="cost-pilot-title">{t('costPilotTitle')}</h2>
        <p>{t('costPilotLead')}</p>
        <div className="u-next">
          <a href="#access" className="interactive-link">{t('askAboutPilot')}</a>
          <Link href={lHref('/wheelhouse/#automation')} className="interactive-link">{t('tasksWheelhouseLink')}</Link>
        </div>
      </div>
      <ul className="u-pilot-list">
        <li>{t('costPilotItem1')}</li>
        <li>{t('costPilotItem2')}</li>
        <li>{t('costPilotItem3')}</li>
        <li>{t('costPilotItem4')}</li>
        <li>{t('costPilotItem5')}</li>
        <li>{t('costPilotItem6')}</li>
        <li>{t('costPilotItem7')}</li>
      </ul>
    </div>
  </section>
}

export function PlatformContextChapter() {
  const locale = getActiveLocale()
  const t = getServerTranslator('platform', locale)
  const tHome = getServerTranslator('home', locale)

  return (
    <ContextualGallery
      id="in-context"
      tone="surface"
      heading={t('contextHeading')}
      lead={t('contextLead')}
      items={[
        {
          id: 'platform-ops-ots',
          role: t('contextItem1Role'),
          caption: t('contextItem1Caption'),
        },
        {
          id: 'platform-bridge-env',
          role: t('contextItem2Role'),
          caption: t('contextItem2Caption'),
        },
        {
          id: 'agent-gangway-ots',
          role: tHome('galleryItem2Role'),
          caption: tHome('galleryItem2Caption'),
        },
        {
          id: 'agent-harbour-env',
          role: tHome('galleryItem1Role'),
          caption: tHome('galleryItem1Caption'),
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
