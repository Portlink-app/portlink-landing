import UnifiedShell from './UnifiedShell'
import Hero from './Hero'
import AccessSection from '@/components/sections/AccessSection'
import PlatformChapters from './PlatformChapters'
import ProductEvidence from './ProductEvidence'
import { UNIFIED_MEDIA } from '@/lib/unified-media'

export default function PlatformPage() {
  return <UnifiedShell>
    <div id="overview"><Hero title="One call. Shared context." description="Cruise lines, port agents, shorex teams and vessels work from the same port-call record, with access shaped around their role." explore={{ href: '#workspace', label: 'Explore the workspace' }}>
      <ProductEvidence asset={UNIFIED_MEDIA.readiness} eager />
    </Hero></div>
    <PlatformChapters />
    <AccessSection walkthrough={{ heading: 'Explore your operation.', description: 'Start with the roles, records and decisions your team needs.' }} />
  </UnifiedShell>
}
