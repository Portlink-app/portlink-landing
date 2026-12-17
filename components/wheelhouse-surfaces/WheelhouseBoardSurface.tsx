'use client'

import { useState } from 'react'
import PlatformAppShell from '@/components/platform-surfaces/PlatformAppShell'
import {
  WHEELHOUSE_CARDS,
  WHEELHOUSE_LANE_META,
  WHEELHOUSE_VIEW_TABS,
  type WheelhouseCard,
  type WheelhouseLaneId,
} from '@/components/platform-surfaces/platform-data'

const REGION_BY_STEP = ['views', 'lanes', 'review'] as const

type PriorityFilter = 'all' | 'Urgent' | 'High'

function LaneColumn({
  laneId,
  cards,
  selectedId,
  onSelect,
}: {
  laneId: WheelhouseLaneId
  cards: readonly WheelhouseCard[]
  selectedId: string
  onSelect: (id: string) => void
}) {
  const meta = WHEELHOUSE_LANE_META.find((m) => m.id === laneId)!
  return (
    <div className="wh-lane">
      <div className="wh-lane-head">
        <span className="wh-lane-title">
          <span className={`pl-dot pl-dot--${meta.dotTone}`} aria-hidden="true" />
          {meta.label}
        </span>
        <span className="wh-lane-count">{meta.totalCount}</span>
      </div>

      {cards.map((card) => (
        <button
          key={card.id}
          type="button"
          className="wh-card"
          data-selected={card.id === selectedId ? 'true' : undefined}
          onClick={() => onSelect(card.id)}
        >
          <span className="wh-card-title">{card.title}</span>
          <div className="wh-card-meta">
            {card.priority && (
              <span
                className={`pls-chip pls-chip--${card.priority === 'Urgent' ? 'alert' : 'warn'}`}
              >
                {card.priority}
              </span>
            )}
            <span className="pl-mono">{card.due}</span>
          </div>
          {card.linkedRecord && (
            <div className="wh-card-meta">
              <span className="wh-record-pill">{card.linkedRecord}</span>
              <span>{card.owner}</span>
            </div>
          )}
        </button>
      ))}
    </div>
  )
}

export default function WheelhouseBoardSurface({
  activeStep,
  compact = false,
}: {
  activeStep?: number
  compact?: boolean
}) {
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all')
  const [selectedId, setSelectedId] = useState<string>('wh-5')

  const visibleCards = WHEELHOUSE_CARDS.filter((card) =>
    priorityFilter === 'all' ? true : card.priority === priorityFilter,
  )

  const cardsForLane = (laneId: WheelhouseLaneId) => {
    const laneCards = visibleCards.filter((c) => c.lane === laneId)
    return compact ? laneCards.slice(0, 2) : laneCards
  }

  const selected =
    visibleCards.find((c) => c.id === selectedId) ?? visibleCards[0] ?? WHEELHOUSE_CARDS[0]
  const activeRegion =
    activeStep !== undefined ? REGION_BY_STEP[activeStep] : undefined

  return (
    <PlatformAppShell
      product="wheelhouse"
      activeNav="wheelhouse"
      sectionLabel="Wheelhouse"
      contextLabel="Port Operations"
      pageTitle="Port Operations"
      pageSubtitle="43 cards linked to live port calls, vessels, voyages and commercial deals"
      statusBadge={<span className="pls-chip pls-chip--info">4 lanes · active</span>}
      compact={compact}
      activeRegion={activeRegion}
      testId="wheelhouse-board-surface"
    >
      <div className="wh-subnav pl-region" data-region="views" data-ui="" aria-label="Wheelhouse views">
        {WHEELHOUSE_VIEW_TABS.map((view) => (
          <span
            key={view}
            className="wh-subnav-item"
            data-active={view === 'Board' ? 'true' : undefined}
          >
            {view}
          </span>
        ))}
      </div>

      <div className="wh-board-toolbar" data-ui="">
        <div className="pl-btn-group" role="group" aria-label="Filter cards by priority">
          {(
            [
              ['all', 'All priorities'],
              ['Urgent', 'Urgent'],
              ['High', 'High'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className="pl-filter-btn"
              aria-pressed={priorityFilter === key}
              onClick={() => setPriorityFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="pl-card-meta pl-mono">
          Backlog 10 · In progress 9 · Review 11 · Done 13
        </span>
      </div>

      <div className="wh-lanes-wrap">
        <div className="wh-lanes-group pl-region" data-region="lanes" data-ui="">
          <LaneColumn
            laneId="backlog"
            cards={cardsForLane('backlog')}
            selectedId={selected.id}
            onSelect={setSelectedId}
          />
          <LaneColumn
            laneId="in_progress"
            cards={cardsForLane('in_progress')}
            selectedId={selected.id}
            onSelect={setSelectedId}
          />
        </div>

        <div className="wh-lanes-group pl-region" data-region="review" data-ui="">
          <LaneColumn
            laneId="review"
            cards={cardsForLane('review')}
            selectedId={selected.id}
            onSelect={setSelectedId}
          />
          <LaneColumn
            laneId="done"
            cards={cardsForLane('done')}
            selectedId={selected.id}
            onSelect={setSelectedId}
          />
        </div>
      </div>

      <div className="pl-card" data-ui="">
        <div className="pl-row-detail" style={{ borderTop: 0 }}>
          <span>
            <strong>{selected.title}</strong>
            {selected.linkedRecord ? ` · ${selected.linkedRecord}` : ''}
          </span>
          <span>
            Owner: <strong>{selected.owner}</strong> · Due{' '}
            <span className="pl-mono">{selected.due}</span>
          </span>
        </div>
      </div>
    </PlatformAppShell>
  )
}
