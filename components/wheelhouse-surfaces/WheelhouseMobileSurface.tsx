'use client'

import { useState } from 'react'
import { CalendarDays, CheckSquare, Columns3, TrendingUp } from 'lucide-react'
import ProductMark from '@/components/brand/ProductMark'
import VisitorName from '@/components/brand/VisitorName'
import {
  WHEELHOUSE_CARDS,
  WHEELHOUSE_LANE_META,
  type WheelhouseLaneId,
} from '@/components/platform-surfaces/platform-data'
import '@/components/platform-surfaces/platform-surfaces.css'

export default function WheelhouseMobileSurface() {
  const [activeLane, setActiveLane] = useState<WheelhouseLaneId>('in_progress')

  const laneMeta = WHEELHOUSE_LANE_META.find((m) => m.id === activeLane)!
  const laneCards = WHEELHOUSE_CARDS.filter((card) => card.lane === activeLane)

  return (
    <div
      className="pl-phone"
      data-ui=""
      data-theme="dark"
      data-testid="wheelhouse-mobile-surface"
    >
      <div className="wh-mobile-urlbar">
        <span className="pl-mono">platform.portlink.app/wheelhouse</span>
        <span className="pls-chip pls-chip--neutral">Mobile web</span>
      </div>

      <div className="pl-phone-topbar">
        <span className="pl-phone-back">
          <ProductMark product="wheelhouse" ground="navy" size={18} showName={false} />
          <VisitorName fallback="Nordkyst Cruise Line" />
        </span>
        <span className="pls-chip pls-chip--info">43 cards</span>
      </div>

      <div className="pl-btn-group" role="group" aria-label="Wheelhouse lanes">
        {WHEELHOUSE_LANE_META.map((lane) => (
          <button
            key={lane.id}
            type="button"
            className="pl-filter-btn"
            aria-pressed={activeLane === lane.id}
            onClick={() => setActiveLane(lane.id)}
          >
            {lane.label} ({lane.totalCount})
          </button>
        ))}
      </div>

      <div className="pl-phone-card">
        <div className="wh-lane-head">
          <span className="wh-lane-title">
            <span className={`pl-dot pl-dot--${laneMeta.dotTone}`} aria-hidden="true" />
            {laneMeta.label}
          </span>
          <span className="wh-lane-count">{laneMeta.totalCount} cards</span>
        </div>

        {laneCards.map((card) => (
          <div key={card.id} className="wh-card" style={{ cursor: 'default' }}>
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
          </div>
        ))}
      </div>

      <div className="wh-mobile-bottomnav" aria-label="Mobile web navigation">
        <span className="wh-mobile-navbtn" data-active="true">
          <Columns3 size={14} aria-hidden="true" />
          Board
        </span>
        <span className="wh-mobile-navbtn">
          <TrendingUp size={14} aria-hidden="true" />
          Pipeline
        </span>
        <span className="wh-mobile-navbtn">
          <CalendarDays size={14} aria-hidden="true" />
          Calendar
        </span>
        <span className="wh-mobile-navbtn">
          <CheckSquare size={14} aria-hidden="true" />
          To-do
        </span>
      </div>
    </div>
  )
}
