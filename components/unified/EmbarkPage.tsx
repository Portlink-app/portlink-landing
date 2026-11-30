import UnifiedShell from './UnifiedShell'
import Hero from './Hero'
import AccessSection from '@/components/sections/AccessSection'
import EmbarkChapters from './EmbarkChapters'
import CameraStage from './CameraStage'
import { UNIFIED_MEDIA } from '@/lib/unified-media'

export default function EmbarkPage() {
  return <UnifiedShell>
    <div id="overview"><Hero product="embark" title="Bookings meet the quay." description="Connect direct bookings, configured payment services and the people running each departure." explore={{ href: '#dispatch', label: "See today's departures" }}>
      <CameraStage asset={UNIFIED_MEDIA.departures} steps={[
        { title: 'Check-in on the quay.', body: 'Guests checked in against bookings, with the departure boarding now.', region: { x: 0.18, y: 0.21, w: 0.31, h: 0.19 } },
        { title: 'Boats and guides for the day.', body: 'The fleet and guide capacity behind every departure, in one line.', region: { x: 0.495, y: 0.21, w: 0.245, h: 0.19 } },
        { title: 'Every departure and its manifest.', body: 'Boat, guide, languages, seats taken and where the bookings came from.', region: { x: 0.18, y: 0.41, w: 0.69, h: 0.58 } },
      ]} />
    </Hero></div>
    <EmbarkChapters />
    <AccessSection walkthrough={{ heading: 'See Embark in your day.', description: 'Walk through your bookings, departures and partner work with the team.' }} />
  </UnifiedShell>
}
