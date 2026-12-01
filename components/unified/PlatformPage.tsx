import UnifiedShell from './UnifiedShell'
import Hero from './Hero'
import AccessSection from '@/components/sections/AccessSection'
import PlatformChapters from './PlatformChapters'
import CameraStage from './CameraStage'
import { UNIFIED_MEDIA } from '@/lib/unified-media'

export default function PlatformPage() {
  return <UnifiedShell>
    <div id="overview"><Hero product="platform" title="One call. Shared context." description="Cruise lines, port agents, shorex teams and vessels work from the same port-call record, with access shaped around their role." explore={{ href: '#workspace', label: 'Explore the workspace' }}>
      <CameraStage asset={UNIFIED_MEDIA.readiness} steps={[
        { title: 'Readiness at a glance.', body: 'Five of seven items arranged, with the next action and who owns it.', region: { x: 0.184, y: 0.155, w: 0.304, h: 0.195 } },
        { title: 'One checklist for the call.', body: 'Agent, berth, PDA, clearance, pilotage, towage and manifest, each with an owner and a status.', region: { x: 0.184, y: 0.36, w: 0.478, h: 0.625 } },
        { title: 'Every party in one stream.', body: 'Updates from the agent, the DMC and the ship land on the same call, with the time they happened.', region: { x: 0.672, y: 0.36, w: 0.316, h: 0.625 } },
      ]} />
    </Hero></div>
    <PlatformChapters />
    <AccessSection walkthrough={{ heading: 'Explore your operation.', description: 'Start with the roles, records and decisions your team needs.' }} />
  </UnifiedShell>
}
