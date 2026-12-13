'use client'

import { useState } from 'react'
import PlatformAppShell from '@/components/platform-surfaces/PlatformAppShell'
import {
  WHEELHOUSE_CARDS,
  WHEELHOUSE_LANE_META,
  WHEELHOUSE_TIMELINE_WEEKS,
  WHEELHOUSE_UNDATED,
  WHEELHOUSE_VIEW_TABS,
} from '@/components/platform-surfaces/platform-data'

export default function WheelhouseTimelineSurface({
  compact = false,
}: {
  compact?: boolean
}) {
  const [selectedId, setSelectedId] = useState<string>('wh-3')

  const selected =
    WHEELHOUSE_CARDS.find((card) => card.id === selectedId) ?? WHEELHOUSE_CARDS[0]

  return (
    <PlatformAppShell
      product="wheelhouse"
      activeNav="wheelhouse"
      sectionLabel="Wheelhouse"
      contextLabel="Timeline"
      pageTitle="Point-scheduled timeline"
      pageSubtitle="Cards sit on their linked port call's target week"
      statusBadge={<span className="pls-chip pls-chip--neutral">10 Aug to 7 Sep</span>}
      compact={compact}
      testId="wheelhouse-timeline-surface"
    >
      <div className="wh-subnav" data-ui="" aria-label="Wheelhouse views">
        {WHEELHOUSE_VIEW_TABS.map((view) => (
          <span
            key={view}
            className="wh-subnav-item"
            data-active={view === 'Timeline' ? 'true' : undefined}
          >
            {view}
          </span>
        ))}
      </div>

      <div className="pl-card" data-ui="">
        <div className="pl-card-head">
          <span className="pl-card-title">Tasks by lane &amp; target week</span>
          <span className="pl-card-meta">Point schedule · 5 weeks</span>
        </div>

        <div className="wh-timeline-scroll">
          <div className="wh-timeline-grid">
            <div className="wh-tl-head">Lane</div>
            {WHEELHOUSE_TIMELINE_WEEKS.map((week) => (
              <div
                key={week}
                className="wh-tl-head"
                data-current={week === '17 Aug' ? 'true' : undefined}
              >
                {week}
              </div>
            ))}

            {WHEELHOUSE_LANE_META.map((lane) => (
              <div key={lane.id} style={{ display: 'contents' }}>
                <div className="wh-tl-lane">
                  <span className={`pl-dot pl-dot--${lane.dotTone}`} aria-hidden="true" />
                  <span>{lane.label}</span>
                </div>

                {WHEELHOUSE_TIMELINE_WEEKS.map((week) => {
                  const cellCards = WHEELHOUSE_CARDS.filter(
                    (c) => c.lane === lane.id && c.weekKey === week,
                  )
                  return (
                    <div key={`${lane.id}-${week}`} className="wh-tl-cell">
                      {cellCards.map((card) => {
                        const tone =
                          card.priority === 'Urgent'
                            ? 'alert'
                            : card.priority === 'High'
                              ? 'warn'
                              : lane.dotTone
                        return (
                          <button
                            key={card.id}
                            type="button"
                            className="wh-tl-pill"
                            data-tone={tone}
                            data-selected={card.id === selected.id ? 'true' : undefined}
                            title={`${card.title} (${card.owner}, due ${card.due})`}
                            aria-label={`${card.title}. Owner ${card.owner}, due ${card.due}`}
                            onClick={() => setSelectedId(card.id)}
                            onFocus={() => setSelectedId(card.id)}
                          >
                            {card.title.split(' · ')[0]}
                          </button>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="wh-undated-tray">
          <strong>Undated ({WHEELHOUSE_UNDATED.length}):</strong>
          {WHEELHOUSE_UNDATED.map((item) => (
            <span key={item.id} className="wh-record-pill">
              {item.title} · {item.lane}
            </span>
          ))}
        </div>

        <div className="pl-row-detail">
          <span>
            <strong>{selected.title}</strong>
            {selected.linkedRecord ? ` · ${selected.linkedRecord}` : ''}
          </span>
          <span>
            Week of <strong>{selected.weekKey}</strong> · Due{' '}
            <span className="pl-mono">{selected.due}</span> · {selected.owner}
          </span>
        </div>
      </div>
    </PlatformAppShell>
  )
}
