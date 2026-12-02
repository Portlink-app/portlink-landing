import UnifiedShell from './UnifiedShell'
import Hero from './Hero'
import AccessSection from '@/components/sections/AccessSection'
import InlineBrandBar from '@/components/brand/InlineBrandBar'
import PlatformChapters from './PlatformChapters'
import CustomerProofStrip from '@/components/customers/CustomerProofStrip'
import CameraStage from './CameraStage'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'

export default function PlatformPage() {
  const locale = getActiveLocale()
  const t = getServerTranslator('platform', locale)

  return <UnifiedShell>
    <div id="overview"><Hero product="platform" title={t('heroTitle')} description={t('heroDesc')} explore={{ href: '#workspace', label: t('heroExplore') }}>
      <InlineBrandBar placeholder="Nordkyst Cruise Line" />
      <CameraStage liveSurface="platform-readiness" caption="Portlink Platform port-call readiness. Live interactive preview." steps={[
        { title: t('step1Title'), body: t('step1Body'), region: { x: 0.184, y: 0.155, w: 0.304, h: 0.195 } },
        { title: t('step2Title'), body: t('step2Body'), region: { x: 0.184, y: 0.36, w: 0.478, h: 0.625 } },
        { title: t('step3Title'), body: t('step3Body'), region: { x: 0.672, y: 0.36, w: 0.316, h: 0.625 } },
      ]} />
    </Hero></div>
    <PlatformChapters />
    <CustomerProofStrip product="platform" tone="surface" />
    <AccessSection walkthrough={{ heading: t('walkthroughHeading'), description: t('walkthroughDesc') }} />
  </UnifiedShell>
}
