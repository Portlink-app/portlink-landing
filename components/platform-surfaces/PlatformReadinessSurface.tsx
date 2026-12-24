'use client'

import { Fragment, useState } from 'react'
import VisitorName from '@/components/brand/VisitorName'
import PlatformAppShell from './PlatformAppShell'
import {
  CALL_SERVICES,
  READINESS_ACTIVITY,
  READINESS_CHECKLIST,
} from './platform-data'

const REGION_BY_STEP = ['readiness', 'checklist', 'stream'] as const

export default function PlatformReadinessSurface({
  activeStep,
  compact = false,
}: {
  activeStep?: number
  compact?: boolean
}) {
  const [tab, setTab] = useState<'checklist' | 'services'>('checklist')
  const [selectedId, setSelectedId] = useState<string>('towage')

  const checklistRows = compact
    ? [
        READINESS_CHECKLIST[0],
        READINESS_CHECKLIST[1],
        READINESS_CHECKLIST[2],
        READINESS_CHECKLIST[5],
        READINESS_CHECKLIST[6],
      ]
    : READINESS_CHECKLIST

  const selected =
    checklistRows.find((item) => item.id === selectedId) ?? checklistRows[0]
  const activeRegion =
    activeStep !== undefined ? REGION_BY_STEP[activeStep] : undefined

  return (
    <PlatformAppShell
      product="platform"
      activeNav="calls"
      sectionLabel="Port calls"
      contextLabel="MS Aster Brisa · Bergen"
      pageTitle="MS Aster Brisa at Bergen"
      pageSubtitle="Skolten North (Berth 3) · 06.08.2026 kl. 08.00 to 18.00 · 940 guests, 380 crew"
      statusBadge={<span className="pls-chip pls-chip--warn">5 of 7 arranged</span>}
      compact={compact}
      activeRegion={activeRegion}
      testId="platform-readiness-surface"
      tabs={[
        { id: 'checklist', label: 'Readiness checklist', count: '5/7' },
        { id: 'services', label: 'Services & PDA', count: CALL_SERVICES.length },
      ]}
      activeTab={tab}
      onTabChange={(next) => setTab(next as 'checklist' | 'services')}
    >
      <div className="pl-kpi-grid" data-ui="">
        <div className="pl-kpi-card pl-region" data-region="readiness">
          <div className="pl-kpi-top">
            <span className="pl-kpi-label">Pre-arrival readiness</span>
            <span className="pls-chip pls-chip--warn">2 due &lt; 24 h</span>
          </div>
          <span className="pl-kpi-value">5 of 7 arranged</span>
          <div className="pl-seg-bar" aria-hidden="true">
            <span data-tone="ok" />
            <span data-tone="ok" />
            <span data-tone="ok" />
            <span data-tone="ok" />
            <span data-tone="ok" />
            <span data-tone="warn" />
            <span data-tone="alert" />
          </div>
          <span className="pl-kpi-note">Towage slot and FAL manifest still open</span>
        </div>

        <div className="pl-kpi-card pl-region" data-region="readiness">
          <div className="pl-kpi-top">
            <span className="pl-kpi-label">Proforma PDA</span>
            <span className="pls-chip pls-chip--ok">Approved</span>
          </div>
          <span className="pl-kpi-value">412 380,00 kr</span>
          <span className="pl-kpi-note">PDA #BGO-2026-104 · Vestkyst Maritime Agency</span>
        </div>

        <div className="pl-kpi-card pl-region" data-region="readiness">
          <div className="pl-kpi-top">
            <span className="pl-kpi-label">Next deadline</span>
            <span className="pls-chip pls-chip--alert">Action required</span>
          </div>
          <span className="pl-kpi-value">05.08 kl. 12.00</span>
          <span className="pl-kpi-note">Confirm tug slot (Nordhav Towage) · Upload FAL 5 &amp; 6</span>
        </div>
      </div>

      <div className="pl-readiness-grid">
        <div className="pl-card pl-region" data-region="checklist" data-ui="">
          {tab === 'checklist' ? (
            <>
              <div className="pl-card-head">
                <span className="pl-card-title">7-step port-call readiness checklist</span>
                <span className="pl-card-meta">Shared across line &amp; port agent</span>
              </div>

              <div className="pl-checklist-head" aria-hidden="true">
                <span>Step</span>
                <span className="pl-checklist-owner">Owner</span>
                <span>Detail</span>
                <span className="pl-checklist-due">Due</span>
                <span>Status</span>
              </div>

              <div className="pl-checklist-rows">
                {checklistRows.map((item) => {
                  const isSelected = item.id === selected.id
                  return (
                    <Fragment key={item.id}>
                      {compact && item.step === 6 && (
                        <div className="pl-checklist-row" style={{ cursor: 'default' }}>
                          <span className="pl-item-sub" style={{ gridColumn: '1 / -1' }}>
                            Steps 4 and 5 done (SafeSeaNet &amp; clearance, pilotage booked)
                          </span>
                        </div>
                      )}
                      <div
                        className="pl-checklist-row"
                        data-selected={isSelected ? 'true' : undefined}
                        onClick={() => setSelectedId(item.id)}
                      >
                        <button
                          type="button"
                          className="pl-row-select-btn"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedId(item.id)}
                        >
                          {item.step}. {item.label}
                        </button>
                        <span className="pl-item-sub pl-checklist-owner">
                          {item.owner === 'line' ? (
                            <VisitorName fallback={item.ownerLabel} clamp />
                          ) : (
                            item.ownerLabel
                          )}
                        </span>
                        <span className="pl-item-sub pl-checklist-detail">{item.detail}</span>
                        <span className="pl-item-sub pl-mono pl-checklist-due">{item.due}</span>
                        <span className="pl-checklist-status">
                          <span className={`pls-chip pls-chip--${item.tone}`}>{item.status}</span>
                        </span>
                      </div>
                    </Fragment>
                  )
                })}
              </div>

              <div className="pl-row-detail">
                <span>
                  <strong>
                    Step {selected.step}: {selected.label}
                  </strong>{' '}
                  · {selected.detail}
                </span>
                <span>
                  Owner:{' '}
                  <strong>
                    {selected.owner === 'line' ? (
                      <VisitorName fallback={selected.ownerLabel} />
                    ) : (
                      selected.ownerLabel
                    )}
                  </strong>{' '}
                  · Due <span className="pl-mono">{selected.due}</span>
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="pl-card-head">
                <span className="pl-card-title">Port-call services &amp; PDA #BGO-2026-104</span>
                <span className="pl-card-meta pl-mono">6 lines · 412 380,00 kr</span>
              </div>

              <div className="pl-checklist-head" aria-hidden="true">
                <span>Service</span>
                <span className="pl-checklist-owner">Supplier</span>
                <span>Schedule</span>
                <span className="pl-checklist-due">Estimate</span>
                <span>Status</span>
              </div>

              <div className="pl-checklist-rows">
                {CALL_SERVICES.map((svc) => (
                  <div key={svc.id} className="pl-checklist-row" style={{ cursor: 'default' }}>
                    <span className="pl-item-title">{svc.name}</span>
                    <span className="pl-item-sub pl-checklist-owner">{svc.supplier}</span>
                    <span className="pl-item-sub pl-checklist-detail">{svc.schedule}</span>
                    <span className="pl-item-sub pl-mono pl-checklist-due">{svc.amount}</span>
                    <span className="pl-checklist-status">
                      <span className={`pls-chip pls-chip--${svc.tone}`}>{svc.status}</span>
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {!compact && (
          <div className="pl-card pl-region" data-region="stream" data-ui="">
            <div className="pl-card-head">
              <span className="pl-card-title">Call activity stream</span>
              <span className="pl-card-meta">3 parties on one record</span>
            </div>

            <div className="pl-activity-list">
              {READINESS_ACTIVITY.map((event) => (
                <div key={event.id} className="pl-activity-item">
                  <span className="pl-activity-time">{event.time}</span>
                  <div className="pl-activity-body">
                    <strong>
                      {event.actorIsLine ? (
                        <VisitorName fallback={event.actor} />
                      ) : (
                        event.actor
                      )}
                    </strong>{' '}
                    {event.body}
                  </div>
                </div>
              ))}
            </div>

            <div className="pl-activity-foot">
              <span>Updates land on the shared call with timestamps</span>
              <span className="pls-chip pls-chip--info">Live log</span>
            </div>
          </div>
        )}
      </div>
    </PlatformAppShell>
  )
}
