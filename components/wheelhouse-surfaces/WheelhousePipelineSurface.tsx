'use client'

import { useState } from 'react'
import PlatformAppShell from '@/components/platform-surfaces/PlatformAppShell'
import {
  WHEELHOUSE_PIPELINE_STAGES,
  WHEELHOUSE_VIEW_TABS,
} from '@/components/platform-surfaces/platform-data'

export default function WheelhousePipelineSurface({
  compact = false,
}: {
  compact?: boolean
}) {
  const [selectedId, setSelectedId] = useState<string>('dl-7')

  const allDeals = WHEELHOUSE_PIPELINE_STAGES.flatMap((stage) =>
    stage.deals.map((deal) => ({ ...deal, stageLabel: stage.label })),
  )
  const selected = allDeals.find((d) => d.id === selectedId) ?? allDeals[0]

  return (
    <PlatformAppShell
      product="wheelhouse"
      activeNav="wheelhouse"
      sectionLabel="Wheelhouse"
      contextLabel="Pipeline"
      pageTitle="Commercial pipeline"
      pageSubtitle="20 open deals tracked in native currencies beside operational boards"
      statusBadge={
        <span className="pls-chip pls-chip--ok">Won: 421 500 EUR · 179 700 USD</span>
      }
      compact={compact}
      testId="wheelhouse-pipeline-surface"
    >
      <div className="wh-subnav" data-ui="" aria-label="Wheelhouse views">
        {WHEELHOUSE_VIEW_TABS.map((view) => (
          <span
            key={view}
            className="wh-subnav-item"
            data-active={view === 'Pipeline' ? 'true' : undefined}
          >
            {view}
          </span>
        ))}
      </div>

      <div className="wh-pipeline-grid" data-ui="">
        {WHEELHOUSE_PIPELINE_STAGES.map((stage) => (
          <div key={stage.id} className="wh-lane">
            <div className="wh-lane-head">
              <span className="wh-lane-title">
                <span className={`pl-dot pl-dot--${stage.dotTone}`} aria-hidden="true" />
                {stage.label}
              </span>
              <span className="wh-lane-count">{stage.count}</span>
            </div>

            {(compact ? stage.deals.slice(0, 2) : stage.deals).map((deal) => (
              <div
                key={deal.id}
                className="wh-deal-card"
                data-selected={deal.id === selected.id ? 'true' : undefined}
                onClick={() => setSelectedId(deal.id)}
              >
                <button
                  type="button"
                  className="pl-row-select-btn"
                  aria-pressed={deal.id === selected.id}
                  onClick={() => setSelectedId(deal.id)}
                >
                  {deal.title}
                </button>
                <div className="wh-card-meta">
                  <span className="wh-deal-value">{deal.value}</span>
                  <span className="wh-record-pill">{deal.linked}</span>
                  {deal.owner && <span>{deal.owner}</span>}
                </div>
              </div>
            ))}

            <div className="wh-stage-sum">{stage.summary}</div>
          </div>
        ))}
      </div>

      <div className="pl-card" data-ui="">
        <div className="pl-row-detail" style={{ borderTop: 0 }}>
          <span>
            <strong>{selected.title}</strong> · Stage: {selected.stageLabel} ·{' '}
            {selected.linked}
          </span>
          <span className="pl-mono">
            <strong>{selected.value}</strong>
            {selected.owner ? ` · Owner: ${selected.owner}` : ''}
          </span>
        </div>
      </div>
    </PlatformAppShell>
  )
}
