import UnifiedShell from './UnifiedShell'
import Hero from './Hero'
import AccessSection from '@/components/sections/AccessSection'
import EmbarkChapters from './EmbarkChapters'
import ProductEvidence from './ProductEvidence'
import { UNIFIED_MEDIA } from '@/lib/unified-media'

export default function EmbarkPage() {
  return <UnifiedShell>
    <div id="overview"><Hero title="Bookings meet the quay." description="Connect direct bookings, configured payment services and the people running each departure." explore={{ href: '#dispatch', label: "See today's departures" }}>
      <ProductEvidence asset={UNIFIED_MEDIA.departures} eager />
    </Hero></div>
    <EmbarkChapters />
    <AccessSection walkthrough={{ heading: 'See Embark in your day.', description: 'Walk through your bookings, departures and partner work with the team.' }} />
  </UnifiedShell>
}
