/**
 * /wheelhouse/, visual contract 3.6.
 */
import Link from 'next/link'
import UnifiedShell from './UnifiedShell'
import Hero from './Hero'
import HeroTaskPreview from './HeroTaskPreview'
import AccessSection from '@/components/sections/AccessSection'
import CustomerProofStrip from '@/components/customers/CustomerProofStrip'
import CameraStage from './CameraStage'
import ContextualGallery from './ContextualGallery'
import { WheelhouseAutomationSample } from '@/components/product/WheelhouseAutomationSample'
import InlineBrandBar from '@/components/brand/InlineBrandBar'
import WheelhouseCalendarSurface from '@/components/wheelhouse-surfaces/WheelhouseCalendarSurface'
import WheelhouseMobileSurface from '@/components/wheelhouse-surfaces/WheelhouseMobileSurface'
import WheelhousePipelineSurface from '@/components/wheelhouse-surfaces/WheelhousePipelineSurface'
import WheelhouseTimelineSurface from '@/components/wheelhouse-surfaces/WheelhouseTimelineSurface'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { DEFAULT_LOCALE } from '@/lib/i18n/locales'
import { localizeHref } from '@/lib/i18n/routing'

export default function WheelhousePage() {
  const locale = getActiveLocale()
  const t = getServerTranslator('wheelhouse', locale)
  const tHome = getServerTranslator('home', locale)
  const lHref = (href: string) => localizeHref(href, locale)

  return <UnifiedShell>
    <Hero product="wheelhouse" title={t('heroTitle')} description={t('heroDesc')} explore={{ href: '#views', label: t('heroExplore') }} aside={locale === DEFAULT_LOCALE ? <HeroTaskPreview product="wheelhouse" /> : undefined}>
      <CameraStage liveSurface="wheelhouse-board" caption="Wheelhouse task board: track maritime operations across Backlog, In progress, Review and Done with every card linked to its port call." steps={[
        { title: t('step1Title'), body: t('step1Body'), region: { x: 0.18, y: 0.16, w: 0.55, h: 0.14 } },
        { title: t('step2Title'), body: t('step2Body'), region: { x: 0.19, y: 0.3, w: 0.41, h: 0.56 } },
        { title: t('step3Title'), body: t('step3Body'), region: { x: 0.6, y: 0.3, w: 0.4, h: 0.56 } },
      ]} />
      <InlineBrandBar placeholder="Nordkyst Cruise Line" collapsible />
    </Hero>

    <CustomerProofStrip product="wheelhouse" tone="brand" />

    <section id="today" className="u-chapter" data-tone="surface" aria-labelledby="today-title">
      <div className="unified-wrap">
        <div className="u-intro">
          <h2 id="today-title">{t('todayTitle')}</h2>
          <p>{t('todayLead')}</p>
        </div>
        <ul className="u-points u-points--cols">
          <li><strong>{t('todayPt1Title')}</strong><span>{t('todayPt1Body')}</span></li>
          <li><strong>{t('todayPt2Title')}</strong><span>{t('todayPt2Body')}</span></li>
          <li><strong>{t('todayPt3Title')}</strong><span>{t('todayPt3Body')}</span></li>
          <li><strong>{t('todayPt4Title')}</strong><span>{t('todayPt4Body')}</span></li>
        </ul>
      </div>
    </section>

    <section id="automation" className="u-chapter" aria-labelledby="automation-title">
      <div className="unified-wrap">
        <div className="u-intro">
          <h2 id="automation-title">{t('automationTitle')}</h2>
          <p>{t('automationLead')}</p>
        </div>
        <InlineBrandBar placeholder="Vestkyst Maritime Agency" labelledBy="automation-title" />
        <WheelhouseAutomationSample />
      </div>
    </section>

    <ContextualGallery
      id="in-context"
      tone="surface"
      heading={t('contextHeading')}
      lead={t('contextLead')}
      items={[
        {
          id: 'wheelhouse-desk-ots',
          role: t('contextItem1Role'),
          caption: t('contextItem1Caption'),
        },
        {
          id: 'agent-harbour-env',
          role: t('contextItem2Role'),
          caption: t('contextItem2Caption'),
        },
        {
          id: 'platform-ops-ots',
          role: tHome('galleryItem1Role'),
          caption: tHome('galleryItem1Caption'),
        },
        {
          id: 'agent-gangway-ots',
          role: tHome('galleryItem2Role'),
          caption: tHome('galleryItem2Caption'),
        },
      ]}
    />

    <section id="records" className="u-chapter" data-ds-scope="brand" data-theme="dark" aria-labelledby="records-title">
      <div className="unified-wrap u-pair">
        <div className="u-copy">
          <h2 id="records-title">{t('recordsTitle')}</h2>
          <p>{t('recordsLead')}</p>
        </div>
        <ul className="u-record-types" aria-label={t('recordsAria')}>
          <li>{t('recPortCall')}</li>
          <li>{t('recVoyage')}</li>
          <li>{t('recVessel')}</li>
          <li>{t('recDeal')}</li>
          <li>{t('recContact')}</li>
        </ul>
      </div>
      <div className="unified-wrap u-next u-next--row">
        <Link href={lHref('/platform/#workspace')} className="interactive-link">{t('recordsLinkPlatform')}</Link>
        <Link href={lHref('/embark/#dispatch')} className="interactive-link">{t('recordsLinkEmbark')}</Link>
      </div>
    </section>

    <section id="views" className="u-chapter" data-tone="surface" aria-labelledby="views-title">
      <div className="unified-wrap">
        <div className="u-intro">
          <h2 id="views-title">{t('viewsTitle')}</h2>
          <p>{t('viewsLead')}</p>
        </div>
        <div className="u-figures">
          <figure className="unified-evidence">
            <WheelhouseTimelineSurface compact />
            <figcaption>Wheelhouse timeline: every task placed on the week its linked port call arrives, with the vessel and the owner beside the due date.</figcaption>
          </figure>
          <figure className="unified-evidence">
            <WheelhouseCalendarSurface compact />
            <figcaption>Wheelhouse calendar: monthly view of port-call deadlines, berth confirmations and compliance renewals across your fleet.</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section id="pipeline" className="u-chapter" aria-labelledby="pipeline-title">
      <div className="unified-wrap u-pair u-pair--flip">
        <div className="u-copy">
          <h2 id="pipeline-title">{t('pipelineTitle')}</h2>
          <p>{t('pipelineLead')}</p>
        </div>
        <figure className="unified-evidence">
          <WheelhousePipelineSurface compact />
          <figcaption>Wheelhouse commercial pipeline: follow agency quotes, charter leads and confirmed calls in native currencies next to operational tasks.</figcaption>
        </figure>
      </div>
    </section>

    <section id="iphone" className="u-chapter" data-tone="surface" aria-labelledby="iphone-title">
      <div className="unified-wrap u-pair">
        <div className="u-copy">
          <h2 id="iphone-title">{t('iphoneTitle')}</h2>
          <p className="u-status">{t('iphoneStatus')}</p>
          <p>{t('iphoneBody')}</p>
        </div>
        <figure className="u-phone">
          <WheelhouseMobileSurface />
          <figcaption>Wheelhouse on mobile web: review your assigned port-call tasks, priorities and linked vessel records from the quay.</figcaption>
        </figure>
      </div>
    </section>

    <AccessSection defaultProduct="wheelhouse" walkthrough={{ heading: t('walkthroughHeading'), description: t('walkthroughDesc') }} />
  </UnifiedShell>
}
