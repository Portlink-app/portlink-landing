'use client'

import { useState } from 'react'
import EmbarkDepartureStudio from '@/components/acquisition/EmbarkDepartureStudio'
import LiveAppShell from './LiveAppShell'
import { GUIDES, VESSELS } from './embark-data'

export default function EmbarkDispatchSurface({
  onInteract,
  onContinueToSignup,
}: {
  onInteract?: () => void
  onContinueToSignup?: () => void
}) {
  const [tab, setTab] = useState<'dispatch' | 'fleet'>('dispatch')

  return (
    <LiveAppShell
      activeNav="crew"
      sectionLabel="Crew & Equipment"
      pageTitle="Crew & Equipment"
      testId="embark-dispatch-surface"
      tabs={[
        { id: 'dispatch', label: 'Dispatch & manifest' },
        { id: 'fleet', label: 'Fleet & guides', count: VESSELS.length },
      ]}
      activeTab={tab}
      onTabChange={(next) => setTab(next as 'dispatch' | 'fleet')}
      headerAction={<span className="es-chip es-chip--ok">0 double-bookings</span>}
    >
      <div className="es-summary-strip">
        <span>
          <strong>Thu 06.08.2026</strong> · Active dispatch roster
        </span>
        <span>Languages on shift: <strong>NO / EN / DE / FR</strong></span>
        <span>Capacity guard active on boat swaps</span>
      </div>

      {tab === 'dispatch' ? (
        <EmbarkDepartureStudio
          embedded
          onInteract={onInteract}
          onContinueToSignup={onContinueToSignup}
        />
      ) : (
        <div className="es-roster-grid">
          <div className="es-card">
            <div className="es-card-head">
              <span className="es-card-title">Vessels &amp; equipment</span>
              <span className="es-card-meta">{VESSELS.length} units active</span>
            </div>
            <div className="es-roster-list">
              {VESSELS.map((v) => (
                <div key={v.id} className="es-roster-item">
                  <div className="es-roster-item-main">
                    <strong>{v.name}</strong>
                    <span>{v.dock} · {v.assignedTo}</span>
                  </div>
                  <span className={`es-chip ${v.status === 'Assigned' ? 'es-chip--ok' : 'es-chip--info'}`}>
                    {v.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="es-card">
            <div className="es-card-head">
              <span className="es-card-title">Certified guides on shift</span>
              <span className="es-card-meta">{GUIDES.length} assigned</span>
            </div>
            <div className="es-roster-list">
              {GUIDES.map((g) => (
                <div key={g.id} className="es-roster-item">
                  <div className="es-roster-item-main">
                    <strong>{g.name}</strong>
                    <span>{g.cert} · {g.shift}</span>
                  </div>
                  <span className="es-chip es-chip--neutral es-mono">{g.langs.join(' / ')}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </LiveAppShell>
  )
}
