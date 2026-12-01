/**
 * /wheelhouse/, visual contract 3.6.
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
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'

const mobile = UNIFIED_MEDIA.wheelhouseMobile

export default function WheelhousePage() {
  const locale = getActiveLocale()
  const t = getServerTranslator('wheelhouse', locale)
  const lHref = (href: string) => localizeHref(href, locale)

  return <UnifiedShell>
    <Hero product="wheelhouse" title={t('heroTitle')} description={t('heroDesc')} explore={{ href: '#views', label: t('heroExplore') }}>
      <CameraStage asset={UNIFIED_MEDIA.wheelhouseBoard} steps={[
        { title: t('step1Title'), body: t('step1Body'), region: { x: 0.18, y: 0.16, w: 0.55, h: 0.14 } },
        { title: t('step2Title'), body: t('step2Body'), region: { x: 0.19, y: 0.3, w: 0.41, h: 0.56 } },
        { title: t('step3Title'), body: t('step3Body'), region: { x: 0.6, y: 0.3, w: 0.4, h: 0.56 } },
      ]} />
    </Hero>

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
        <InlineBrandBar placeholder="Vestkyst Maritime Agency" />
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
      ]}
    />

    <section id="records" className="u-chapter" data-ds-scope="brand" aria-labelledby="records-title">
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
          <ProductEvidence asset={UNIFIED_MEDIA.wheelhouseTimeline} span={6} />
          <ProductEvidence asset={UNIFIED_MEDIA.wheelhouseCalendar} span={6} />
        </div>
      </div>
    </section>

    <section id="pipeline" className="u-chapter" aria-labelledby="pipeline-title">
      <div className="unified-wrap u-pair u-pair--flip">
        <div className="u-copy">
          <h2 id="pipeline-title">{t('pipelineTitle')}</h2>
          <p>{t('pipelineLead')}</p>
        </div>
        <ProductEvidence asset={UNIFIED_MEDIA.wheelhousePipeline} span={6} />
      </div>
    </section>

    <section id="iphone" className="u-chapter" data-tone="surface" aria-labelledby="iphone-title">
      <div className="unified-wrap u-pair">
        <div className="u-copy">
          <h2 id="iphone-title">{t('iphoneTitle')}</h2>
          <p className="u-status">{t('iphoneStatus')}</p>
          <p>{t('iphoneBody')}</p>
        </div>
        <figure className="u-phone u-phone--scroll">
          <CaptureFrame asset={mobile} frameRatio={10 / 16} maxPx={320} />
          <figcaption>{mobile.caption}</figcaption>
        </figure>
      </div>
    </section>

    <AccessSection walkthrough={{ heading: t('walkthroughHeading'), description: t('walkthroughDesc') }} />
  </UnifiedShell>
}
