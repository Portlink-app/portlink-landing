import Link from 'next/link'
import UnifiedShell from './UnifiedShell'
import Hero from './Hero'
import HeroTaskPreview from './HeroTaskPreview'
import AccessSection from '@/components/sections/AccessSection'
import InlineBrandBar from '@/components/brand/InlineBrandBar'
import EmbarkChapters from './EmbarkChapters'
import CustomerProofStrip from '@/components/customers/CustomerProofStrip'
import CameraStage from './CameraStage'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { DEFAULT_LOCALE } from '@/lib/i18n/locales'
import { localizeHref } from '@/lib/i18n/routing'

export default function EmbarkPage() {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)
  const tNav = getServerTranslator('nav', locale)
  const lHref = (href: string) => localizeHref(href, locale)
  const localePrefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`

  const quickTourTypes = [
    { label: t('quickRib'), href: lHref('/embark/for/rib-boat-tours/') },
    { label: t('quickSaunas'), href: lHref('/embark/for/floating-saunas/') },
    { label: t('quickNorthernLights'), href: lHref('/embark/for/northern-lights-tours/') },
    { label: t('quickKayaking'), href: lHref('/embark/for/kayak-tours/') },
    { label: t('quickFjordCruises'), href: lHref('/embark/for/boat-sightseeing/') },
  ] as const

  return <UnifiedShell>
    <div id="overview"><Hero product="embark" title={t('heroTitle')} description={t('heroDesc')} explore={{ href: '#dispatch', label: t('heroExplore') }} aside={<HeroTaskPreview product="embark" localePrefix={localePrefix} />}>
      <CameraStage liveSurface="embark-departures" caption={t('stageCaption')} steps={[
        { title: t('step1Title'), body: t('step1Body'), region: { x: 0.24, y: 0.21, w: 0.42, h: 0.19 } },
        { title: t('step2Title'), body: t('step2Body'), region: { x: 0.495, y: 0.21, w: 0.245, h: 0.19 } },
        { title: t('step3Title'), body: t('step3Body'), region: { x: 0.18, y: 0.41, w: 0.69, h: 0.58 } },
      ]} />
      <InlineBrandBar placeholder="Fjordland Adventures AS" collapsible />
    </Hero></div>
    <section className="u-quick-strip" aria-label={tNav('embarkByTourType')}>
      <div className="unified-wrap u-quick-strip-inner">
        <p className="u-quick-strip-label">{t('quickStripLabel')}</p>
        <ul className="u-quick-strip-links">
          {quickTourTypes.map((item) => (
            <li key={item.href}><Link href={item.href}>{item.label}</Link></li>
          ))}
          <li className="u-quick-strip-all"><Link href={lHref('/embark/for/')}>{tNav('viewAll20TourTypes')}</Link></li>
        </ul>
      </div>
    </section>
    <CustomerProofStrip product="embark" tone="surface" />
    <EmbarkChapters />
    <AccessSection defaultProduct="embark" walkthrough={{ heading: t('walkthroughHeading'), description: t('walkthroughDesc') }} />
  </UnifiedShell>
}
