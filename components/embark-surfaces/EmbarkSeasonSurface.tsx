'use client'

import { useState } from 'react'
import LiveAppShell from './LiveAppShell'
import {
  PAYMENT_INTEGRATIONS,
  SEASON_TOURS,
  formatIntNo,
  formatNok,
  formatPctNo,
} from './embark-data'

type ChannelFilter = 'all' | 'direct' | 'dmc'

const KPI_BY_CHANNEL: Record<
  ChannelFilter,
  { loadFactor: string; onTime: string; guests: string; note: string }
> = {
  all: {
    loadFactor: '90,7 %',
    onTime: '98,3 %',
    guests: '7 704',
    note: 'Direct website, Vipps, card and trade bookings combined',
  },
  direct: {
    loadFactor: '89,8 %',
    onTime: '98,6 %',
    guests: '4 328',
    note: 'Direct widget checkout via Vipps MobilePay and Stripe Card',
  },
  dmc: {
    loadFactor: '91,9 %',
    onTime: '98,1 %',
    guests: '3 376',
    note: 'Cruise shorex and corporate invoice settlements',
  },
}

export default function EmbarkSeasonSurface() {
  const [tab, setTab] = useState<'season' | 'tours'>('season')
  const [channel, setChannel] = useState<ChannelFilter>('all')

  const kpi = KPI_BY_CHANNEL[channel]

  return (
    <LiveAppShell
      activeNav="reports"
      sectionLabel="Reports"
      pageTitle="Season review"
      testId="embark-season-surface"
      tabs={[
        { id: 'season', label: 'Season review' },
        { id: 'tours', label: 'Tour reports', count: SEASON_TOURS.length },
      ]}
      activeTab={tab}
      onTabChange={(next) => setTab(next as 'season' | 'tours')}
      headerAction={
        <div className="es-choice-row" role="group" aria-label="Filter season channel">
          {(
            [
              ['all', 'All channels'],
              ['direct', 'Vipps & Card'],
              ['dmc', 'Invoice & DMC'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="es-filter-btn"
              aria-pressed={channel === id}
              onClick={() => setChannel(id)}
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      <div className="es-kpi-grid es-kpi-grid--3">
        <div className="es-kpi-card">
          <span className="es-kpi-label">Seat load factor</span>
          <span className="es-kpi-value">{kpi.loadFactor}</span>
          <span className="es-kpi-note">{kpi.note}</span>
        </div>
        <div className="es-kpi-card">
          <span className="es-kpi-label">On-time departures</span>
          <span className="es-kpi-value">{kpi.onTime}</span>
          <span className="es-kpi-note">412 scheduled departures this season</span>
        </div>
        <div className="es-kpi-card">
          <span className="es-kpi-label">Guests checked in</span>
          <span className="es-kpi-value">{kpi.guests}</span>
          <span className="es-kpi-note">Sample season figures · 2026</span>
        </div>
      </div>

      {tab === 'season' && (
        <div className="es-integrations-strip" aria-label="Nordic payments and accounting connections">
          {PAYMENT_INTEGRATIONS.map((item) => (
            <div key={item.id} className="es-integration-pill">
              <strong>{item.name}</strong>
              <span>{item.note}</span>
            </div>
          ))}
        </div>
      )}

      <div className="es-card">
        <div className="es-card-head">
          <span className="es-card-title">Active tour catalogue</span>
          <span className="es-card-meta">5 sample tours · kr</span>
        </div>

        <div className="es-season-head" aria-hidden="true">
          <span>Tour</span>
          <span>Guests</span>
          <span style={{ textAlign: 'right' }}>Price</span>
          <span>Load factor</span>
        </div>

        <div>
          {SEASON_TOURS.map((tour) => {
            const guests =
              channel === 'direct'
                ? tour.channelSplit.directGuests
                : channel === 'dmc'
                  ? tour.channelSplit.dmcGuests
                  : tour.guests
            const load =
              channel === 'direct'
                ? tour.channelSplit.directLoad
                : channel === 'dmc'
                  ? tour.channelSplit.dmcLoad
                  : tour.loadFactor

            return (
              <div key={tour.id} className="es-season-row">
                <span className="es-tour-cell es-season-tour">
                  <span className={`es-cat-dot es-cat-dot--${tour.category}`} aria-hidden="true" />
                  <span className="es-tour-name">{tour.title}</span>
                </span>
                <span className="es-mono es-season-guests">
                  {formatIntNo(guests)}
                  <span className="es-season-guests-unit"> guests</span>
                </span>
                <span className="es-mono es-price-cell es-season-price">{formatNok(tour.priceNok)}</span>
                <span className="es-guests-cell es-season-load">
                  <span className="es-minibar" aria-hidden="true">
                    <span className="es-minibar-fill" style={{ width: `${Math.min(100, load)}%` }} />
                  </span>
                  <span className="es-mono es-guests-num">{formatPctNo(load)}</span>
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </LiveAppShell>
  )
}
