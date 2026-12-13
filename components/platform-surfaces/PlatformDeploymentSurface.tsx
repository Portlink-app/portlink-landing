'use client'

import { useState } from 'react'
import VisitorName from '@/components/brand/VisitorName'
import PlatformAppShell from './PlatformAppShell'
import { DEPLOYMENT_CALLS } from './platform-data'

type VesselFilter = 'all' | 'brisa' | 'action'

export default function PlatformDeploymentSurface({
  compact = false,
}: {
  compact?: boolean
}) {
  const [filter, setFilter] = useState<VesselFilter>('all')
  const [selectedId, setSelectedId] = useState<string>('dep-bgo')

  const filtered = DEPLOYMENT_CALLS.filter((call) => {
    if (filter === 'brisa') return call.vessel === 'MS Aster Brisa'
    if (filter === 'action') return call.tone !== 'ok'
    return true
  })

  const visibleRows = compact ? filtered.slice(0, 4) : filtered
  const selected =
    visibleRows.find((c) => c.id === selectedId) ?? visibleRows[0] ?? DEPLOYMENT_CALLS[0]

  return (
    <PlatformAppShell
      product="platform"
      activeNav="deployment"
      sectionLabel="Deployment"
      contextLabel="Season 2026"
      pageTitle="Season deployment & multi-vessel readiness"
      pageSubtitle="3 vessels · 11 Norwegian ports · 42 of 42 calls assigned"
      statusBadge={<span className="pls-chip pls-chip--ok">40 / 42 berths confirmed</span>}
      compact={compact}
      testId="platform-deployment-surface"
      headerAction={
        <div className="pl-btn-group" role="group" aria-label="Filter season calls">
          {(
            [
              ['all', 'All calls'],
              ['brisa', 'MS Aster Brisa'],
              ['action', 'Needs action'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className="pl-filter-btn"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      {!compact && (
        <div className="pl-kpi-grid pl-kpi-grid--4" data-ui="">
          <div className="pl-kpi-card">
            <span className="pl-kpi-label">Season calls assigned</span>
            <span className="pl-kpi-value">42 / 42</span>
            <span className="pl-kpi-note">3 vessels across 11 Norwegian ports</span>
          </div>
          <div className="pl-kpi-card">
            <span className="pl-kpi-label">Confirmed berths</span>
            <span className="pl-kpi-value">40 / 42</span>
            <span className="pl-kpi-note">2 anchorages pending pilot window</span>
          </div>
          <div className="pl-kpi-card">
            <span className="pl-kpi-label">Ready calls (7 / 7)</span>
            <span className="pl-kpi-value">35 / 42</span>
            <span className="pl-kpi-note">7 calls with open pre-arrival items</span>
          </div>
          <div className="pl-kpi-card">
            <span className="pl-kpi-label">August proforma sum</span>
            <span className="pl-kpi-value">2 338 580 kr</span>
            <span className="pl-kpi-note">6 upcoming calls · Approved PDAs</span>
          </div>
        </div>
      )}

      <div className="pl-card" data-ui="">
        <div className="pl-card-head">
          <span className="pl-card-title">Upcoming August 2026 fleet calls</span>
          <span className="pl-card-meta">
            <VisitorName fallback="Nordkyst Cruise Line" /> · {visibleRows.length} calls shown
          </span>
        </div>

        <div className="pl-deploy-head" aria-hidden="true">
          <span>Date &amp; vessel</span>
          <span>Port &amp; berth</span>
          <span className="pl-deploy-agent">Port agent</span>
          <span className="pl-deploy-agent">Shorex DMC</span>
          <span>Readiness</span>
          <span style={{ textAlign: 'right' }}>Proforma PDA</span>
        </div>

        <div className="pl-checklist-rows">
          {visibleRows.map((call) => {
            const isSelected = call.id === selected.id
            return (
              <div
                key={call.id}
                className="pl-deploy-row"
                data-selected={isSelected ? 'true' : undefined}
                onClick={() => setSelectedId(call.id)}
              >
                <div>
                  <button
                    type="button"
                    className="pl-row-select-btn"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(call.id)}
                  >
                    {call.vessel}
                  </button>
                  <div className="pl-item-sub pl-mono">
                    {call.date} · {call.window}
                  </div>
                </div>
                <div>
                  <div className="pl-item-title">{call.port}</div>
                  <div className="pl-item-sub">{call.berth}</div>
                </div>
                <span className="pl-item-sub pl-deploy-agent">{call.agent}</span>
                <span className="pl-item-sub pl-deploy-agent">{call.dmc}</span>
                <span>
                  <span className={`pls-chip pls-chip--${call.tone}`}>{call.readiness}</span>
                </span>
                <span className="pl-item-title pl-mono" style={{ textAlign: 'right' }}>
                  {call.pda}
                </span>
              </div>
            )
          })}
        </div>

        <div className="pl-row-detail">
          <span>
            <strong>
              {selected.vessel} · {selected.port} ({selected.berth})
            </strong>{' '}
            · {selected.note}
          </span>
          <span>
            Agent: <strong>{selected.agent}</strong> · DMC: <strong>{selected.dmc}</strong>
          </span>
        </div>
      </div>
    </PlatformAppShell>
  )
}
