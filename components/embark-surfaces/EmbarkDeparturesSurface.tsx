'use client'

import { useState } from 'react'
import { Check, Plus, Ship, Users } from 'lucide-react'
import LiveAppShell from './LiveAppShell'
import {
  GUIDES,
  SHIP_CALL_ROWS,
  TODAY_SCHEDULE_ROWS,
  VESSELS,
  formatNok,
} from './embark-data'

const REGION_BY_STEP = ['checkin', 'fleet', 'manifest'] as const

export default function EmbarkDeparturesSurface({
  activeStep,
  compact = false,
}: {
  activeStep?: number
  compact?: boolean
}) {
  const [prevStep, setPrevStep] = useState(activeStep)
  const [tabOverride, setTabOverride] = useState<'departures' | 'fleet' | 'calls' | null>(null)
  const [selectedId, setSelectedId] = useState<string>('dep-1000')
  const [generatedNote, setGeneratedNote] = useState(false)
  const [extraCheckedIn, setExtraCheckedIn] = useState(0)

  if (prevStep !== activeStep) {
    setPrevStep(activeStep)
    setTabOverride(null)
  }

  const rows = compact
    ? [TODAY_SCHEDULE_ROWS[0], TODAY_SCHEDULE_ROWS[2], TODAY_SCHEDULE_ROWS[3], TODAY_SCHEDULE_ROWS[4]]
    : TODAY_SCHEDULE_ROWS

  const selected = rows.find((r) => r.id === selectedId) ?? rows[0]
  const activeRegion = activeStep !== undefined ? REGION_BY_STEP[activeStep] : undefined
  const effectiveTab = tabOverride ?? (activeStep === 1 ? 'fleet' : 'departures')
  const boardingChecked = Math.min(12, 8 + extraCheckedIn)
  const totalChecked = TODAY_SCHEDULE_ROWS.reduce((sum, r) => sum + r.checkedIn, 0) + extraCheckedIn
  const totalBooked = TODAY_SCHEDULE_ROWS.reduce((sum, r) => sum + r.booked, 0)

  return (
    <LiveAppShell
      activeNav={effectiveTab === 'fleet' ? 'crew' : 'departures'}
      sectionLabel={effectiveTab === 'fleet' ? 'Crew & Equipment' : 'Departures'}
      pageTitle={effectiveTab === 'fleet' ? 'Boats & guides today' : 'Departures'}
      compact={compact}
      activeRegion={activeRegion}
      testId="embark-departures-surface"
      tabs={[
        { id: 'departures', label: 'Departures', count: TODAY_SCHEDULE_ROWS.length },
        { id: 'fleet', label: 'Fleet & guides', count: VESSELS.length },
        { id: 'calls', label: 'Ship calls', count: SHIP_CALL_ROWS.length },
      ]}
      activeTab={effectiveTab}
      onTabChange={(next) => setTabOverride(next as 'departures' | 'fleet' | 'calls')}
      headerAction={
        !compact ? (
          <button
            type="button"
            className="es-header-action"
            onClick={() => setGeneratedNote((v) => !v)}
          >
            <Plus size={14} aria-hidden="true" />
            {generatedNote ? 'Next day queued' : 'Generate departures'}
          </button>
        ) : undefined
      }
    >
      <div className="es-kpi-grid">
        <div className="es-kpi-card es-region" data-region="checkin">
          <div className="es-kpi-top">
            <span className="es-kpi-label">Guests checked in on quay</span>
            <span className="es-chip es-chip--warn">{boardingChecked === 12 ? 'Ready' : 'Boarding'}</span>
          </div>
          <span className="es-kpi-value">{totalChecked} / {totalBooked}</span>
          <div className="es-seg-bar" aria-hidden="true">
            {TODAY_SCHEDULE_ROWS.map((r) => {
              const checked = r.id === 'dep-1000' ? boardingChecked : r.checkedIn
              return (
                <span
                  key={r.id}
                  data-tone={checked >= r.booked ? 'ok' : checked > 0 ? 'warn' : undefined}
                />
              )
            })}
          </div>
          <span className="es-kpi-note">Icefjord RIB Safari boarding at Pier 2 ({boardingChecked}/12 aboard)</span>
        </div>

        <div className="es-kpi-card es-region" data-region="fleet">
          <div className="es-kpi-top">
            <span className="es-kpi-label">Boats &amp; guides today</span>
            <span className="es-chip es-chip--ok">0 conflicts</span>
          </div>
          <span className="es-kpi-value">{VESSELS.length} vessels · {GUIDES.length} guides</span>
          <span className="es-kpi-note">NO / EN / DE / FR coverage across all scheduled slots</span>
        </div>
      </div>

      {activeStep === 0 && !compact && (
        <div className="es-boarding-strip es-region" data-region="checkin">
          <div className="es-boarding-info">
            <span className="es-chip es-chip--warn">Pier 2 · Live check-in</span>
            <strong>10.00 Icefjord &amp; Fjord RIB Safari</strong>
            <span>{boardingChecked} of 12 guests scanned · RIB Havørn · Marte Lind</span>
          </div>
          <button
            type="button"
            className="es-boarding-btn"
            disabled={boardingChecked >= 12}
            onClick={() => setExtraCheckedIn((n) => Math.min(4, n + 1))}
          >
            <Check size={14} aria-hidden="true" />
            {boardingChecked >= 12 ? 'All 12 boarded' : 'Scan next guest'}
          </button>
        </div>
      )}

      {generatedNote && (
        <div className="es-summary-strip" role="status">
          <strong>Sample action:</strong>
          <span>Recurring rules ready to generate 6 departures for Fri 07.08.2026.</span>
        </div>
      )}

      <div className="es-card es-region" data-region={effectiveTab === 'fleet' ? 'fleet' : 'manifest'}>
        {effectiveTab === 'fleet' ? (
          <>
            <div className="es-card-head">
              <span className="es-card-title">Fleet &amp; guide allocation · Thu 06.08.2026</span>
              <span className="es-card-meta">Capacity locked to vessel limits · 0 double-bookings</span>
            </div>
            <div className="es-roster-grid">
              <div className="es-roster-col">
                <p className="es-roster-subhead">Assigned boats &amp; equipment</p>
                {VESSELS.map((v) => (
                  <div key={v.id} className="es-roster-row">
                    <div className="es-roster-main">
                      <strong>{v.name}</strong>
                      <span>{v.dock} · {v.assignedTo}</span>
                    </div>
                    <span className={`es-chip es-chip--${v.status === 'Assigned' ? 'ok' : 'info'}`}>{v.status}</span>
                  </div>
                ))}
              </div>
              <div className="es-roster-col">
                <p className="es-roster-subhead">
                  <Users size={13} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginRight: 8 }} />
                  Guides on shift
                </p>
                {GUIDES.map((g) => (
                  <div key={g.id} className="es-roster-row">
                    <div className="es-roster-main">
                      <strong>{g.name} ({g.langs.join(' / ')})</strong>
                      <span>{g.cert} · {g.shift}</span>
                    </div>
                    <span className="es-avatar" aria-hidden="true">{g.initials}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : effectiveTab === 'departures' ? (
          <>
            <div className="es-card-head">
              <span className="es-card-title">Today · Thu 06.08.2026</span>
              <span className="es-card-meta">MS Aster Brisa in port · {TODAY_SCHEDULE_ROWS.length} departures</span>
            </div>

            <div className="es-table-head" aria-hidden="true">
              <span>When</span>
              <span>Tour</span>
              <span>Guests</span>
              <span style={{ textAlign: 'right' }}>Price</span>
              <span>Status</span>
              <span style={{ textAlign: 'right' }}>Crew</span>
            </div>

            <div className="es-table-rows">
              {rows.map((row) => {
                const pct = Math.min(100, Math.round((row.booked / row.capacity) * 100))
                const isSelected = row.id === selected.id
                return (
                  <button
                    key={row.id}
                    type="button"
                    className="es-table-row"
                    data-selected={isSelected ? 'true' : undefined}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(row.id)}
                  >
                    <span className="es-mono es-time">{row.time}</span>
                    <span className="es-tour-cell">
                      <span className={`es-cat-dot es-cat-dot--${row.category}`} aria-hidden="true" />
                      <span className="es-tour-name">{row.tour}</span>
                    </span>
                    <span className="es-guests-cell">
                      <span className="es-minibar" aria-hidden="true">
                        <span className="es-minibar-fill" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="es-mono es-guests-num">
                        {row.booked}/{row.capacity}
                      </span>
                    </span>
                    <span className="es-mono es-price-cell">{formatNok(row.priceNok)}</span>
                    <span>
                      <span className={`es-chip es-chip--${row.tone}`}>{row.status}</span>
                    </span>
                    <span className="es-crew-cell">
                      {row.crew.map((initials) => (
                        <span key={initials} className="es-avatar" aria-hidden="true">
                          {initials}
                        </span>
                      ))}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="es-row-detail">
              <span>
                <strong>{selected.time} {selected.tour}</strong> · {selected.vessel} · {selected.dock}
              </span>
              <span>
                Lead guide: <strong>{selected.guideLead}</strong> · {selected.checkedIn}/{selected.booked} checked in ({selected.paidBookings} paid bookings)
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="es-card-head">
              <span className="es-card-title">Bergen · Cruise ship calls</span>
              <span className="es-card-meta">Linked to scheduled departures</span>
            </div>

            <div>
              {SHIP_CALL_ROWS.map((call) => (
                <div key={call.id} className="es-call-row">
                  <div className="es-call-info">
                    <strong>
                      <Ship size={14} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginRight: 8 }} />
                      {call.vessel} · {call.berth}
                    </strong>
                    <div className="es-call-meta">
                      <span className="es-mono">{call.date} {call.window}</span>
                      <span>{call.passengers}</span>
                      <span>{call.linkedDepartures} matched departures ({call.shorexSeats} shorex seats)</span>
                    </div>
                  </div>
                  <span className={`es-chip es-chip--${call.tone}`}>{call.status}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </LiveAppShell>
  )
}
