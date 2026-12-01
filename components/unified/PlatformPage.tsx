import UnifiedShell from './UnifiedShell'
import Hero from './Hero'
import AccessSection from '@/components/sections/AccessSection'
import PlatformChapters from './PlatformChapters'
import CameraStage from './CameraStage'
import { UNIFIED_MEDIA } from '@/lib/unified-media'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'

export default function PlatformPage() {
  const locale = getActiveLocale()
  const t = getServerTranslator('platform', locale)

  return <UnifiedShell>
    <div id="overview"><Hero product="platform" title={t('heroTitle')} description={t('heroDesc')} explore={{ href: '#workspace', label: t('heroExplore') }}>
      <CameraStage asset={UNIFIED_MEDIA.readiness} steps={[
        { title: t('step1Title'), body: t('step1Body'), region: { x: 0.22, y: 0.145, w: 0.46, h: 0.19 } },
        { title: t('step2Title'), body: t('step2Body'), region: { x: 0.18, y: 0.345, w: 0.49, h: 0.645 } },
        { title: t('step3Title'), body: t('step3Body'), region: { x: 0.675, y: 0.345, w: 0.32, h: 0.645 } },
      ]} />
    </Hero></div>
    <PlatformChapters />
    <AccessSection walkthrough={{ heading: t('walkthroughHeading'), description: t('walkthroughDesc') }} />
  </UnifiedShell>
}
