import Link from 'next/link'
import UnifiedShell from './UnifiedShell'
import Hero from './Hero'
import AccessSection from '@/components/sections/AccessSection'
import InlineBrandBar from '@/components/brand/InlineBrandBar'
import EmbarkChapters from './EmbarkChapters'
import CameraStage from './CameraStage'

const quickTourTypes = [
  { label: 'RIB & Speedboat Safaris', href: '/embark/for/rib-boat-tours/' },
  { label: 'Floating Saunas', href: '/embark/for/floating-saunas/' },
  { label: 'Northern Lights', href: '/embark/for/northern-lights-tours/' },
  { label: 'Sea Kayaking', href: '/embark/for/kayak-tours/' },
  { label: 'Fjord Boat Cruises', href: '/embark/for/boat-sightseeing/' },
] as const

export default function EmbarkPage() {
  return <UnifiedShell>
    <div id="overview"><Hero product="embark" title="Bookings meet the quay." description="Direct bookings, Vipps and card checkout, and live quay check-in for tour and activity operators." explore={{ href: '#dispatch', label: "See today's departures" }}>
      <InlineBrandBar placeholder="Fjordland Adventures AS" label="Preview with your company name" />
      <CameraStage liveSurface="embark-departures" caption="Embark departures board. Live interactive preview." steps={[
        { title: 'Check-in on the quay.', body: 'Guests checked in against bookings, with the departure boarding now.', region: { x: 0.24, y: 0.21, w: 0.42, h: 0.19 } },
        { title: 'Boats and guides for the day.', body: 'The fleet and guide capacity behind every departure, in one line.', region: { x: 0.495, y: 0.21, w: 0.245, h: 0.19 } },
        { title: 'Every departure and its manifest.', body: 'Boat, guide, languages, seats taken and where the bookings came from.', region: { x: 0.18, y: 0.41, w: 0.69, h: 0.58 } },
      ]} />
    </Hero></div>
    <section className="u-quick-strip" aria-label="Embark by tour type">
      <div className="unified-wrap u-quick-strip-inner">
        <p className="u-quick-strip-label">Built for your tour type:</p>
        <ul className="u-quick-strip-links">
          {quickTourTypes.map(item => (
            <li key={item.href}><Link href={item.href}>{item.label}</Link></li>
          ))}
          <li className="u-quick-strip-all"><Link href="/embark/for/">View all 20 tour types</Link></li>
        </ul>
      </div>
    </section>
    <EmbarkChapters />
    <AccessSection defaultProduct="embark" walkthrough={{ heading: 'See Embark in your day.', description: 'Walk through your bookings, departures and partner work with the team.' }} />
  </UnifiedShell>
}
